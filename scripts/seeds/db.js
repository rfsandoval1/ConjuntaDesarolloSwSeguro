'use strict';
const { Pool } = require('pg');

async function withDb(database, seed) {
  const user = process.env.POSTGRES_USER;
  const password = process.env.POSTGRES_PASSWORD;
  if (!user || !password) throw new Error('Define POSTGRES_USER y POSTGRES_PASSWORD');
  const pool = new Pool({ connectionString: `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${database}-db:5432/${database}` });
  try { await seed(pool); } finally { await pool.end(); }
}

module.exports = { withDb };
