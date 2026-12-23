const enc=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
// Cloudflare Workers impose a tight CPU budget. Keep the work factor compatible
// with that runtime; account rate limiting provides the online attack defence.
export const PASSWORD_ITERATIONS=100000;
export const digest=async value=>hex(await crypto.subtle.digest('SHA-256',enc.encode(value)));
export async function passwordHash(password,salt=hex(crypto.getRandomValues(new Uint8Array(16))),iterations=PASSWORD_ITERATIONS){
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return `pbkdf2:${iterations}:${salt}:${hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations,hash:'SHA-256'},key,256))}`;
}
export async function verifyPassword(password,stored){
 const [algorithm,rawIterations,salt]=stored?.split(':')||[],iterations=Number(rawIterations);
 if(algorithm!=='pbkdf2'||!salt||!Number.isInteger(iterations)||iterations<100000||iterations>2000000)return false;
 const candidate=await passwordHash(password,salt,iterations);let mismatch=candidate.length^stored.length;
 for(let i=0;i<candidate.length;i++)mismatch|=candidate.charCodeAt(i)^(stored.charCodeAt(i)||0);
 return mismatch===0;
}
export const passwordNeedsRehash=stored=>Number(stored?.split(':')[1])<PASSWORD_ITERATIONS;
