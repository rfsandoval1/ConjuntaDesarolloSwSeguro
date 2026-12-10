'use strict';
const { withDb } = require('./db');

async function seedProducts() {
  await withDb('products', pool => pool.query(
    `INSERT INTO products(id,name,description,price,stock) VALUES
      ('20000000-0000-4000-8000-000000000001','Audífonos seguros','Producto de demostración',49.90,20),
      ('20000000-0000-4000-8000-000000000002','Teclado compacto','Producto de demostración',79.50,15),
      ('20000000-0000-4000-8000-000000000003','Mouse ergonómico','Producto de demostración',29.99,30)
     ON CONFLICT(id) DO NOTHING`
  ));
}

if (require.main === module) seedProducts().then(() => console.log('Seed de Productos aplicado.')).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = seedProducts;
