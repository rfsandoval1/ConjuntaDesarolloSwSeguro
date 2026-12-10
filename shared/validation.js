'use strict';
const { randomUUID } = require('node:crypto');
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
const email = (v) => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const name = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;
const positiveInt = (v, max = 10000) => Number.isSafeInteger(v) && v > 0 && v <= max;
const money = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0.01 && v <= 10000000 && /^\d+(\.\d{1,2})?$/.test(String(v));
function validateOrder(body) {
  const errors = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) return ['El cuerpo debe ser un objeto JSON'];
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) errors.push('items debe contener entre 1 y 50 elementos');
  else body.items.forEach((x, i) => { if (!x || !uuid(x.productId)) errors.push(`items[${i}].productId debe ser UUID`); if (!x || !positiveInt(x.quantity, 1000)) errors.push(`items[${i}].quantity debe ser entero positivo`); });
  return errors;
}
module.exports = { uuid, email, name, positiveInt, money, validateOrder, randomUUID };
