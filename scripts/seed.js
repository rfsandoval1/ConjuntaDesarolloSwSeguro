'use strict';
const seedUsers = require('./seeds/users');
const seedProducts = require('./seeds/products');
const seedOrders = require('./seeds/orders');

async function main() {
  await seedUsers();
  await seedProducts();
  await seedOrders();
  console.log('Seeds de Usuarios, Productos y Órdenes aplicados.');
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
