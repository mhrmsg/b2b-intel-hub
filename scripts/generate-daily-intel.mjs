import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = join(__dirname, '..', 'docs');
mkdirSync(DOCS_DIR, { recursive: true });

const SITE_URL = 'https://mhrmsg.github.io/b2b-intel-hub';
const todayIso = new Date().toISOString().slice(0, 10);
const sixtyDaysAgoIso = new Date(Date.now() - 60 * 86400 * 1000).toISOString().slice(0, 10);

async function safeJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: {
      'User-Agent': 'B2BIntelHubBot/1.0 (https://mhrmsg.github.io/b2b-intel-hub)',
      Accept: 'application/json',
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`);
  return res.json();
}

// 1. Live CISA KEV + FIRST EPSS Snapshot
async function pullCisaSnapshot() {
  try {
    const kev = await safeJson(
      'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
    );
    const latest = [...(kev.vulnerabilities || [])]
      .sort((a, b) => String(b.dateAdded || '').localeCompare(String(a.dateAdded || '')))
      .slice(0, 6);
    const cves = latest.map((v) => v.cveID).join(',');
    let epssMap = new Map();
    try {
      const ep = await safeJson(`https://api.first.org/data/v1/epss?cve=${encodeURIComponent(cves)}`);
      epssMap = new Map((ep.data || []).map((r) => [r.cve, Number(r.epss) || 0]));
    } catch {}
    return latest.map((v) => ({
      cveId: v.cveID,
      vendor: v.vendorProject,
      product: v.product,
      dateAdded: v.dateAdded,
      dueDate: v.dueDate,
      ransomware: v.knownRansomwareCampaignUse,
      epssPct: Math.round((epssMap.get(v.cveID) || 0) * 10000) / 100,
    }));
  } catch (e) {
    console.warn('CISA snapshot warning:', e.message);
    return [];
  }
}

// 2. Live US Federal AI & Cyber Contracts Snapshot
async function pullGovContractsSnapshot() {
  try {
    const data = await safeJson('https://api.usaspending.gov/api/v2/search/spending_by_award/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: ['Award ID', 'Recipient Name', 'Start Date', 'End Date', 'Award Amount', 'Awarding Agency', 'Description'],
        filters: {
          time_period: [{ start_date: sixtyDaysAgoIso, end_date: todayIso }],
          award_type_codes: ['A', 'B', 'C', 'D'],
          keywords: ['artificial intelligence', 'cybersecurity'],
          award_amounts: [{ lower_bound: 1000000 }],
        },
        page: 1,
        limit: 6,
        sort: 'Award Amount',
        order: 'desc',
      }),
    });
    return (data.results || []).map((r) => ({
      awardId: r['Award ID'],
      recipient: r['Recipient Name'],
      agency: r['Awarding Agency'],
      amountUsd: Number(r['Award Amount']) || 0,
      endDate: r['End Date'] || 'N/A',
      scope: String(r['Description'] || '').slice(0, 140),
    }));
  } catch (e) {
    console.warn('GovContracts snapshot warning:', e.message);
    return [];
  }
}

// 3. Live DeFi Institutional Stablecoin Yield Snapshot
async function pullDefiSnapshot() {
  try {
    const y = await safeJson('https://yields.llama.fi/pools');
    return (y.data || [])
      .filter((p) => p.stablecoin && Number(p.tvlUsd) >= 10000000 && Number(p.apy) > 0 && Number(p.apy) < 60)
      .sort((a, b) => Number(b.apy) - Number(a.apy))
      .slice(0, 6)
      .map((p) => ({
        chain: p.chain,
        project: p.project,
        symbol: p.symbol,
        tvlUsd: Math.round(Number(p.tvlUsd) || 0),
        apyPct: Math.round((Number(p.apy) || 0) * 100) / 100,
      }));
  } catch (e) {
    console.warn('DeFi snapshot warning:', e.message);
    return [];
  }
}

// 4. Live Honeypot-Filtered 0-PR Open-Source USD Bounties Snapshot
async function pullFreshBounties() {
  try {
    const q = encodeURIComponent(
      'is:issue is:open label:"💎 Bounty" -user:SecureBananaLabs -user:UnsafeLabs -user:madin-ll -user:tine1117 -user:WillSmithTE sort:created-desc'
    );
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'B2BIntelHubBot/1.0',
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const res = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=15`, { headers });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || [])
      .filter((i) => {
        const lbls = (i.labels || []).map((l) => l.name).join(' ');
        return !/rewarded|claimed|ai agent friendly|ai only/i.test(lbls);
      })
      .slice(0, 6)
      .map((i) => ({
        title: i.title,
        url: i.html_url,
        repo: i.repository_url.split('/repos/')[1] || '',
        comments: i.comments,
        createdAt: String(i.created_at || '').slice(0, 10),
      }));
  } catch {
    return [];
  }
}

const [cisa, govContracts, defiPools, bounties] = await Promise.all([
  pullCisaSnapshot(),
  pullGovContractsSnapshot(),
  pullDefiSnapshot(),
  pullFreshBounties(),
]);

const feed = {
  generatedAt: new Date().toISOString(),
  date: todayIso,
  mcpCatalog: [
    {
      slug: 'mhrmsg/sec-edgar-regulatory-insider-mcp',
      title: 'SEC EDGAR 8-K Material Events & Form 4 Insider USD Flows',
      vertical: 'FinTech & Quant',
      storeUrl: 'https://apify.com/mhrmsg/sec-edgar-regulatory-insider-mcp',
      unitPrice: '$0.005 - $0.008 / filing',
    },
    {
      slug: 'mhrmsg/us-federal-contracts-b2b-leads-mcp',
      title: 'US Federal Contract Awards & Expiring Re-Compete B2B Leads',
      vertical: 'GovTech & B2B Sales',
      storeUrl: 'https://apify.com/mhrmsg/us-federal-contracts-b2b-leads-mcp',
      unitPrice: '$0.010 / lead',
    },
    {
      slug: 'mhrmsg/clinical-trials-biotech-leads-mcp',
      title: 'ClinicalTrials.gov Phase 2/3 Catalysts & Direct CRO Contact Emails',
      vertical: 'Biotech & CRO Outbound',
      storeUrl: 'https://apify.com/mhrmsg/clinical-trials-biotech-leads-mcp',
      unitPrice: '$0.006 - $0.012 / trial',
    },
    {
      slug: 'mhrmsg/cisa-kev-epss-vuln-triage-mcp',
      title: 'CISA Exploited Zero-Days (KEV) & FIRST.org EPSS 30d Triage',
      vertical: 'Cybersecurity & AI SOC',
      storeUrl: 'https://apify.com/mhrmsg/cisa-kev-epss-vuln-triage-mcp',
      unitPrice: '$0.005 / CVE',
    },
    {
      slug: 'mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp',
      title: 'NIH Funded SBIR Biotech Startups & Lab Direct Budget Leads',
      vertical: 'Life-Science Sales',
      storeUrl: 'https://apify.com/mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp',
      unitPrice: '$0.010 / funded lab',
    },
    {
      slug: 'mhrmsg/b2b-domain-techstack-contacts-mcp',
      title: 'B2B Domain Tech-Stack (Shopify/SaaS), Socials & Contact Emails',
      vertical: 'MarTech & Outbound',
      storeUrl: 'https://apify.com/mhrmsg/b2b-domain-techstack-contacts-mcp',
      unitPrice: '$0.004 / domain',
    },
    {
      slug: 'mhrmsg/defi-yield-tvl-alpha-mcp',
      title: 'DeFi Institutional Stablecoin Yield & 7d Whale TVL Screener',
      vertical: 'Web3 & Crypto AI',
      storeUrl: 'https://apify.com/mhrmsg/defi-yield-tvl-alpha-mcp',
      unitPrice: '$0.005 / pool',
    },
  ],
  snapshots: {
    cisa,
    govContracts,
    defiPools,
    bounties,
  },
};

writeFileSync(join(DOCS_DIR, 'live-feed.json'), JSON.stringify(feed, null, 2));

// Write llms.txt for AI Search Engines (Perplexity, ChatGPT Search, Claude, MCP Crawlers)
const llmsTxt = [
  '# Enterprise B2B, FinTech & Security MCP Data Suite (mhrmsg)',
  '',
  '> Production Model Context Protocol (MCP) data tools for Claude Desktop, Cursor, Windsurf, n8n, Make, and custom AI Agents. Zero-browser structured JSON + LLM Markdown feeds.',
  '',
  `Updated: ${todayIso}`,
  `Web Hub: ${SITE_URL}/`,
  `Live JSON Feed: ${SITE_URL}/live-feed.json`,
  '',
  '## Production MCP Servers (Connect via https://mcp.apify.com)',
  ...feed.mcpCatalog.map(
    (m) => `- [${m.title}](${m.storeUrl}) — \`${m.slug}\` (${m.vertical}, ${m.unitPrice})`
  ),
].join('\n');

writeFileSync(join(DOCS_DIR, 'llms.txt'), llmsTxt);

// Write sitemap.xml for Google / Bing SEO indexing
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/llms.txt</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE_URL}/live-feed.json</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

writeFileSync(join(DOCS_DIR, 'sitemap.xml'), sitemapXml);
writeFileSync(join(DOCS_DIR, '.nojekyll'), '');

console.log(
  `Generated live-feed.json (CISA=${cisa.length}, Gov=${govContracts.length}, DeFi=${defiPools.length}, Bounties=${bounties.length}), llms.txt & sitemap.xml`
);
