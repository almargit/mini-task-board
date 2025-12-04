import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

console.log('=== Supabase Connection Check ===\n');
console.log('URL:', supabaseUrl);
console.log('ANON key length:', supabaseAnonKey?.length);
console.log('SERVICE key length:', supabaseServiceKey?.length);

async function checkWithAnon() {
  console.log('\n--- Testing with ANON key ---');
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  const { data, error } = await supabase.from('tasks').select('*').limit(1);
  
  if (error) {
    if (error.code === '42P01') {
      console.log('Table "tasks" does not exist yet');
      return 'no_table';
    }
    console.log('Error:', error.message, '(code:', error.code, ')');
    return 'error';
  }
  
  console.log('Success! Found data:', data);
  return 'ok';
}

async function checkWithService() {
  console.log('\n--- Testing with SERVICE key ---');
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  
  const { data, error } = await supabase.from('tasks').select('*').limit(1);
  
  if (error) {
    if (error.code === '42P01') {
      console.log('Table "tasks" does not exist yet');
      return 'no_table';
    }
    console.log('Error:', error.message, '(code:', error.code, ')');
    return 'error';
  }
  
  console.log('Success! Found data:', data);
  return 'ok';
}

async function main() {
  const anonResult = await checkWithAnon();
  const serviceResult = await checkWithService();
  
  if (anonResult === 'no_table' || serviceResult === 'no_table') {
    console.log('\n=== Table "tasks" needs to be created ===');
    console.log('\nPlease run this SQL in your Supabase SQL Editor:\n');
    console.log(`
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" ON tasks 
  FOR ALL USING (true) WITH CHECK (true);
`);
    console.log('\nAfter creating the table, run this script again.');
  }
  
  if (anonResult === 'ok' || serviceResult === 'ok') {
    console.log('\n✅ Connection successful!');
  }
}

main().catch(console.error);
