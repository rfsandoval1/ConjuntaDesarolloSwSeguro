'use strict';
const { withDb } = require('./db');

async function seedOrders() {
  await withDb('orders', async pool => {
    await pool.query(
      `INSERT INTO orders(id,user_id,status,subtotal,total,created_at)
       VALUES ('30000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','created',99.80,99.80,'2026-01-01T00:00:00Z')
       ON CONFLICT(id) DO NOTHING`
    );
    await pool.query(
      `INSERT INTO order_items(id,order_id,product_id,product_name,unit_price,quantity,line_total)
       VALUES ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Audífonos seguros',49.90,2,99.80)
       ON CONFLICT(id) DO NOTHING`
    );
  });
}

if (require.main === module) seedOrders().then(() => console.log('Seed de Órdenes aplicado.')).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = seedOrders;
