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
|-----------|---------|----------|
| **Query Parser** | Convert natural language to structured search | LLM (Qwen 3.5) |
| **Search Aggregator** | Multi-source web search | Serper API + Apify + Custom scrapers |
| **Profile Extractor** | Extract data from URLs | Puppeteer/Playwright + LLM |
| **Enrichment Engine** | Add context, signals, pain points | LLM analysis |
| **Scoring Engine** | Rank leads by opportunity | Weighted scoring algorithm |
| **Outreach Generator** | Create personalized messages | LLM with templates |
| **CRM Writer** | Store leads & track outreach | Supabase/PostgreSQL |

---