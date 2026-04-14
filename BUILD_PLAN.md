# 🎯 Prospect Research Agent - Build Plan

> **Based on Lessie.ai** - AI-powered people search and lead generation system

---

## 📋 Executive Summary

**Goal:** Build an autonomous AI agent that discovers, enriches, scores, and generates outreach for high-quality prospects across 100+ data sources.

**Inspiration:** Lessie.ai's 4-step workflow:
1. Natural language query → Structured search
2. Multi-source discovery (LinkedIn, Twitter, GitHub, etc.)
3. Smart scoring & prioritization
4. Personalized outreach automation

---

## 🏗️ Architecture Overview

```
User Query → Query Parser → Search Aggregator → Profile Extractor → Enrichment Engine → Scoring Engine → Outreach Generator → CRM Storage
```

### Core Pipeline Components

| Component | Purpose | Technology |
|-----------|---------|------------|
| **Query Parser** | Convert natural language to structured search | LLM (Qwen 3.5) |
| **Search Aggregator** | Multi-source web search | Serper API + Apify + Custom scrapers |
| **Profile Extractor** | Extract data from URLs | Puppeteer/Playwright + LLM |
| **Enrichment Engine** | Add context, signals, pain points | LLM analysis |
| **Scoring Engine** | Rank leads by opportunity | Weighted scoring algorithm |
| **Outreach Generator** | Create personalized messages | LLM with templates |
| **CRM Writer** | Store leads & track outreach | Supabase/PostgreSQL |

---

## 📦 Dependencies & Installation

### Phase 1: Core Setup

```bash
# Create project structure
mkdir -p prospect-research-agent/{src/{parsers,searchers,extractors,enrichers,scorers,outreach,database},tests,config,docs}
cd prospect-research-agent

# Initialize Node.js project
npm init -y

# Install core dependencies
npm install express axios cheerio puppeteer playwright
npm install @anthropic-ai/sdk openai
npm install @supabase/supabase-js
npm install zod
npm install dotenv winston
npm install typescript @types/node ts-node --save-dev
```

### Phase 2: Search & Scraping APIs

```bash
# Search APIs (choose based on budget/needs)
npm install serper-client
npm install apify-client

# Alternative: Direct HTTP
npm install axios
```

### Phase 3: Database Setup

```bash
# Supabase for CRM storage
npm install @supabase/supabase-js

# Or local PostgreSQL
npm install pg sequelize
```

### Phase 4: Development Tools

```bash
# Testing
npm install jest @types/jest ts-jest --save-dev

# Linting & Formatting
npm install eslint prettier @typescript-eslint/parser --save-dev

# Process Management
npm install concurrently nodemon --save-dev
```

---

## 🗂️ Project Structure

```
prospect-research-agent/
├── src/
│   ├── index.ts                 # Main entry point
│   ├── config/
│   │   ├── index.ts             # Configuration loader
│   │   └── schemas.ts           # Zod schemas for validation
│   ├── parsers/
│   │   └── query-parser.ts      # Natural language → structured query
│   ├── searchers/
│   │   ├── search-aggregator.ts # Multi-source search orchestration
│   │   ├── serper-searcher.ts   # Serper API integration
│   │   └── apify-searcher.ts    # Apify actor integration
│   ├── extractors/
│   │   ├── profile-extractor.ts # URL → structured lead data
│   │   └── social-scraper.ts    # Social media profile scraping
│   ├── enrichers/
│   │   └── enrichment-engine.ts # Add signals, pain points, context
│   ├── scorers/
│   │   └── scoring-engine.ts    # Lead scoring algorithm
│   ├── outreach/
│   │   └── outreach-generator.ts # Personalized message creation
│   ├── database/
│   │   ├── crm-writer.ts        # Store leads & outreach
│   │   └── schema.sql           # Database schema
│   └── utils/
│       ├── logger.ts            # Winston logger
│       └── rate-limiter.ts      # API rate limiting
├── tests/
│   ├── query-parser.test.ts
│   ├── scoring-engine.test.ts
│   └── outreach-generator.test.ts
├── config/
│   ├── default.yaml             # Default configuration
│   └── .env.example             # Environment variables template
├── docs/
│   ├── API.md                   # API documentation
│   └── WORKFLOW.md              # Usage examples
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 🔧 Configuration Schema

Based on your LeadForge AI config, here's the implementation structure:

### Environment Variables (`.env`)

```bash
# API Keys
SERPER_API_KEY=your_serper_key
APIFY_API_KEY=your_apify_key
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
LLM_API_KEY=your_llm_key

# App Settings
MAX_LEADS=25
TIMEOUT_SECONDS=60
RETRY_ATTEMPTS=2
LOG_LEVEL=info
```

### Database Schema (PostgreSQL/Supabase)

```sql
-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT, -- person, company, organization
  role TEXT,
  website TEXT,
  description TEXT,
  summary TEXT,
  signals TEXT[], -- pain points, opportunities
  score INTEGER, -- 1-100
  contact_info JSONB, -- email, phone, social links
  source_urls TEXT[],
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
  status TEXT DEFAULT 'draft', -- draft, sent, replied, converted
  sent_at TIMESTAMP,
  replied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 Implementation Phases

### Phase 1: Foundation (Week 1)
- [x] Research & planning (this document)
- [ ] Project setup & dependencies
- [ ] Database schema & Supabase integration
- [ ] Configuration system
- [ ] Basic logging & error handling

### Phase 2: Core Pipeline (Week 2)
- [ ] Query parser with LLM
- [ ] Search aggregator (Serper integration)
- [ ] Profile extractor (basic scraping)
- [ ] Data validation with Zod schemas

### Phase 3: Intelligence Layer (Week 3)
- [ ] Enrichment engine (LLM analysis)
- [ ] Scoring engine (weighted algorithm)
- [ ] Outreach generator (personalized templates)
- [ ] CRM writer (database integration)

### Phase 4: Polish & Testing (Week 4)
- [ ] End-to-end pipeline integration
- [ ] Rate limiting & error recovery
- [ ] Unit & integration tests
- [ ] Documentation & examples
- [ ] Performance optimization

---

## 🎯 Key Features (MVP)

### Must-Have
1. **Natural Language Queries** - "Find marketing managers at AI startups in NYC"
2. **Multi-Source Search** - Search 5+ platforms simultaneously
3. **Lead Scoring** - 1-100 score based on relevance, intent, opportunity
4. **Personalized Outreach** - Custom emails/DMs per lead
5. **CRM Storage** - Persistent lead tracking

### Nice-to-Have (Post-MVP)
1. **Real-time Verification** - Email/contact validation
2. **Social Media Scraping** - LinkedIn, Twitter, GitHub profiles
3. **Automated Follow-ups** - Multi-touch outreach sequences
4. **Analytics Dashboard** - Conversion tracking, A/B testing
5. **Export Options** - CSV, HubSpot, Salesforce integration

---

## 🔐 Security & Compliance

### Data Handling
- ✅ No credential harvesting
- ✅ Respect robots.txt & rate limits
- ✅ Cache results to minimize repeated requests
- ✅ GDPR compliance for EU prospects

### API Usage
- ✅ Store API keys in environment variables
- ✅ Implement rate limiting per provider
- ✅ Retry logic with exponential backoff
- ✅ Error logging without exposing sensitive data

---

## 📊 Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Lead Accuracy | 90%+ | Manual verification sample |
| Contact Data Quality | 85%+ | Email deliverability |
| Search Speed | <30s | Time from query to results |
| Outreach Response Rate | 15%+ | Track replies/clicks |
| System Uptime | 99%+ | Monitoring & alerts |

---

## 🛠️ Tech Stack Summary

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Runtime** | Node.js 20+ | Async I/O, rich ecosystem |
| **Language** | TypeScript | Type safety, maintainability |
| **LLM** | Qwen 3.5 (Copilot) | Context-aware analysis |
| **Search** | Serper + Apify | Multi-source coverage |
| **Scraping** | Puppeteer/Playwright | Dynamic content support |
| **Database** | Supabase (PostgreSQL) | Easy setup, generous free tier |
| **Validation** | Zod | Runtime type checking |
| **Logging** | Winston | Structured, configurable |

---

## 📚 Relevant Skills from Repository

Based on the antigravity-awesome-skills repository:

### Directly Applicable
- `@brainstorming` - Design facilitation & planning
- `@market-seo` - Search optimization strategies
- `@market-competitors` - Competitive research methods
- `@market-research` - Market analysis frameworks
- `@web-research` - Online data gathering techniques
- `@data-extraction` - Structured data collection
- `@copywriting` - Outreach message creation

### Supporting Skills
- `@api-patterns` - Clean API design
- `@database-design` - Schema optimization
- `@error-handling` - Robust failure recovery
- `@testing-strategies` - Quality assurance

---

## 🎬 Next Steps

### Immediate Actions
1. **Approve this plan** - Review & adjust scope
2. **Create project structure** - Initialize repository
3. **Install dependencies** - Set up development environment
4. **Configure APIs** - Obtain Serper, Apify, Supabase keys
5. **Start Phase 1** - Begin core implementation

### Questions for User
1. **Budget for APIs?** - Serper (~$50/mo), Apify (~$49/mo), Supabase (free tier OK)
2. **Target industries?** - Focus on specific verticals initially?
3. **Geographic scope?** - US-only or global?
4. **Integration needs?** - HubSpot, Salesforce, or custom CRM?
5. **Timeline?** - MVP in 2 weeks or full-featured in 4 weeks?

---

## 📞 Support & Resources

- **Lessie.ai Benchmark**: https://lessie.ai/benchmark
- **Serper API**: https://serper.dev
- **Apify Actors**: https://apify.com
- **Supabase Docs**: https://supabase.com/docs
- **Puppeteer Docs**: https://pptr.dev

---

**Status:** ✅ Plan Complete | **Next:** Install Dependencies & Setup Project
