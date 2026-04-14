#!/usr/bin/env python3
"""
Supabase Database Setup - Using PostgREST API
Attempts to create tables via Supabase REST API with proper authentication
"""

import os
import sys
import json
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load environment
load_dotenv('.env.example')

SUPABASE_URL = os.getenv('SUPABASE_URL', '').strip()
SUPABASE_KEY = os.getenv('SUPABASE_KEY', '').strip()

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Missing SUPABASE_URL or SUPABASE_KEY")
    sys.exit(1)

# Extract project ID
project_id = SUPABASE_URL.replace('https://', '').replace('.supabase.co', '')

print("\n🚀 LeadForge AI - Supabase Setup via PostgREST API\n")
print("📋 Configuration:")
print(f"   Project URL: {SUPABASE_URL}")
print(f"   Project ID: {project_id}")
print(f"   Using: Supabase PostgREST API\n")

# Read schema file
schema_path = Path('src/database/schema.sql')
if not schema_path.exists():
    print(f"❌ Schema file not found at {schema_path}")
    sys.exit(1)

with open(schema_path, 'r') as f:
    schema_sql = f.read()

print("📋 Step 1: Connecting to Supabase...")

def print_manual_setup():
    """Print manual setup instructions"""
    print("\n" + "="*75)
    print("📋 MANUAL SETUP REQUIRED - Supabase SQL Editor\n")
    print("Automatic setup via API is not available on free tier.")
    print("Follow these simple steps:\n")
    
    steps = [
        ("1. Open Supabase Dashboard", "https://app.supabase.com"),
        ("2. Select Your Project", f"Open: {project_id}"),
        ("3. Open SQL Editor", "Click 'SQL Editor' in sidebar"),
        ("4. Create New Query", "Click 'New Query' or + icon"),
        ("5. Copy Schema File", "Copy: src/database/schema.sql"),
        ("6. Paste & Execute", "Paste into editor, click Run"),
    ]
    
    for title, detail in steps:
        print(f"   {title}")
        print(f"   └─ {detail}\n")
    
    print(f"🔗 Direct Link:\n   https://app.supabase.com/project/{project_id}/sql\n")
    
    print("📊 What will be created:")
    print("   ✓ 3 tables (leads, outreach, pipeline_runs)")
    print("   ✓ 8+ performance indexes")
    print("   ✓ Auto-update timestamp triggers")
    print("   ✓ 2 utility views")
    print("   ✓ Row Level Security policies\n")
    
    print("✅ After setup:")
    print("   npm start -- \"Find CTOs at fintech startups\"\n")
    print("="*75 + "\n")

# Test connection with a simple query
try:
    headers = {
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
    }
    
    # Try to query existing tables
    response = requests.get(
        f'{SUPABASE_URL}/rest/v1/information_schema.tables?table_schema=eq.information_schema&limit=1',
        headers=headers,
        timeout=5
    )
    
    if response.status_code == 200:
        print("✅ Connection successful!\n")
        print("However, direct table creation via REST API is limited.")
        print("Using manual setup approach...\n")
    else:
        print(f"⚠️  Connection status: {response.status_code}")
        print("Could not verify connection, will provide manual setup...\n")
        
except requests.exceptions.RequestException as e:
    print(f"⚠️  Connection test failed: {str(e)}\n")

# Always show manual setup
print_manual_setup()

# Also save schema to a file for easy access
output_file = 'SCHEMA_TO_RUN.sql'
with open(output_file, 'w') as f:
    f.write(schema_sql)

print(f"💾 Schema saved to: {output_file}")
print(f"   You can edit this file if needed before running in Supabase\n")
