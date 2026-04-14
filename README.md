# 🎯 LeadForge AI - Prospect Research Agent

> **AI-powered lead generation and outreach system inspired by Lessie.ai**

An autonomous AI agent that discovers, enriches, scores, and generates personalized outreach for high-quality prospects across 100+ data sources.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org/)

---

## 🌟 Features

- **Natural Language Queries** - "Find marketing managers at AI startups in NYC"
- **Multi-Source Search** - Searches across Serper, Apify, and custom scrapers
- **Profile Extraction** - Scrapes LinkedIn, Twitter, GitHub, and company websites
- **AI Enrichment** - Adds context, pain points, and opportunity signals
- **Smart Scoring** - Ranks leads 1-100 based on relevance, intent, and opportunity
- **Personalized Outreach** - Generates custom emails, DMs, and follow-ups
- **CRM Integration** - Stores results in Supabase/PostgreSQL

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- API keys (see Configuration below)

### Installation

```bash
# Clone or navigate to project
cd prospect-research-agent

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
```

### Configuration

Edit `.env` file with your API keys:

```bash
# Search APIs
SERPER_API_KEY=your_serper_key
APIFY_API_KEY=your_apify_key

# Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_key

# LLM (for AI analysis)
LLM_API_KEY=your_llm_key

# Settings
MAX_LEADS=25
LOG_LEVEL=info
```

### First Run

```bash
# Run with a query
npm start -- "Find CTOs at fintech startups in London"

# Development mode with auto-reload
npm run dev -- "Find e-commerce owners looking for marketing"
```

---

## 📋 Example Queries

```bash
# B2B Lead Generation
npm start -- "Find marketing directors at Series A-B fintech startups in US & UK"

# Investor Prospecting
npm start -- "Find seed investors for AI startups specializing in machine learning"

# Talent Sourcing
npm start -- "Find senior backend engineers in Berlin with 5+ years experience in Go"

# Partnership Discovery
npm start -- "Find event organizers and podcast hosts in the SaaS space"

# Influencer Research
npm start -- "Find tech YouTubers with 50K-500K subscribers in productivity niche"
```

---

## 🏗️ Architecture

### Pipeline Flow

```
User Query
    ↓
[Query Parser] → Structured search intent
    ↓
[Search Aggregator] → Multi-source search (Serper, Apify)
    ↓
[Profile Extractor] → Scrape URLs (LinkedIn, Twitter, GitHub, websites)
    ↓
[Enrichment Engine] → Add signals, pain points, context
    ↓
[Scoring Engine] → Rank 1-100 by opportunity
    ↓
[Outreach Generator] → Create personalized emails/DMs
    ↓
[CRM Writer] → Store in Supabase/PostgreSQL
```

### Component Breakdown

| Component | File | Purpose |
|-----------|------|---------|
| **Query Parser** | `src/parsers/query-parser.ts` | Natural language → structured query |
| **Search Aggregator** | `src/searchers/search-aggregator.ts` | Multi-source search orchestration |
| **Profile Extractor** | `src/extractors/profile-extractor.ts` | URL → structured lead data |
| **Enrichment Engine** | `src/enrichers/enrichment-engine.ts` | AI analysis & signal detection |
| **Scoring Engine** | `src/scorers/scoring-engine.ts` | Opportunity scoring (1-100) |
| **Outreach Generator** | `src/outreach/outreach-generator.ts` | Personalized message creation |
| **CRM Writer** | `src/database/crm-writer.ts` | Database storage |

---

## 📦 Project Structure

```
prospect-research-agent/
├── src/
│   ├── index.ts                 # Main pipeline orchestrator
│   ├── cli.ts                   # CLI entry point
│   ├── config/
│   │   ├── index.ts             # Configuration loader
│   │   └── schemas.ts           # Zod validation schemas
│   ├── parsers/
│   │   └── query-parser.ts      # Query parsing logic
│   ├── searchers/
│   │   └── search-aggregator.ts # Multi-source search
│   ├── extractors/
│   │   └── profile-extractor.ts # Web scraping & extraction
│   ├── enrichers/
│   │   └── enrichment-engine.ts # AI enrichment
│   ├── scorers/
│   │   └── scoring-engine.ts    # Lead scoring algorithm
│   ├── outreach/
│   │   └── outreach-generator.ts # Message generation
│   ├── database/
│   │   └── crm-writer.ts        # CRM integration
│   └── utils/
│       └── logger.ts            # Logging utility
├── tests/
├── docs/
├── .env.example
├── package.json
└── README.md
```

---

## 🔧 API Setup

### Serper (Google Search API)

1. Sign up at [serper.dev](https://serper.dev)
2. Get your API key from dashboard
3. Add to `.env`: `SERPER_API_KEY=your_key`

**Pricing:** Free tier available (2,500 searches/month), paid plans from $50/month

### Apify (Web Scraping Platform)

1. Sign up at [apify.com](https://apify.com)
2. Get API token from account settings
3. Add to `.env`: `APIFY_API_KEY=your_key`

**Pricing:** Free tier ($5/month), paid plans from $49/month

### Supabase (Database)

1. Sign up at [supabase.com](https://supabase.com)
2. Create new project
3. Get URL and anon key from settings
4. Add to `.env`:
   ```bash
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your_anon_key
   ```

**Pricing:** Free tier (500MB database, 50K monthly active users)

### Database Schema

Run this SQL in your Supabase SQL editor:

```sql
-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT,
  role TEXT,
  website TEXT,
  description TEXT,
  summary TEXT,
  signals TEXT[],
  score INTEGER,
  contact_info JSONB,
  source_urls TEXT[],
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Outreach table
CREATE TABLE outreach (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id),
  email_template TEXT,
  dm_template TEXT,
  follow_up_template TEXT,
  personalization_notes TEXT[],
  status TEXT DEFAULT 'draft',
  sent_at TIMESTAMP,
  replied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_leads_score ON leads(score DESC);
CREATE INDEX idx_leads_type ON leads(type);
CREATE INDEX idx_outreach_status ON outreach(status);
```

---

## 📊 Output Example

```json
{
  "leads": [
    {
      "name": "Jane Smith",
      "type": "person",
      "role": "CTO at FinTech Startup",
      "website": "https://example.com",
      "description": "Building the future of payments...",
      "summary": "CTO with 10+ years in fintech. Signals: Decision maker, Well-funded",
      "signals": ["Decision maker", "Well-funded", "Growth phase"],
      "score": 87,
      "contact_info": {
        "email": "jane@example.com",
        "linkedin": "https://linkedin.com/in/janesmith"
      }
    }
  ],
  "outreach": [
    {
      "email": "Subject: Quick question about FinTech Startup\n\nHi Jane,\n\nI noticed your work in fintech...",
      "dm": "Hi Jane, Came across your profile...",
      "follow_up": "Hi Jane, Just circling back..."
    }
  ],
  "metadata": {
    "total_searched": 50,
    "total_extracted": 35,
    "total_scored": 35,
    "processing_time_ms": 45000
  }
}
```

---

## 🎯 Scoring Algorithm

Leads are scored 1-100 based on weighted factors:

| Factor | Weight | Description |
|--------|--------|-------------|
| **Relevance** | 40% | How well they match your query |
| **Intent** | 30% | Buying intent signals |
| **Opportunity Gap** | 20% | Room for improvement/pain points |
| **Contactability** | 10% | Ease of reaching them |

### Signal Detection

The enrichment engine automatically detects:

**Positive Signals:**
- Decision maker / C-level executive
- Actively hiring
- Well-funded / Recent investment
- Growth phase / Scaling
- Product launch

**Pain Points:**
- No website
- Limited online presence
- Low SEO investment
- Poor branding signals

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- scoring-engine.test.ts
```

---

## 🛠️ Development

### Build TypeScript

```bash
npm run build
```

### Lint Code

```bash
npm run lint
```

### Clean Build Artifacts

```bash
npm run clean
```

### Add New Search Provider

1. Create new searcher in `src/searchers/`
2. Add to `search-aggregator.ts` switch statement
3. Update config schema if needed

---

## 🔐 Security & Compliance

- ✅ No credential harvesting
- ✅ Respects robots.txt
- ✅ Rate limiting enabled by default
- ✅ GDPR-aware data handling
- ✅ API keys stored in environment variables
- ✅ Error logging without sensitive data exposure

---

## 📈 Performance

| Metric | Target | Notes |
|--------|--------|-------|
| Search Speed | <30s | Depends on query complexity |
| Lead Accuracy | 90%+ | Manual verification recommended |
| Contact Quality | 85%+ | Email deliverability |
| System Uptime | 99%+ | With proper error handling |

---

## 🚧 Roadmap

### Phase 1 (Current) - MVP
- ✅ Core pipeline implementation
- ✅ Basic search & extraction
- ✅ AI enrichment & scoring
- ✅ Outreach generation
- ⏳ CRM integration

### Phase 2 - Enhanced Features
- [ ] Real-time email verification
- [ ] LinkedIn advanced scraping
- [ ] Automated follow-up sequences
- [ ] A/B testing for outreach
- [ ] Analytics dashboard

### Phase 3 - Scale
- [ ] Distributed search workers
- [ ] Advanced deduplication
- [ ] Team collaboration features
- [ ] HubSpot/Salesforce integration
- [ ] API for third-party integrations

---

## 🐛 Troubleshooting

### "API key not configured" warnings
- Copy `.env.example` to `.env`
- Fill in all required API keys
- Restart the application

### Puppeteer/Playwright installation issues
```bash
# Install browser binaries
npx puppeteer install
npx playwright install
```

### Supabase connection errors
- Verify URL and key in `.env`
- Check database schema is created
- Ensure network access is allowed

### Low lead counts
- Try broader search queries
- Increase `MAX_LEADS` in `.env`
- Check search API quotas

---

## 📚 Documentation

- [BUILD_PLAN.md](BUILD_PLAN.md) - Original build plan and architecture
- [docs/API.md](docs/API.md) - API reference (TODO)
- [docs/WORKFLOW.md](docs/WORKFLOW.md) - Usage examples (TODO)

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

---

## 🙏 Acknowledgments

- Inspired by [Lessie.ai](https://lessie.ai) - AI People Search Engine
- Built with [antigravity-awesome-skills](https://github.com/sickn33/antigravity-awesome-skills) methodology
- Uses [Serper](https://serper.dev) for search
- Powered by [Supabase](https://supabase.com) for database

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/prospect-research-agent/issues)
- **Email:** support@example.com
- **Documentation:** https://github.com/yourusername/prospect-research-agent/wiki

---

**Made with ❤️ using AI-assisted development**
