'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const base=process.env.SECURESHOP_URL||'http://localhost:8080';
const run=process.env.SECURESHOP_INTEGRATION==='1'?test:test.skip;
async function request(path,{method='GET',token,body}={}){return fetch(base+path,{method,headers:{...(token?{authorization:`Bearer ${token}`}:{ } ),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});}
async function login(email,password){const r=await request('/auth/login',{method:'POST',body:{email,password}});assert.equal(r.status,200);return (await r.json()).token;}
run('rechaza orden sin identidad (401), entradas inválidas (400) y crea/consulta orden válida',async()=>{
 const token=await login('cliente@demo.local',process.env.DEMO_CUSTOMER_PASSWORD||'Customer-demo-2026!');
 const before=await request('/orders',{token});assert.equal(before.status,200);const beforeCount=(await before.json()).orders.length;
 const unauthorized=await request('/orders',{method:'POST',body:{items:[{productId:'20000000-0000-4000-8000-000000000001',quantity:1}]}});assert.equal(unauthorized.status,401);
 const invalid=await request('/orders',{method:'POST',token,body:{items:[{productId:'bad',quantity:0}]}});assert.equal(invalid.status,400);
 const afterRejected=await request('/orders',{token});assert.equal((await afterRejected.json()).orders.length,beforeCount);
 const created=await request('/orders',{method:'POST',token,body:{items:[{productId:'20000000-0000-4000-8000-000000000001',quantity:2}]}});assert.equal(created.status,201);assert.ok(created.headers.get('x-request-id'));const {order}=await created.json();assert.equal(order.total,99.8);assert.equal(order.items[0].unitPrice,49.9);assert.ok(order.created_at);
 const found=await request(`/orders/${order.id}`,{token});assert.equal(found.status,200);assert.equal((await found.json()).order.id,order.id);
});
run('cliente no puede crear productos ni consultar una orden de otro usuario',async()=>{
 const customer=await login('cliente@demo.local',process.env.DEMO_CUSTOMER_PASSWORD||'Customer-demo-2026!');
 const product=await request('/products',{method:'POST',token:customer,body:{name:'No permitido',description:'',price:1,stock:1}});assert.equal(product.status,403);
 const admin=await login('admin@demo.local',process.env.DEMO_ADMIN_PASSWORD||'Admin-demo-2026!');
 const created=await request('/orders',{method:'POST',token:admin,body:{items:[{productId:'20000000-0000-4000-8000-000000000001',quantity:1}]}});assert.equal(created.status,201);const {order}=await created.json();
 const hidden=await request(`/orders/${order.id}`,{token:customer});assert.equal(hidden.status,404);
 const visible=await request(`/orders/${order.id}`,{token:admin});assert.equal(visible.status,200);
});
