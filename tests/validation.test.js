'use strict';
const test=require('node:test'),assert=require('node:assert/strict');const v=require('../shared/validation');
const product='20000000-0000-4000-8000-000000000001';
test('valida formatos y límites del payload de orden',()=>{assert.deepEqual(v.validateOrder({items:[{productId:product,quantity:2}]}),[]);assert.equal(v.validateOrder({items:[]}).length,1);assert.equal(v.validateOrder({items:[{productId:'x',quantity:0}]}).length,2);assert.equal(v.validateOrder(null).length,1);});
test('valida email, nombre, UUID, dinero y cantidad positiva',()=>{assert.equal(v.email('a@b.co'),true);assert.equal(v.email('no-es-correo'),false);assert.equal(v.name('Producto'),true);assert.equal(v.name('   '),false);assert.equal(v.uuid(product),true);assert.equal(v.money(12.34),true);assert.equal(v.money(12.345),false);assert.equal(v.positiveInt(2,50),true);assert.equal(v.positiveInt(-1),false);});
