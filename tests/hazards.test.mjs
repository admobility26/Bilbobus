import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchHazards,activeHazard} from '../src/hazards.js';
import {hazards,validateHazard} from '../server/hazards.js';
const h={id:'test',title:'Giro estrecho',description:'Abrir el giro con precaución.',coordinates:[0,0],radius:15,bearing:90,exitBearing:null,tolerance:35,active:true};
const points=Array.from({length:41},(_,i)=>({coordinates:[(i-20)*.0001,0],segment:0}));
test('automatically matches approach direction but excludes opposite direction',()=>{assert.equal(matchHazards(points,[h]).matches.length,1);assert.equal(matchHazards([...points].reverse(),[h]).matches.length,0);assert.equal(matchHazards(points,[{...h,bearing:null}]).matches.length,1);});
test('popup only appears near matching passage and disabled points are excluded',()=>{const m=matchHazards(points,[h]);assert.equal(activeHazard(m,points,{index:20,point:points[20]}).id,'test');assert.equal(activeHazard(m,points,{index:0,point:points[0]}),null);assert.equal(matchHazards(points,[{...h,active:false}]).matches.length,0);});
test('exit direction distinguishes a turn from going straight',()=>{assert.equal(matchHazards(points,[{...h,exitBearing:0}]).matches.length,0);const turn=[...points.slice(0,21),...Array.from({length:20},(_,i)=>({coordinates:[0,(i+1)*.0001],segment:0}))];assert.equal(matchHazards(turn,[{...h,exitBearing:0}]).matches.length,1);});
test('does not assign adjacent street outside radius or bridge segment gaps',()=>{assert.equal(matchHazards(points,[{...h,coordinates:[0,.001]}]).matches.length,0);assert.equal(matchHazards([{coordinates:[-.01,0],segment:0},{coordinates:[.01,0],segment:1}],[h]).matches.length,0);});
test('private catalogue rejects readers before accessing storage',async()=>{for(const method of ['GET','POST','PATCH','DELETE']){const r=await hazards(new Request('http://localhost/api/admin/hazards',{method}),{}, {role:'reader'},'/api/admin/hazards');assert.equal(r.status,403);}});
test('validates persisted direction, coordinates and text',()=>{assert.equal(validateHazard(h).bearing,90);for(const patch of [{bearing:360},{coordinates:[NaN,0]},{radius:500},{description:'x'.repeat(351)}])assert.throws(()=>validateHazard({...h,...patch}));});
test('admin catalogue survives reload, supports edits and deletion',async()=>{
 const {DatabaseSync}=await import('node:sqlite');const db=new DatabaseSync(':memory:');const env={DB:{prepare(sql){return {run:()=>db.prepare(sql).run(),all:()=>({results:db.prepare(sql).all()}),bind(...args){return {run:()=>db.prepare(sql).run(...args)};}}}}};
 const call=(method,path,body)=>hazards(new Request('http://localhost'+path,{method,...(body?{body:JSON.stringify(body)}:{})}),env,{role:'admin'},path);
 try{const created=await (await call('POST','/api/admin/hazards',h)).json();const id=created.hazard.id;assert.ok(id);assert.equal((await (await call('GET','/api/admin/hazards')).json()).hazards.length,1);await call('PATCH','/api/admin/hazards/'+id,{...h,title:'Actualizado'});assert.equal((await (await call('GET','/api/admin/hazards')).json()).hazards[0].title,'Actualizado');await call('DELETE','/api/admin/hazards/'+id);assert.equal((await (await call('GET','/api/admin/hazards')).json()).hazards.length,0);}finally{db.close();}
});
