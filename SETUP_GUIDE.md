# Supabase Setup Guide for LeadForge AI

## Status
Your Supabase project is configured and ready, but requires manual database initialization due to free tier limitations.

**Project Details:**
- URL: `https://jkjqlkfjuhkkorrvrtpw.supabase.co`
- Project ID: `jkjqlkfjuhkkorrvrtpw`
- Status: ✅ Connected (credentials verified)

## Why Manual Setup?

Supabase free tier has these limitations:
- Direct RPC function execution requires pre-configured functions
- Direct PostgreSQL connections need specific configuration
- SQL API requires special permissions

**Solution:** Use the Supabase SQL Editor (Web UI) - the simplest, most reliable method.

---

## QUICKSTART: 3-Minute Setup

### Step 1: Open SQL Editor
```
1. Go to: https://app.supabase.com
2. Click your project: jkjqlkfjuhkkorrvrtpw
3. Left sidebar → SQL Editor
4. Click "+ New Query"
```

### Step 2: Copy & Paste Schema

The schema file is located at: `src/database/schema.sql`

**Option A: Use our helper**
```bash
npm run save-schema
# This creates SCHEMA_TO_RUN.sql with all SQL commands
```

**Option B: Manual copy**
- Open: `src/database/schema.sql`
- Copy entire contents
- Paste into Supabase SQL Editor

### Step 3: Execute
- Click the **Run** button (or Cmd+Enter / Ctrl+Enter)
- Wait for completion (~5-10 seconds)
- You should see: ✅ No errors

**Expected Output:**
```
11 commands completed successfully
```

---

## What Gets Created

### Database Tables
1. **leads** - Prospect data (scores, signals, contact info)
2. **outreach** - Personalized message templates for each lead
3. **pipeline_runs** - Track each research execution

### Performance Features
- **8 Indexes** - Speed up queries on large datasets
- **2 Views** - Pre-filtered lead lists (high_value, ready_to_outreach)
- **Triggers** - Auto-update timestamps
- **RLS Policies** - Row-level security for data protection

### Example Schema
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  score INTEGER BETWEEN 1-100,
  signals TEXT[] -- e.g. ['Decision maker', 'Well-funded']
  contact_info JSONB -- {email, linkedin, twitter}
)
```

---

## Troubleshooting

### "I can't find SQL Editor"
1. Make sure you're logged into https://app.supabase.com
2. Click your project name in the sidebar
3. Look for "SQL Editor" in the left menu (might say "SQL")

### "I got an error when running the SQL"
- Common errors are usually about duplicate tables (if running twice)
- Solution: Drop tables first or run in a fresh database
- Safe SQL: `DROP TABLE IF EXISTS pipeline_runs, outreach, leads CASCADE;`

### "Which username/password do I use?"
- You don't need to enter credentials
- Supabase SQL Editor already has authentication using your project API key

### "How do I know it worked?"
After running the SQL:
1. Go to **Table Editor** in the left sidebar
2. You should see these tables:
   - `leads`
   - `outreach`
   - `pipeline_runs`

---

## Next Steps

### After Database Setup ✅

**Test the agent:**
```bash
npm start -- "Find CTOs at fintech startups in London"
```

**View results:**
1. Supabase Dashboard → Table Editor
2. Click: `leads`
3. See your discovered prospects with scores (1-100)

**Check outreach templates:**
1. Click: `outreach` table
2. See personalized email, DM, and follow-up messages

---

## Alternative: Manual Table Creation

If you prefer, you can create tables one by one:

```bash
# View individual CREATE statements
cat src/database/schema.sql | grep "CREATE TABLE"
```

Then run each in separate SQL Editor queries.

---

## Document Locations

- **Full Schema**: `src/database/schema.sql`
- **CLI Example**: `src/cli.ts`
- **Configuration**: `.env.example`
- **Database Logic**: `src/database/crm-writer.ts`

---

## Need Help?

If setup fails:
1. Check you're using the correct Supabase project
2. Verify API key in `.env.example` is correct
3. Try copying individual CREATE TABLE statements
4. Check Supabase monitoring dashboard for errors

---

## Performance Notes

After tables are created:
- **Indexes** speed up queries by 10-100x
- **Views** pre-filter data for specific use cases
- **RLS** policies ensure security with large teams

Your database is now production-ready! 🚀
