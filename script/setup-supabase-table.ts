import { createClient } from '@supabase/supabase-js';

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

async function setupTable() {
  console.log('Setting up Supabase tasks table...');
  console.log('URL:', supabaseUrl);

  try {
    const { data: existing, error: checkError } = await supabase
      .from('tasks')
      .select('id')
      .limit(1);

    if (checkError && checkError.code === '42P01') {
      console.log('\n❌ Table "tasks" does not exist.');
      console.log('\nPlease create it in Supabase SQL Editor with this SQL:\n');
      console.log(`
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID
);

-- Enable Row Level Security (optional for now)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Allow all access for testing
CREATE POLICY "Allow all access" ON tasks FOR ALL USING (true) WITH CHECK (true);
`);
      console.log('\nAfter creating the table, run: npx tsx script/test-supabase.ts');
      return;
    }

    if (checkError) {
      console.error('Error checking table:', checkError.message);
      return;
    }

    console.log('✅ Table "tasks" exists!');

    const { count } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true });

    console.log(`Current task count: ${count}`);

    if (count === 0) {
      console.log('\nInserting test tasks...');
      
      const testTasks = [
        { title: 'Тестовая задача 1', completed: false },
        { title: 'Тестовая задача 2', completed: true },
        { title: 'Купить продукты', completed: false },
        { title: 'Позвонить другу', completed: false },
        { title: 'Закончить проект', completed: true },
      ];

      const { data, error } = await supabase
        .from('tasks')
        .insert(testTasks)
        .select();

      if (error) {
        console.error('Insert error:', error.message);
      } else {
        console.log(`✅ Inserted ${data.length} test tasks`);
      }
    }

    console.log('\nFetching all tasks...');
    const { data: tasks, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Fetch error:', fetchError.message);
    } else {
      console.log(`\nFound ${tasks?.length} tasks:`);
      tasks?.forEach((task, i) => {
        const status = task.completed ? '✓' : '○';
        console.log(`  ${status} ${task.title}`);
      });
    }

    console.log('\n✅ Setup complete!');

  } catch (error) {
    console.error('Setup failed:', error);
    process.exit(1);
  }
}

setupTable();
