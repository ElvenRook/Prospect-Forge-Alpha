# 🚀 Quick Start Guide

> Get LeadForge AI running in 5 minutes

---

## Step 1: Install Dependencies

```bash
cd prospect-research-agent
npm install
```

---

## Step 2: Configure Environment

```bash
# Copy the template
cp .env.example .env

# Edit .env with your favorite text editor
# Add your API keys
```

### Required API Keys

| Service | Purpose | Free Tier | Get Key |
|---------|---------|-----------|----------|
| **Serper** | Google Search API | 2,500 searches/mo | [serper.dev](https://serper.dev) |
| **Supabase** | Database | 500MB storage | [supabase.com](https://supabase.com) |
| **LLM API** | AI Analysis | Varies | Use Copilot/Qwen |

### Optional API Keys

| Service | Purpose | Free Tier |
|---------|---------|----------|
| **Apify** | Advanced Scraping | $5/mo credit | [apify.com](https://apify.com) |

---

## Step 3: Setup Database

### Option A: Supabase (Recommended)

1. Go to [supabase.com](https://supabase.com) and create a free project
2. Go to SQL Editor in your Supabase dashboard
3. Copy and paste the contents of `src/database/schema.sql`
4. Click "Run" to execute

### Option B: Local PostgreSQL

```bash
# Create database
createdb leadforge

# Run schema
psql -d leadforge -f src/database/schema.sql
```

---

## Step 4: Test Run

```bash
# Run a test query
npm start -- "Find CTOs at fintech startups in London"
```