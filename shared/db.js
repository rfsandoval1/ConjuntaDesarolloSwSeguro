'use strict';
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000, statement_timeout: 5000, application_name: 'secureshop' });
pool.on('error', e => console.error(JSON.stringify({code:'DB_POOL_ERROR',message:e.message})));
module.exports = pool;
