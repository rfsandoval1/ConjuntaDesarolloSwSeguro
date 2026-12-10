'use strict';
const { createHmac, timingSafeEqual, randomBytes } = require('node:crypto');
function secret() { const s = process.env.JWT_SECRET || ''; if (Buffer.byteLength(s) < 32) throw new Error('JWT_SECRET debe tener al menos 32 bytes'); return s; }
function signToken(claims) { const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url'); const payload = Buffer.from(JSON.stringify({ ...claims, iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+3600 })).toString('base64url'); const input = `${header}.${payload}`; return `${input}.${createHmac('sha256', secret()).update(input).digest('base64url')}`; }
function verifyToken(token) { if (typeof token !== 'string') return null; const parts = token.split('.'); if (parts.length !== 3) return null; const input = `${parts[0]}.${parts[1]}`; const expected = createHmac('sha256', secret()).update(input).digest(); let got; try { got = Buffer.from(parts[2], 'base64url'); } catch { return null; } if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null; try { const [h, p] = parts.slice(0,2).map(x => JSON.parse(Buffer.from(x,'base64url').toString())); if (h.alg !== 'HS256' || !p.sub || !p.role || p.exp <= Date.now()/1000) return null; return p; } catch { return null; } }
function bearer(req) { const h = req.headers.authorization || ''; const m = /^Bearer ([A-Za-z0-9_.-]+)$/.exec(h); return m ? verifyToken(m[1]) : null; }
function randomId() { return randomBytes(16).toString('hex'); }
module.exports = { signToken, verifyToken, bearer, randomId };
