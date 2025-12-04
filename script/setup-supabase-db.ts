import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseDbUrl = process.env.SUPABASE_DB_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

console.log('Supabase URL:', supabaseUrl);
console.log('DB URL exists:', !!supabaseDbUrl);
console.log('DB URL length:', supabaseDbUrl?.length);

if (!supabaseDbUrl) {
  console.error('Missing SUPABASE_DB_URL');
  process.exit(1);
}

async function setupWithPg() {
  const { Pool } = await import('pg');
  
  const pool = new Pool({ 
    connectionString: supabaseDbUrl,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('\n1. Connecting to Supabase PostgreSQL...');
    const client = await pool.connect();
    console.log('✅ Connected!');

    console.log('\n2. Creating tasks table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        user_id UUID
      );
    `);
    console.log('✅ Table created');

    console.log('\n3. Enabling Row Level Security...');
    await client.query(`ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;`);
    console.log('✅ RLS enabled');

    console.log('\n4. Creating access policy...');
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'tasks' AND policyname = 'Allow all access'
        ) THEN
          CREATE POLICY "Allow all access" ON tasks FOR ALL USING (true) WITH CHECK (true);
        END IF;
      END $$;
    `);
    console.log('✅ Policy created');

    console.log('\n5. Checking existing tasks...');
    const countResult = await client.query('SELECT COUNT(*) as count FROM tasks');
    const count = parseInt(countResult.rows[0].count);
    console.log(`Found ${count} existing tasks`);

    if (count === 0) {
      console.log('\n6. Inserting test tasks...');
      await client.query(`
        INSERT INTO tasks (title, completed) VALUES
          ('Тестовая задача 1', false),
          ('Тестовая задача 2', true),
          ('Купить продукты', false),
          ('Позвонить другу', false),
          ('Закончить проект', true);
      `);
      console.log('✅ Inserted 5 test tasks');
    }

    console.log('\n7. Reading all tasks...');
    const tasksResult = await client.query('SELECT * FROM tasks ORDER BY created_at DESC');
    console.log(`\nFound ${tasksResult.rows.length} tasks:`);
    tasksResult.rows.forEach((task: any) => {
      const status = task.completed ? '✓' : '○';
      console.log(`  ${status} ${task.title}`);
    });

    client.release();
    console.log('\n✅ Database setup complete!');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

setupWithPg();
