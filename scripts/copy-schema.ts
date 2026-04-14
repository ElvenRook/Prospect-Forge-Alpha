/**
 * Quick script to copy schema file for easy pasting
 */
import fs from 'fs';
import path from 'path';

const schemaSource = path.join(process.cwd(), 'src', 'database', 'schema.sql');
const schemaDestination = path.join(process.cwd(), 'SCHEMA_TO_RUN.sql');

try {
  const schema = fs.readFileSync(schemaSource, 'utf-8');
  fs.writeFileSync(schemaDestination, schema, 'utf-8');
  
  console.log('\n✅ Schema file created: SCHEMA_TO_RUN.sql');
  console.log(`📊 File size: ${(schema.length / 1024).toFixed(2)} KB`);
  console.log(`📝 Lines: ${schema.split('\n').length}`);
  console.log('\n🚀 Next steps:');
  console.log('   1. Open: SCHEMA_TO_RUN.sql');
  console.log('   2. Copy all content (Ctrl+A, Ctrl+C)');
  console.log('   3. Go to: https://app.supabase.com/project/jkjqlkfjuhkkorrvrtpw/sql');
  console.log('   4. Click "New Query"');
  console.log('   5. Paste your schema (Ctrl+V)');
  console.log('   6. Click "Run"\n');
} catch (error) {
  console.error('❌ Error:', (error as any).message);
  process.exit(1);
}
