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

async function testConnection() {
  console.log('Testing Supabase connection...');
  console.log('URL:', supabaseUrl);

  try {
    console.log('\n1. Creating tasks table...');
    
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        user_id UUID
      );
    `;

    const { error: createError } = await supabase.from('tasks').select('id').limit(1);
    
    if (createError && createError.code === '42P01') {
      console.log('Table does not exist, will be created via Supabase dashboard or SQL editor');
      console.log('\nPlease run this SQL in Supabase SQL Editor:');
      console.log(createTableSQL);
      console.log('\nThen run this script again.');
      return;
    }

    console.log('Tasks table exists!');

    console.log('\n2. Inserting test records...');
    
    const testTasks = [
      { title: 'Тестовая задача 1', completed: false },
      { title: 'Тестовая задача 2', completed: true },
      { title: 'Купить продукты', completed: false },
      { title: 'Позвонить другу', completed: false },
      { title: 'Закончить проект', completed: true },
    ];

    const { data: insertedData, error: insertError } = await supabase
      .from('tasks')
      .insert(testTasks)
      .select();

    if (insertError) {
      console.error('Insert error:', insertError.message);
    } else {
      console.log('Inserted', insertedData?.length, 'test records');
    }

    console.log('\n3. Reading all tasks...');
    
    const { data: tasks, error: selectError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (selectError) {
      console.error('Select error:', selectError.message);
    } else {
      console.log('Found', tasks?.length, 'tasks:');
      tasks?.forEach((task, i) => {
        console.log(`  ${i + 1}. [${task.completed ? 'x' : ' '}] ${task.title}`);
      });
    }

    console.log('\n✅ Supabase connection test completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testConnection();
