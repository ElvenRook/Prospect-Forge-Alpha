"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Quick script to copy schema file for easy pasting
 */
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const schemaSource = path_1.default.join(process.cwd(), 'src', 'database', 'schema.sql');
const schemaDestination = path_1.default.join(process.cwd(), 'SCHEMA_TO_RUN.sql');
try {
    const schema = fs_1.default.readFileSync(schemaSource, 'utf-8');
    fs_1.default.writeFileSync(schemaDestination, schema, 'utf-8');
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
}
catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
}
//# sourceMappingURL=copy-schema.js.map