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
    try {
  await db.none("CREATE EXTENSION IF NOT EXISTS vector");
  console.log("✓ pgvector enabled");
} catch (err) {
  console.warn("⚠️ pgvector not available, continuing without embeddings");
}
    // Create tables
await db.none(`
  CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    thread_id VARCHAR(255),
    role VARCHAR(50),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);

    console.log('✓ Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}
