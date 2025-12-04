import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function runMigration(fileName: string) {
  const filePath = path.join(__dirname, fileName);
  
  if (!fs.existsSync(filePath)) {
    console.error(`Migration file not found: ${filePath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(filePath, 'utf-8');
  
  console.log(`Running migration: ${fileName}`);
  console.log('SQL:', sql.substring(0, 200) + '...');

  const { error } = await supabase.rpc('exec_sql', { sql_query: sql });

  if (error) {
    console.error('Migration failed:', error.message);
    
    const statements = sql.split(';').filter(s => s.trim());
    console.log(`\nTrying to execute ${statements.length} statements individually...`);
    
    for (const statement of statements) {
      if (!statement.trim() || statement.trim().startsWith('--')) continue;
      
      const { error: stmtError } = await supabase.rpc('exec_sql', { 
        sql_query: statement + ';' 
      });
      
      if (stmtError) {
        console.log(`Statement failed (may already exist): ${statement.substring(0, 50)}...`);
      }
    }
  } else {
    console.log('Migration completed successfully!');
  }
}

const migrationFile = process.argv[2] || '001_create_tasks_table.sql';
runMigration(migrationFile);
