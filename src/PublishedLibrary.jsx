import React,{useEffect,useState} from 'react';
import {api} from './BilbobusAccess.jsx';
import data from './bilbobus-data.json';
import official from './official-routes.json';
import ConsultPdf from './ConsultPdf.jsx';
import PublishedRouteViewer from './PublishedRouteViewer.jsx';

const asset=name=>`${import.meta.env.BASE_URL}assets/${name}`;
const recentIds=()=>{try{const value=JSON.parse(localStorage.getItem('bilbobus-recent-v1')||'[]');return Array.isArray(value)?value.filter(id=>typeof id==='string').slice(0,3):[];}catch{return [];}};
const stopKey=route=>`${route.line}|${(route.stops||[]).map(stop=>stop.code).join('>')}`;
const officialRoutes=official.lines.flatMap(line=>line.patterns.map(pattern=>({
 id:`official-${line.number}-${pattern.id}`.replace(/[^a-zA-Z0-9-]/g,'-'),line:line.number,name:pattern.name,
 stops:pattern.stops.map(({code,name,coordinates})=>({code,name,coordinates})),shape:pattern.shape,
 verifiedShape:true,sourceDate:official.date,official:true,exports:[],pdfs:[]
})));
const mergeOfficialRoutes=saved=>{
 const remaining=[...saved];
 const catalog=officialRoutes.map(reference=>{
  const index=remaining.findIndex(route=>stopKey(route)===stopKey(reference));
  if(index<0)return reference;
  const [route]=remaining.splice(index,1);
  return {...reference,...route,stops:route.stops?.length?route.stops:reference.stops,shape:route.shape?.length>1?route.shape:reference.shape,official:true};
 });
 return [...catalog,...remaining].sort((a,b)=>a.line.localeCompare(b.line,'es',{numeric:true})||a.name.localeCompare(b.name,'es'));
};
export default function PublishedLibrary({session,logout,onAdmin}){
 const [routes,setRoutes]=useState([]),[selectedId,setSelectedId]=useState(''),[screen,setScreen]=useState('home'),[query,setQuery]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[pdf,setPdf]=useState(null);
 useEffect(()=>{let live=true;(async()=>{try{const saved=session.mode==='demo'?data.directions.map((route,i)=>({id:`demo-${i}`,line:'10',name:route.name,stops:route.stops,shape:route.shape,exports:[{id:`demo-${i}`}],pdfs:[],demoVideo:asset(route.demo.video)})):await (async()=>{const result=await api('routes');return Promise.all(result.routes.map(async route=>{try{const response=await api(`routes/${route.id}/files`);return {...route,exports:response.files.filter(x=>x.kind==='export'),pdfs:response.files.filter(x=>x.kind==='pdf')};}catch{return {...route,exports:[],pdfs:[],unavailable:true};}}));})();const ready=mergeOfficialRoutes(saved);if(live){setRoutes(ready);setSelectedId(ready.find(r=>r.exports.length)?.id||ready[0]?.id||'');}}catch(e){if(live)setError(e.message);}finally{if(live)setLoading(false);}})();return()=>{live=false;};},[session.mode]);
 const selected=routes.find(r=>r.id===selectedId)||routes[0];
 const open=(route=selected)=>{if(!route)return;setSelectedId(route.id);setScreen('viewer');localStorage.setItem('bilbobus-recent-v1',JSON.stringify([route.id,...recentIds().filter(id=>id!==route.id)].slice(0,3)));};
 const recent=recentIds().map(id=>routes.find(r=>r.id===id)).filter(Boolean);
 const videoUrl=route=>route.demoVideo||(route.exports[0]?`/api/routes/${route.id}/files/${route.exports[0].id}`:'');
 const lineCount=new Set(routes.map(route=>route.line)).size;
 if(screen==='viewer'&&selected)return <div className="app published-app"><ReaderHeader session={session} logout={logout} onHome={()=>setScreen('home')} onLibrary={()=>setScreen('library')} onAdmin={onAdmin}/><PublishedRouteViewer route={selected} video={videoUrl(selected)} onBack={()=>setScreen('library')}/></div>;
 return <div className="app published-app"><ReaderHeader session={session} logout={logout} onHome={()=>setScreen('home')} onLibrary={()=>setScreen('library')} onAdmin={onAdmin}/>{screen==='home'?<main className="route-home"><div className="route-home-heading"><small>BILBOBUS · AULA DE RUTAS</small><h1>Biblioteca de líneas Bilbobus</h1><p>Consulta cada recorrido con vídeo, mapa y paradas en un mismo espacio.</p><span>{lineCount} líneas · {routes.length} recorridos oficiales</span></div>{loading?<p>Cargando recorridos…</p>:routes.length?<><label className="route-picker">Línea y recorrido<select value={selected?.id||''} onChange={e=>setSelectedId(e.target.value)}>{routes.map(r=><option key={r.id} value={r.id}>{r.line} · {r.name}</option>)}</select></label><article className="featured-route"><div className="featured-video">{selected&&videoUrl(selected)?<video src={videoUrl(selected)} muted preload="metadata"/>:<div className="featured-video-pending"><strong>Vídeo pendiente</strong><small>El mapa y las paradas ya están disponibles.</small></div>}<span>RECORRIDO REAL</span><div>Mapa + paradas sincronizadas</div></div><div className="featured-copy"><span className="featured-line">{selected?.line}</span><div><h2>{selected?.name}</h2><p>{selected?.stops.length} paradas · {selected?.exports.length?'Vídeo disponible':'Vídeo pendiente'}</p></div><button onClick={()=>open()}>{selected?.exports.length?'▶ Abrir recorrido':'Ver mapa y paradas'}</button></div></article>{recent.length>0&&<section className="recent-routes"><strong>◷ Recorridos recientes</strong>{recent.map(r=><button key={r.id} onClick={()=>open(r)}>{r.line} · {r.name}</button>)}</section>}</>:<p>Todavía no hay recorridos publicados.</p>}</main>:<main className="published-library"><div className="library-page-heading"><div><small>BILBOBUS · BIBLIOTECA</small><h1>Biblioteca de líneas</h1><p>{lineCount} líneas · {routes.length} recorridos. Busca por línea, destino o parada.</p></div><input aria-label="Buscar línea, destino o parada" placeholder="Buscar por línea, destino o parada…" value={query} onChange={e=>setQuery(e.target.value)}/></div>{loading&&<p>Cargando biblioteca…</p>}{error&&<p role="alert">{error}</p>}<div className="published-route-grid">{routes.filter(r=>`${r.line} ${r.name} ${r.stops.map(s=>s.name).join(' ')}`.toLowerCase().includes(query.toLowerCase())).map(r=><article key={r.id}><span className="library-line-number">{r.line}</span><div><h2>{r.name}</h2><p>{r.stops.length} paradas · {r.exports.length?'Vídeo disponible':'Vídeo pendiente'}</p><div><button onClick={()=>open(r)}>{r.exports.length?'▶ Abrir recorrido':'Ver mapa y paradas'}</button>{r.pdfs[0]&&<button onClick={()=>setPdf(r)}>Consultar PDF</button>}</div></div></article>)}</div></main>}{pdf&&<div className="modal-backdrop"><section className="catalog"><div className="catalog-heading"><h2>{pdf.name} · PDF</h2><button onClick={()=>setPdf(null)}>Cerrar</button></div><ConsultPdf url={`/api/routes/${pdf.id}/files/${pdf.pdfs[0].id}`}/></section></div>}</div>;
}

function ReaderHeader({session,logout,onHome,onLibrary,onAdmin}){return <><header className="reader-header"><button className="reader-brand" onClick={onHome}><img src={asset('bilbobus.jpg')} alt="Bilbobus"/><span><strong>Aula de rutas</strong><small>Formación · Conocimiento del recorrido</small></span></button><nav><button onClick={onHome}>Inicio</button><button onClick={onLibrary}>Biblioteca de líneas</button>{onAdmin&&<button onClick={onAdmin}>Administrar</button>}</nav></header><div className="reader-account"><span>{session.user.username} · {session.user.role==='admin'?'Administrador':'Usuario'}</span><button onClick={logout}>Cerrar sesión</button></div></>}
