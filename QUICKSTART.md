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
|---------|---------|-----------|---------|
| **Serper** | Google Search API | 2,500 searches/mo | [serper.dev](https://serper.dev) |
| **Supabase** | Database | 500MB storage | [supabase.com](https://supabase.com) |
| **LLM API** | AI Analysis | Varies | Use Copilot/Qwen |

### Optional API Keys

| Service | Purpose | Free Tier |
|---------|---------|-----------|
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

### Expected Output

```
🎯 LeadForge AI - Prospect Research Agent

⚙️  Checking configuration...
✅ Configuration loaded

🔍 Searching for: "Find CTOs at fintech startups in London"

⏳ This may take a minute...

🚀 Starting LeadForge AI pipeline
Step 1/7: Parsing query...
✅ Query parsed
Step 2/7: Searching multiple sources...
✅ Search completed
Step 3/7: Extracting profiles from URLs...
✅ Profiles extracted
Step 4/7: Enriching leads with AI analysis...
✅ Leads enriched
Step 5/7: Scoring leads by opportunity...
✅ Leads scored
Step 6/7: Generating personalized outreach...
✅ Outreach generated
Step 7/7: Storing in CRM...
✅ CRM storage completed

================================================================================
📊 RESULTS
================================================================================

📈 Metadata:
   Total Searched: 50
   Total Extracted: 35
   Total Scored: 35
   Processing Time: 45.23s

🎯 Top Leads (25 found):

1. Jane Smith
   Type: person
   Role: CTO at FinTech Startup
   Score: 87/100
   Summary: CTO with 10+ years in fintech...
   Signals: Decision maker, Well-funded

...

================================================================================
✅ Pipeline completed successfully!
================================================================================
```

---

## Step 5: View Results

### In Supabase Dashboard

1. Go to your Supabase project
2. Click "Table Editor"
3. View `leads` table - see all discovered prospects
4. View `outreach` table - see generated messages

### In Terminal

Results are displayed automatically after each run.

---

## Common Queries

```bash
# B2B Lead Generation
npm start -- "Find marketing directors at Series A-B fintech startups in US & UK"

# Investor Prospecting
npm start -- "Find seed investors for AI startups"

# Talent Sourcing
npm start -- "Find senior backend engineers in Berlin with Go experience"

# Partnership Discovery
npm start -- "Find podcast hosts in the SaaS space"

# Influencer Research
npm start -- "Find tech YouTubers with 50K-500K subscribers"
```

---

## Troubleshooting

### ❌ "API key not configured"

**Solution:** Check `.env` file has all required keys:
```bash
SERPER_API_KEY=your_key_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_key_here
```

### ❌ "Cannot find module"

**Solution:** Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### ❌ Puppeteer browser errors

**Solution:** Install browser binaries:
```bash
npx puppeteer install
```

### ❌ Low or no results

**Solutions:**
1. Try broader search queries
2. Check Serper API quota
3. Increase `MAX_LEADS` in `.env`
4. Verify search terms are specific but not too narrow

---

## Next Steps

### ✅ You're Ready!

Now you can:

1. **Run prospect research** - Use natural language queries
2. **Review leads** - Check Supabase dashboard for full results
3. **Customize outreach** - Edit generated messages before sending
4. **Track responses** - Update outreach status as replies come in

### 📚 Learn More

- [Full README](README.md) - Complete documentation
- [BUILD_PLAN](BUILD_PLAN.md) - Architecture details
- [API Docs](docs/API.md) - API reference (TODO)

### 🛠️ Customize

- Edit scoring weights in `src/scorers/scoring-engine.ts`
- Modify outreach templates in `src/outreach/outreach-generator.ts`
- Add new search providers in `src/searchers/search-aggregator.ts`

---

## Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/prospect-research-agent/issues)
- **Documentation:** [README.md](README.md)
- **Email:** support@example.com

---

**Happy Prospecting! 🎯**
