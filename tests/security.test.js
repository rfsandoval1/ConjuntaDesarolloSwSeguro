'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
process.env.JWT_SECRET='a-secure-demo-secret-at-least-32-bytes';
const {signToken,verifyToken}=require('../shared/security');
test('firma y verifica identidad y rol; rechaza alteraciones',()=>{const token=signToken({sub:'10000000-0000-4000-8000-000000000001',role:'customer'});assert.equal(verifyToken(token).role,'customer');const pieces=token.split('.');pieces[1]=Buffer.from(JSON.stringify({sub:'victim',role:'admin',exp:9999999999})).toString('base64url');assert.equal(verifyToken(pieces.join('.')),null);assert.equal(verifyToken('no-es-token'),null);});
