import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const serviceKey = process.argv[2] || process.env.SUPABASE_SERVICE_ROLE_KEY!;

console.log('URL:', supabaseUrl);
console.log('Key length:', serviceKey?.length);

if (!supabaseUrl || !serviceKey) {
  console.error('Missing URL or key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function createTableAndData() {
  console.log('\n1. Checking if table exists...');
  
  const { data: existing, error: checkError } = await supabase
    .from('tasks')
    .select('id')
    .limit(1);

  if (checkError && checkError.code === 'PGRST205') {
    console.log('Table does not exist. Please create it in Supabase SQL Editor.');
    console.log('\nSQL to run:');
    console.log(`
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" ON tasks FOR ALL USING (true) WITH CHECK (true);
`);
    return;
  }

  if (checkError) {
    console.error('Error:', checkError.message);
    return;
  }

  console.log('✅ Table exists!');

  console.log('\n2. Inserting test data...');
  
  const testTasks = [
    { title: 'Тестовая задача 1', completed: false },
    { title: 'Тестовая задача 2', completed: true },
    { title: 'Купить продукты', completed: false },
    { title: 'Позвонить другу', completed: false },
    { title: 'Закончить проект', completed: true },
  ];

  const { data, error } = await supabase.from('tasks').insert(testTasks).select();

  if (error) {
    console.error('Insert error:', error.message);
  } else {
    console.log(`✅ Inserted ${data.length} tasks`);
  }

  console.log('\n3. Reading all tasks...');
  
  const { data: tasks, error: fetchError } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (fetchError) {
    console.error('Fetch error:', fetchError.message);
  } else {
    console.log(`Found ${tasks?.length} tasks:`);
    tasks?.forEach((task) => {
      const status = task.completed ? '✓' : '○';
      console.log(`  ${status} ${task.title}`);
    });
  }

  console.log('\n✅ Setup complete!');
}

createTableAndData().catch(console.error);
