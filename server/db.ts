import dotenv from 'dotenv';
dotenv.config();

import pgPromise from 'pg-promise';

const pgp = pgPromise();

export const db = pgp({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

export async function initializeDatabase() {
  try {
    // Verify pgvector extension exists
    const extension = await db.oneOrNone(
      "SELECT 1 FROM pg_extension WHERE extname = 'vector'"
    );

    if (!extension) {
      throw new Error('pgvector extension is not enabled in this database');
    }

    // Create tables
    await db.none(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        thread_id VARCHAR(255),
        role VARCHAR(50),
        content TEXT,
        embedding vector(1536),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_thread_id ON messages(thread_id);
    `);

    console.log('✓ Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}
