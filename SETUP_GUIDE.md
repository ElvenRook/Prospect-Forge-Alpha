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