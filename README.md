# Enterprise B2B, FinTech, Biotech & Cybersecurity MCP Data Suite

[![Live Intelligence Portal](https://img.shields.io/badge/Live_Portal-mhrmsg.github.io%2Fb2b--intel--hub-151514)](https://mhrmsg.github.io/b2b-intel-hub/)
[![MCP Ready](https://img.shields.io/badge/MCP-Claude_%7C_Cursor_%7C_n8n-28486E)](https://apify.com/mhrmsg)

Production **Model Context Protocol (MCP)** and REST data tools built for **Claude Desktop, Cursor, Windsurf, Cline, Clay, Make, and n8n** — delivering sub-2-second, context-window-safe structured JSON + LLM Markdown across 7 high-signal commercial domains.

- **Live Daily Intelligence Hub**: https://mhrmsg.github.io/b2b-intel-hub/
- **Machine-Readable LLM Directory (`/llms.txt`)**: https://mhrmsg.github.io/b2b-intel-hub/llms.txt

---

## 7 Production MCP Endpoints

| MCP Tool Slug | Domain | What It Extracts | Cloud Endpoint |
| :--- | :--- | :--- | :--- |
| `mhrmsg/sec-edgar-regulatory-insider-mcp` | **FinTech / Quant** | Decoded SEC 8-K Material Events (Item 1.05 Cyber, M&A, Layoffs) & Raw Form 4 Insider Whale USD Flows | [Open on Apify](https://apify.com/mhrmsg/sec-edgar-regulatory-insider-mcp) |
| `mhrmsg/us-federal-contracts-b2b-leads-mcp` | **GovTech / B2B SDR** | Fresh US Federal Prime Contract Awards & 90–180 Day Expiring Contract Re-Compete Leads | [Open on Apify](https://apify.com/mhrmsg/us-federal-contracts-b2b-leads-mcp) |
| `mhrmsg/clinical-trials-biotech-leads-mcp` | **Biotech / CRO** | Recruiting Phase 1–3 Clinical Trials with **Direct Study Coordinator Emails & Phones** + Readout Catalysts | [Open on Apify](https://apify.com/mhrmsg/clinical-trials-biotech-leads-mcp) |
| `mhrmsg/cisa-kev-epss-vuln-triage-mcp` | **Cybersecurity SOC** | CISA Known Exploited Vulnerabilities (KEV), Ransomware Flags & FIRST.org 30-Day EPSS Scores | [Open on Apify](https://apify.com/mhrmsg/cisa-kev-epss-vuln-triage-mcp) |
| `mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp` | **Life-Science Sales** | Newly Funded Commercial SBIR/STTR Biotech Startups, Principal Investigators & Direct Lab Budgets | [Open on Apify](https://apify.com/mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp) |
| `mhrmsg/b2b-domain-techstack-contacts-mcp` | **Outbound / MarTech** | 34+ SaaS & E-Commerce Fingerprints (Shopify, Stripe, HubSpot, Klaviyo), Social Links & Public Emails | [Open on Apify](https://apify.com/mhrmsg/b2b-domain-techstack-contacts-mcp) |
| `mhrmsg/defi-yield-tvl-alpha-mcp` | **Web3 / Crypto AI** | Institutional-TVL Stablecoin Yield Screener & 7-Day Whale TVL Momentum Leaders (18,700+ Pools) | [Open on Apify](https://apify.com/mhrmsg/defi-yield-tvl-alpha-mcp) |

---

## Quickstart: Connect to Claude Desktop or Cursor in 30 Seconds

Add to your `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "b2b-regulatory-intel": {
      "url": "https://mcp.apify.com?actors=mhrmsg/sec-edgar-regulatory-insider-mcp,mhrmsg/us-federal-contracts-b2b-leads-mcp,mhrmsg/clinical-trials-biotech-leads-mcp,mhrmsg/cisa-kev-epss-vuln-triage-mcp,mhrmsg/nih-biotech-sbir-grants-b2b-leads-mcp,mhrmsg/b2b-domain-techstack-contacts-mcp,mhrmsg/defi-yield-tvl-alpha-mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_APIFY_API_TOKEN>"
      }
    }
  }
}
```
