import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = join(__dirname, '..', 'docs');
const TOOLS_DIR = join(DOCS_DIR, 'tools');
mkdirSync(TOOLS_DIR, { recursive: true });

const SITE_URL = 'https://mhrmsg.github.io/b2b-intel-hub';
const INDEXNOW_KEY = 'b2b8e4f19c7a4d2e8156f0a3c9e7d124';
const todayIso = new Date().toISOString().slice(0, 10);
const sixtyDaysAgoIso = new Date(Date.now() - 60 * 86400 * 1000).toISOString().slice(0, 10);

const CATALOG = [
  {
    name: 'sec-edgar-regulatory-insider-mcp',
    slug: 'mhrmsg/sec-edgar-regulatory-insider-mcp',
    title: 'SEC EDGAR 8-K Material Events & Form 4 Insider Ownership MCP',
    vertical: 'FinTech & Regulatory',
    keywords: 'SEC EDGAR MCP server, Form 4 insider trading XML parser, 8-K Item 1.05 cybersecurity filings Claude Cursor',
    summary:
      'Connects Model Context Protocol (MCP) clients directly to official US SEC EDGAR submissions, raw Form 4 ownershipDocument XML archives, and EFTS full-text regulatory search.',
    capabilities: [
      'Strips XSLT wrappers to parse raw SEC Form 4 XML into exact share counts, execution prices, and net open-market USD totals.',
      'Decodes all SEC 8-K material event item codes including Item 1.05 (Cybersecurity Incidents), Item 4.02 (Restatements), and Item 2.01 (M&A).',
      'Supports full-text boolean search across all US public companies via SEC EFTS index.',
    ],
    samplePrompt:
      'Check NVDA, AAPL, and TSLA for open-market Form 4 insider trades in the last 30 days and summarize net USD flow.',
  },
  {
    name: 'us-federal-contracts-b2b-leads-mcp',
    slug: 'mhrmsg/us-federal-contracts-b2b-leads-mcp',
    title: 'US Federal Contract Awards & Re-Compete Windows MCP',
    vertical: 'Public Procurement',
    keywords: 'USAspending MCP server, federal government contract awards API, defense procurement leads Claude Cursor',
    summary:
      'Queries official US Treasury USAspending v2 award records for newly obligated prime federal contracts and active contracts approaching Period-of-Performance expiration.',
    capabilities: [
      'Filters prime contract awards by agency (DoD, GSA, DHS, VA), minimum obligated USD, and technical scope keywords.',
      'Identifies expiring federal software and IT contracts 90 to 180 days ahead of renewal/re-compete.',
      'Outputs clean LLM-ready Markdown briefs paired with official USAspending award links.',
    ],
    samplePrompt:
      'List all US federal contracts over $1,000,000 awarded in the last 60 days mentioning artificial intelligence or cybersecurity.',
  },
  {
    name: 'clinical-trials-biotech-leads-mcp',
    slug: 'mhrmsg/clinical-trials-biotech-leads-mcp',
    title: 'ClinicalTrials.gov v2 Recruiting Studies & Coordinator Metadata MCP',
    vertical: 'Clinical Registries',
    keywords: 'ClinicalTrials.gov MCP server, biotech Phase 2 Phase 3 readout catalysts, clinical trial study contacts API',
    summary:
      'Interfaces with the official US NIH ClinicalTrials.gov REST API v2 to retrieve newly recruiting interventional studies, sponsor classifications, primary readout dates, and disclosed study contact points.',
    capabilities: [
      'Filters clinical studies by therapeutic indication (oncology, GLP-1, CNS, autoimmune), intervention modality, and industry vs academic sponsor.',
      'Extracts central and site study coordinator metadata alongside patient enrollment targets.',
      'Tracks upcoming Primary Completion Date milestones for biotech catalyst analysis.',
    ],
    samplePrompt:
      'Find newly recruiting oncology clinical trials disclosing central study coordinator contact emails.',
  },
  {
    name: 'cisa-kev-epss-vuln-triage-mcp',
    slug: 'mhrmsg/cisa-kev-epss-vuln-triage-mcp',
    title: 'CISA Known Exploited Vulnerabilities (KEV) & FIRST.org EPSS MCP',
    vertical: 'Cybersecurity SOC',
    keywords: 'CISA KEV MCP server, FIRST EPSS exploit probability API, CVE vulnerability triage Claude Cursor DevSecOps',
    summary:
      'Correlates the official US CISA Known Exploited Vulnerabilities catalog with live FIRST.org 30-day Exploit Prediction Scoring System (EPSS) probabilities for zero-hallucination SOC triage.',
    capabilities: [
      'Flags confirmed ransomware campaign exploitation and mandatory federal remediation deadlines.',
      'Batch-enriches CVE lists from vulnerability scanners (Trivy, Snyk, Dependabot) with 30-day statistical exploit percentiles.',
      'Categorizes threats into deterministic P0–P3 remediation tiers.',
    ],
    samplePrompt:
      'Show the 10 most recently added CISA KEV zero-day vulnerabilities confirmed in ransomware campaigns along with their EPSS scores.',
  },
  {
    name: 'nih-biotech-sbir-grants-b2b-leads-mcp',
    slug: 'mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp',
    title: 'NIH RePORTER v2 SBIR Biotech Startups & Research Grants MCP',
    vertical: 'Life-Science Research',
    keywords: 'NIH RePORTER MCP server, SBIR STTR funded biotech startups API, NIH grant Principal Investigator search',
    summary:
      'Queries official NIH RePORTER v2 award notices for newly funded commercial SBIR/STTR biotech ventures (R41–R44) and academic R01 research laboratories.',
    capabilities: [
      'Extracts Principal Investigator (PI) names, titles, host institutions, and geographic locations.',
      'Separates direct spendable research cost budgets from indirect institutional overhead.',
      'Searches technical abstracts across specific wet-lab assays and computational modalities.',
    ],
    samplePrompt:
      'Find commercial SBIR biotech startups funded in FY2026 working on machine learning or single-cell sequencing.',
  },
  {
    name: 'b2b-domain-techstack-contacts-mcp',
    slug: 'mhrmsg/b2b-domain-techstack-contacts-mcp',
    title: 'Web Domain Tech-Stack Fingerprinter & Contact Metadata MCP',
    vertical: 'Web Telemetry',
    keywords: 'Website tech stack detector MCP, Shopify HubSpot Stripe fingerprinter API, Wappalyzer alternative MCP',
    summary:
      'Performs high-concurrency HTTP header and DOM signature inspection across company domains to identify 34+ e-commerce, payment, CRM, analytics, and frontend technologies.',
    capabilities: [
      'Detects Shopify, WooCommerce, Stripe, Klarna, HubSpot, Klaviyo, Intercom, Segment, PostHog, Next.js, Webflow, and Cloudflare.',
      'Extracts public contact addresses and official LinkedIn, X/Twitter, and GitHub profile links.',
      'Operates over lightweight native HTTP without headless browser overhead.',
    ],
    samplePrompt:
      'Inspect linear.app and webflow.com and list their detected frontend, analytics, and CRM tech stacks.',
  },
  {
    name: 'defi-yield-tvl-alpha-mcp',
    slug: 'mhrmsg/defi-yield-tvl-alpha-mcp',
    title: 'DeFi Multi-Chain Stablecoin Yield & Protocol TVL Screener MCP',
    vertical: 'DeFi Analytics',
    keywords: 'DeFiLlama MCP server, stablecoin yield screener API, crypto TVL inflow tracker Claude Cursor',
    summary:
      'Distills 25MB+ of multi-chain liquidity pool and protocol TVL telemetry into compact, context-window-safe JSON and Markdown summaries for Web3 research agents.',
    capabilities: [
      'Screens 18,700+ pools by minimum USD TVL, blockchain (Ethereum, Arbitrum, Base, Solana), and stablecoin-only constraints.',
      'Separates organic base APY from token-incentive reward APY and flags impermanent loss risk.',
      'Ranks non-CEX protocols by 7-day TVL growth momentum.',
    ],
    samplePrompt:
      'List the top 10 stablecoin pools across Ethereum, Base, and Arbitrum with at least $10M TVL sorted by APY.',
  },
  {
    name: 'yc-hn-hiring-founders-b2b-leads-mcp',
    slug: 'mhrmsg/yc-hn-hiring-founders-b2b-leads-mcp',
    title: 'YC & Hacker News Startup Hiring Telemetry & Founder Contacts MCP',
    vertical: 'Startup Ecosystem',
    keywords: 'Hacker News Who is hiring MCP server, YC startup hiring leads API, tech startup stack tracker',
    summary:
      'Parses monthly Hacker News "Ask HN: Who is hiring?" threads via the official Algolia API into structured startup engineering records, YC batch badges, remote policies, and disclosed hiring contacts.',
    capabilities: [
      'Automatically locates the newest monthly thread and parses top-level company postings.',
      'Extracts Y Combinator batch tags (e.g. YC W25, YC S26), compensation brackets, and remote/onsite flags.',
      'Filters postings by required programming languages and engineering roles.',
    ],
    samplePrompt:
      'Find startups hiring TypeScript or Rust AI engineers in the latest Who Is Hiring thread.',
  },
  {
    name: 'fda-510k-device-clearances-recalls-mcp',
    slug: 'mhrmsg/fda-510k-device-clearances-recalls-mcp',
    title: 'openFDA 510(k) Medical Device Clearances & Enforcement Recalls MCP',
    vertical: 'MedTech Regulatory',
    keywords: 'openFDA MCP server, FDA 510k clearance tracker API, medical device and drug recall watchdog Claude',
    summary:
      'Streams official US FDA 510(k) medical device substantial-equivalence clearances and Class I/II/III drug and device enforcement recalls into structured JSON and Markdown.',
    capabilities: [
      'Extracts newly cleared K-numbers with applicant company name, named regulatory contact, medical specialty, and device class.',
      'Monitors ongoing Class I and Class II pharmaceutical and medical device recalls nationwide.',
      'Links directly to official FDA CDRH Premarket Notification records.',
    ],
    samplePrompt:
      'Show the 10 most recent FDA 510(k) medical device clearances including applicant company and regulatory contact.',
  },
  {
    name: 'us-tariffs-export-controls-rulemaking-mcp',
    slug: 'mhrmsg/us-tariffs-export-controls-rulemaking-mcp',
    title: 'US Tariffs, BIS Export Controls & Federal Register Rulemaking MCP',
    vertical: 'Trade & Compliance',
    keywords: 'Federal Register MCP server, US Section 301 tariffs API, BIS Entity List export control watchdog',
    summary:
      'Monitors daily US Federal Register rules, proposed rules, agency notices, and presidential executive orders covering customs tariffs, antidumping duties, and BIS export controls.',
    capabilities: [
      'Includes built-in watchlists for Section 301/customs tariffs, BIS Entity List export controls, and AI/semiconductor regulations.',
      'Extracts effective dates, public comment deadlines, docket IDs, and official HTML/PDF links.',
      'Supports arbitrary boolean full-text queries across all US federal agencies.',
    ],
    samplePrompt:
      'Check the US Federal Register for new tariff, antidumping, or BIS Entity List notices published this week.',
  },
];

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
  } catch {
    return [];
  }
}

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
  } catch {
    return [];
  }
}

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
  } catch {
    return [];
  }
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderToolDocPage(tool) {
  const storeUrl = `https://apify.com/${tool.slug}`;
  const pageUrl = `${SITE_URL}/tools/${tool.name}.html`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.title,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Cross-platform (MCP / HTTPS / Node.js)',
    description: tool.summary,
    url: pageUrl,
    softwareRequirements: 'Model Context Protocol (Claude Desktop, Cursor, Windsurf, n8n)',
    author: {
      '@type': 'Person',
      name: 'MHR (mhrmsg)',
      url: 'https://mhrmsg.com/',
      sameAs: ['https://mhrmsg.com/', 'https://mhrmsg.com/projects/', 'https://github.com/mhrmsg', 'https://apify.com/mhrmsg'],
    },
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(tool.title)} — Claude, Cursor &amp; n8n Integration Guide</title>
  <meta name="description" content="${esc(tool.summary)}" />
  <meta name="keywords" content="${esc(tool.keywords)}" />
  <link rel="canonical" href="${pageUrl}" />
  <script type="application/ld+json">${jsonLd}</script>
  <style>
    :root {
      --bg: #F4F5F7; --bg-alt: #E7E9EE; --ink: #151514;
      --ink-secondary: rgba(21,21,20,0.78); --ink-muted: rgba(21,21,20,0.58);
      --hairline: rgba(15,18,24,0.09); --hairline-strong: rgba(15,18,24,0.18);
      --accent: #28486E; --accent-soft: rgba(40,72,110,0.16);
      --font-sans: 'Segoe UI Variable Display', 'Inter', -apple-system, sans-serif;
      --font-serif: 'Garamond 3 LT Std', 'Cormorant Garamond', 'Georgia', serif;
      --font-mono: 'Cascadia Mono', 'Fira Code', ui-monospace, monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-sans); color: var(--ink); background: var(--bg);
      background-image: linear-gradient(180deg, rgba(255,255,255,0.45) 0%, var(--bg-alt) 100%);
      min-height: 100vh; -webkit-font-smoothing: antialiased;
    }
    .shell { max-width: 1040px; margin: 0 auto; padding: 0 36px 64px; }
    header { height: 74px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--hairline); }
    .back-link { color: var(--ink-muted); text-decoration: none; font-size: 13px; letter-spacing: 0.08em; }
    .back-link:hover { color: var(--ink); }
    .cta { background: #151514; color: #FAFBFD; text-decoration: none; padding: 9px 17px; border-radius: 2px; font-size: 13px; letter-spacing: 0.04em; }
    .hero { padding: 42px 0 32px; border-bottom: 1px solid var(--hairline); }
    .eyebrow { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); margin-bottom: 12px; }
    h1 { font-size: clamp(28px, 2.8vw, 40px); font-weight: 300; line-height: 1.18; margin-bottom: 12px; }
    .lead { font-size: 16px; line-height: 1.75; color: var(--ink-secondary); max-width: 72ch; }
    .sec { padding-top: 30px; }
    h2 { font-size: 19px; font-weight: 400; margin-bottom: 14px; color: var(--ink); }
    ul { list-style: none; border-top: 1px solid var(--hairline); }
    li { padding: 14px 0; border-bottom: 1px solid var(--hairline); font-size: 14.5px; line-height: 1.65; color: var(--ink-secondary); }
    pre { background: rgba(21,21,20,0.038); border-top: 1px solid var(--hairline-strong); border-bottom: 1px solid var(--hairline); padding: 16px; font-family: var(--font-mono); font-size: 12.5px; line-height: 1.6; overflow-x: auto; }
    .prompt-quote { font-family: var(--font-serif); font-style: italic; font-size: 19px; color: var(--accent); border-left: 2px solid var(--accent); padding-left: 16px; margin-top: 8px; }
    .links-row { display: flex; gap: 24px; margin-top: 22px; font-size: 13.5px; }
    .links-row a { color: var(--accent); text-decoration: none; border-bottom: 1px solid var(--accent-soft); }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <a class="back-link" href="../index.html">&lt;- ALL 10 MCP DATA SPECIFICATIONS</a>
      <a class="cta" href="${storeUrl}" target="_blank" rel="noopener">Open Cloud API Playground</a>
    </header>
    <section class="hero">
      <div class="eyebrow">${esc(tool.vertical)} · MODEL CONTEXT PROTOCOL SPECIFICATION</div>
      <h1>${esc(tool.title)}</h1>
      <p class="lead">${esc(tool.summary)}</p>
      <div class="links-row">
        <a href="${storeUrl}" target="_blank" rel="noopener">Hosted Endpoint (${esc(tool.slug)})</a>
        <a href="https://github.com/mhrmsg/enterprise-intel-mcp-server" target="_blank" rel="noopener">Local Stdio CLI Package (npx)</a>
        <a href="../llms.txt">Machine-Readable /llms.txt</a>
      </div>
    </section>

    <section class="sec">
      <h2>Structured Extraction Capabilities</h2>
      <ul>
        ${tool.capabilities.map((c) => `<li>${esc(c)}</li>`).join('\n        ')}
      </ul>
    </section>

    <section class="sec">
      <h2>1. Remote Streamable HTTP Config (Claude Desktop / Cursor)</h2>
      <pre>{
  "mcpServers": {
    "${esc(tool.name)}": {
      "url": "https://mcp.apify.com?actors=${esc(tool.slug)}",
      "headers": {
        "Authorization": "Bearer &lt;YOUR_APIFY_API_TOKEN&gt;"
      }
    }
  }
}</pre>
    </section>

    <section class="sec">
      <h2>2. Local Zero-Key Preview via npx (Stdio)</h2>
      <pre>{
  "mcpServers": {
    "enterprise-intel": {
      "command": "npx",
      "args": ["-y", "github:mhrmsg/enterprise-intel-mcp-server"]
    }
  }
}</pre>
    </section>

    <section class="sec">
      <h2>Example Agent Prompt</h2>
      <blockquote class="prompt-quote">&ldquo;${esc(tool.samplePrompt)}&rdquo;</blockquote>
    </section>
  </div>
</body>
</html>`;
}

const [cisa, govContracts, defiPools] = await Promise.all([
  pullCisaSnapshot(),
  pullGovContractsSnapshot(),
  pullDefiSnapshot(),
]);

// Generate 10 vertical SEO HTML pages
const toolUrls = [];
for (const tool of CATALOG) {
  writeFileSync(join(TOOLS_DIR, `${tool.name}.html`), renderToolDocPage(tool));
  toolUrls.push(`${SITE_URL}/tools/${tool.name}.html`);
}

// Write IndexNow verification key file
writeFileSync(join(DOCS_DIR, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);

const feed = {
  generatedAt: new Date().toISOString(),
  date: todayIso,
  mcpCatalog: CATALOG.map((t) => ({
    slug: t.slug,
    title: t.title,
    vertical: t.vertical,
    docUrl: `${SITE_URL}/tools/${t.name}.html`,
    storeUrl: `https://apify.com/${t.slug}`,
  })),
  snapshots: { cisa, govContracts, defiPools },
};

writeFileSync(join(DOCS_DIR, 'live-feed.json'), JSON.stringify(feed, null, 2));

const llmsTxt = [
  '# Open Enterprise Regulatory, B2B, Biotech & Security MCP Suite — by MHR (mhrmsg.com)',
  '',
  '> Created by MHR (https://mhrmsg.com/ | Projects & Self-Hosted Infrastructure: https://mhrmsg.com/projects/). Production Model Context Protocol (MCP) specifications and daily open-data feeds for Claude Desktop, Cursor, Windsurf, Cline, and n8n.',
  '',
  `Updated: ${todayIso}`,
  `Documentation Hub: ${SITE_URL}/`,
  `Open-Source Stdio Package: https://github.com/mhrmsg/enterprise-intel-mcp-server`,
  '',
  '## 10 Vertical MCP Specifications',
  ...CATALOG.map(
    (m) =>
      `- [${m.title}](${SITE_URL}/tools/${m.name}.html) — Playground: https://apify.com/${m.slug} (${m.vertical})`
  ),
].join('\n');

writeFileSync(join(DOCS_DIR, 'llms.txt'), llmsTxt);

const allSitemapUrls = [
  `${SITE_URL}/`,
  `${SITE_URL}/llms.txt`,
  `${SITE_URL}/live-feed.json`,
  ...toolUrls,
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allSitemapUrls
  .map(
    (u, idx) => `  <url>
    <loc>${u}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${idx === 0 ? '1.0' : '0.85'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

writeFileSync(join(DOCS_DIR, 'sitemap.xml'), sitemapXml);
writeFileSync(join(DOCS_DIR, '.nojekyll'), '');

console.log(`Generated 10 vertical SEO pages, IndexNow key, llms.txt & 13-URL sitemap.xml`);
