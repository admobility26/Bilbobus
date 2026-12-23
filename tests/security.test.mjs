import test from 'node:test';
import assert from 'node:assert/strict';
import {PASSWORD_ITERATIONS,passwordHash,passwordNeedsRehash,verifyPassword} from '../server/password.js';
import {hardenResponse} from '../server/worker.js';
import {PASSWORD_RESET_TTL,newResetToken,resetLink,resetTokenHash,sendPasswordResetEmail} from '../server/passwordReset.js';

test('new passwords use the Worker-safe work factor and existing hashes remain valid',async()=>{
 const legacy=await passwordHash('correct horse battery staple','00112233445566778899aabbccddeeff',100000);
 assert.equal(await verifyPassword('correct horse battery staple',legacy),true);
 assert.equal(passwordNeedsRehash(legacy),false);
 const stronger=await passwordHash('correct horse battery staple','ffeeddccbbaa99887766554433221100',600000);
 assert.equal(await verifyPassword('correct horse battery staple',stronger),true);
 assert.equal(passwordNeedsRehash(stronger),false);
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

test('password reset tokens are random, hashed and expire quickly',async()=>{
 const first=newResetToken(),second=newResetToken();
 assert.match(first,/^[a-f0-9]{64}$/);assert.notEqual(first,second);
 const hash=await resetTokenHash(first);assert.notEqual(hash,first);assert.equal(hash,await resetTokenHash(first));
 assert.equal(PASSWORD_RESET_TTL,20*60*1000);
 assert.equal(resetLink('https://bilbobus.example',first),`https://bilbobus.example/?reset=${first}`);
});

test('password work factor stays within the Worker CPU budget',()=>{
 assert.equal(PASSWORD_ITERATIONS,100000);
});

test('recovery email uses provider secrets without exposing the API key',async()=>{
 const previous=globalThis.fetch;let request;
 globalThis.fetch=async(url,options)=>{request={url,options};return new Response(JSON.stringify({id:'mail-1'}),{status:200,headers:{'Content-Type':'application/json'}});};
 try{await sendPasswordResetEmail({RESEND_API_KEY:'secret-key',RESET_FROM_EMAIL:'Bilbobus <acceso@example.com>'},'owner@example.com','https://bilbobus.example/?reset=token');}finally{globalThis.fetch=previous;}
 assert.equal(request.url,'https://api.resend.com/emails');
 assert.equal(request.options.headers.Authorization,'Bearer secret-key');
 const payload=JSON.parse(request.options.body);assert.deepEqual(payload.to,['owner@example.com']);assert.match(payload.text,/20 minutos/);assert.doesNotMatch(request.options.body,/secret-key/);
});
