import { Pool } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('Missing DATABASE_URL');
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function setupDatabase() {
  console.log('Setting up database...\n');

  try {
    console.log('1. Creating tasks table...');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        user_id UUID
      );
    `);
    console.log('✅ Table created');

    console.log('\n2. Enabling Row Level Security...');
    await pool.query(`ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;`);
    console.log('✅ RLS enabled');

    console.log('\n3. Creating access policy...');
    await pool.query(`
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

    console.log('\n4. Checking existing tasks...');
    const { rows: existing } = await pool.query('SELECT COUNT(*) as count FROM tasks');
    const count = parseInt(existing[0].count);
    console.log(`Found ${count} existing tasks`);

    if (count === 0) {
      console.log('\n5. Inserting test tasks...');
      await pool.query(`
        INSERT INTO tasks (title, completed) VALUES
          ('Тестовая задача 1', false),
          ('Тестовая задача 2', true),
          ('Купить продукты', false),
          ('Позвонить другу', false),
          ('Закончить проект', true);
      `);
      console.log('✅ Inserted 5 test tasks');
    }

    console.log('\n6. Reading all tasks...');
    const { rows: tasks } = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    console.log(`\nFound ${tasks.length} tasks:`);
    tasks.forEach((task: any) => {
      const status = task.completed ? '✓' : '○';
      console.log(`  ${status} ${task.title}`);
    });

    console.log('\n✅ Database setup complete!');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

setupDatabase();
