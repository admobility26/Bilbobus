import {digest} from './password.js';

const bytesToHex=bytes=>Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');

export const PASSWORD_RESET_TTL=20*60*1000;
export const passwordResetSchema='CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL, used_at INTEGER, created_at INTEGER NOT NULL)';
export const passwordEventSchema='CREATE TABLE IF NOT EXISTS password_events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, event TEXT NOT NULL, created_at INTEGER NOT NULL)';

export function newResetToken(){return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));}
export const resetTokenHash=token=>digest(String(token||''));
export const resetLink=(origin,token)=>`${origin}/?reset=${encodeURIComponent(token)}`;

export async function recordPasswordEvent(env,userId,event){
 await env.DB.prepare(passwordEventSchema).run();
 await env.DB.prepare('INSERT INTO password_events(user_id,event,created_at) VALUES(?,?,?)').bind(userId,event,Date.now()).run();
}

export async function sendPasswordResetEmail(env,to,link){
 if(!env.RESEND_API_KEY||!env.RESET_FROM_EMAIL)throw Error('El servicio de correo no está configurado.');
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.RESET_FROM_EMAIL,to:[to],subject:'Restablecer acceso de administrador · Bilbobus',text:`Se ha solicitado restablecer la contraseña de administrador de Bilbobus.\n\nAbre este enlace durante los próximos 20 minutos:\n${link}\n\nSi no lo has solicitado, ignora este mensaje.`,html:`<h1>Restablecer acceso de Bilbobus</h1><p>Se ha solicitado cambiar la contraseña de administrador.</p><p><a href="${link}">Crear una contraseña nueva</a></p><p>El enlace caduca en 20 minutos y solo puede utilizarse una vez.</p><p>Si no lo has solicitado, ignora este mensaje.</p>`})});
 if(!response.ok)throw Error(`El proveedor de correo ha respondido con ${response.status}.`);
 return response.json();
}
