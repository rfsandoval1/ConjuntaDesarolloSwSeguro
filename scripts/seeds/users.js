'use strict';
const { scryptSync, randomBytes } = require('node:crypto');
const { withDb } = require('./db');

const saltHash = password => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${scryptSync(password, salt, 64).toString('hex')}`;
};

async function seedUsers() {
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
  const customerPassword = process.env.DEMO_CUSTOMER_PASSWORD;
  if (!adminPassword || !customerPassword) throw new Error('Define DEMO_ADMIN_PASSWORD y DEMO_CUSTOMER_PASSWORD');
  await withDb('users', pool => pool.query(
    `INSERT INTO users(id,email,full_name,password_hash,role)
     VALUES ('10000000-0000-4000-8000-000000000002','admin@demo.local','Admin de demostración',$1,'admin'),
            ('10000000-0000-4000-8000-000000000001','cliente@demo.local','Cliente de demostración',$2,'customer')
     ON CONFLICT(email) DO NOTHING`,
    [saltHash(adminPassword), saltHash(customerPassword)]
  ));
}

if (require.main === module) seedUsers().then(() => console.log('Seed de Usuarios aplicado.')).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = seedUsers;
