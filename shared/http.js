'use strict';
const { randomUUID } = require('node:crypto');
function send(res, status, data) { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(data)); }
async function body(req, limit=65536) { let raw=''; for await (const c of req) { raw += c; if (Buffer.byteLength(raw)>limit) throw Object.assign(new Error('Cuerpo demasiado grande'),{status:413}); } try { return raw ? JSON.parse(raw) : {}; } catch { throw Object.assign(new Error('JSON inválido'),{status:400}); } }
function app(handler, { logger=true }={}) { return async (req,res) => { const incoming=req.headers['x-request-id']; const requestId=(typeof incoming==='string'?incoming.slice(0,80):'')||randomUUID(); res.setHeader('x-request-id', requestId); try { await handler(req,res,requestId); } catch(e) { if(logger) console.error(JSON.stringify({requestId,code:e.code||'INTERNAL'})); send(res,e.status||500,{error:e.status?e.message:'Error interno',requestId}); } }; }
function auth(req, roles) { const { bearer } = require('./security'); const user = bearer(req); if (!user) throw Object.assign(new Error('Autenticación requerida'),{status:401}); if (roles && !roles.includes(user.role)) throw Object.assign(new Error('Permiso insuficiente'),{status:403}); return user; }
function listen(server, port) { server.listen(port, '0.0.0.0', () => console.log(`listening:${port}`)); }
module.exports = { send, body, app, auth, listen };
