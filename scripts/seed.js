'use strict';
const {scryptSync,randomBytes}=require('node:crypto');const {Pool}=require('pg');
const saltHash=p=>{const salt=randomBytes(16);return `scrypt$${salt.toString('hex')}$${scryptSync(p,salt,64).toString('hex')}`;};
async function withDb(db,fn){const pool=new Pool({connectionString:`postgres://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${db}-db:5432/${db}`});try{await fn(pool);}finally{await pool.end();}}
async function main(){
 const adminPass=process.env.DEMO_ADMIN_PASSWORD,customerPass=process.env.DEMO_CUSTOMER_PASSWORD;if(!adminPass||!customerPass)throw Error('Define DEMO_ADMIN_PASSWORD y DEMO_CUSTOMER_PASSWORD');
 await withDb('users',async p=>{await p.query(`INSERT INTO users(id,email,full_name,password_hash,role) VALUES ('10000000-0000-4000-8000-000000000002','admin@demo.local','Admin de demostración',$1,'admin'),('10000000-0000-4000-8000-000000000001','cliente@demo.local','Cliente de demostración',$2,'customer') ON CONFLICT(email) DO NOTHING`,[saltHash(adminPass),saltHash(customerPass)]);});
 await withDb('products',async p=>{await p.query(`INSERT INTO products(id,name,description,price,stock) VALUES ('20000000-0000-4000-8000-000000000001','Audífonos seguros','Producto de demostración',49.90,20),('20000000-0000-4000-8000-000000000002','Teclado compacto','Producto de demostración',79.50,15),('20000000-0000-4000-8000-000000000003','Mouse ergonómico','Producto de demostración',29.99,30) ON CONFLICT(id) DO NOTHING`);});
 console.log('Seeds aplicados. Cuentas de demostración: admin@demo.local y cliente@demo.local.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
