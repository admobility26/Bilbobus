import test from 'node:test';
import assert from 'node:assert/strict';
import {PASSWORD_ITERATIONS,passwordHash,passwordNeedsRehash,verifyPassword} from '../server/password.js';
import {hardenResponse} from '../server/worker.js';

test('new passwords use the current work factor and legacy hashes remain valid',async()=>{
 const legacy=await passwordHash('correct horse battery staple','00112233445566778899aabbccddeeff',100000);
 assert.equal(await verifyPassword('correct horse battery staple',legacy),true);
 assert.equal(passwordNeedsRehash(legacy),true);
 const current=await passwordHash('correct horse battery staple');
 assert.equal(Number(current.split(':')[1]),PASSWORD_ITERATIONS);
 assert.equal(passwordNeedsRehash(current),false);
 assert.equal(await verifyPassword('wrong password',current),false);
});

test('responses receive browser security headers',async()=>{
 const response=hardenResponse(new Response('<!doctype html>',{headers:{'Content-Type':'text/html'}}),new URL('https://bilbobus.example/'));
 assert.equal(response.headers.get('X-Frame-Options'),'DENY');
 assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');
 assert.equal(response.headers.get('Referrer-Policy'),'no-referrer');
 assert.match(response.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
 assert.equal(response.headers.get('Strict-Transport-Security'),'max-age=31536000');
});
