import React,{useEffect,useMemo,useState} from 'react';
import {api} from './BilbobusAccess.jsx';
import data from './bilbobus-data.json';
import official from './official-routes.json';
import ConsultPdf from './ConsultPdf.jsx';
import PublishedRouteViewer from './PublishedRouteViewer.jsx';

const asset=name=>`${import.meta.env.BASE_URL}assets/${name}`;
const stopKey=route=>`${route.line}|${(route.stops||[]).map(stop=>stop.code).join('>')}`;
const officialRoutes=official.lines.flatMap(line=>line.patterns.map(pattern=>({
 id:`official-${line.number}-${pattern.id}`.replace(/[^a-zA-Z0-9-]/g,'-'),
 line:line.number,
 name:pattern.name,
 stops:pattern.stops.map(({code,name,coordinates})=>({code,name,coordinates})),
 shape:pattern.shape,
 verifiedShape:true,
 sourceDate:official.date,
 official:true,
 exports:[],
 pdfs:[]
})));

function mergeOfficialRoutes(saved){
 const remaining=[...saved];
 const catalog=officialRoutes.map(reference=>{
  const index=remaining.findIndex(route=>stopKey(route)===stopKey(reference));
  if(index<0)return reference;
  const [route]=remaining.splice(index,1);
  return {...reference,...route,stops:route.stops?.length?route.stops:reference.stops,shape:route.shape?.length>1?route.shape:reference.shape};
 });
 return [...catalog,...remaining].sort((a,b)=>a.line.localeCompare(b.line,'es',{numeric:true})||a.name.localeCompare(b.name,'es'));
}

async function loadSavedRoutes(mode){
 if(mode==='demo')return data.directions.map((route,index)=>({
  id:`demo-${index}`,line:'10',name:route.name,stops:route.stops,shape:route.shape,
  exports:[{id:`demo-${index}`}],pdfs:[],demoVideo:asset(route.demo.video)
 }));
 const {routes}=await api('routes');
 return Promise.all(routes.map(async route=>{
  try{
   const {files}=await api(`routes/${route.id}/files`);
   return {...route,exports:files.filter(file=>file.kind==='export'),pdfs:files.filter(file=>file.kind==='pdf')};
  }catch{return {...route,exports:[],pdfs:[],unavailable:true};}
 }));
}

const videoUrl=route=>route.demoVideo||(route.exports[0]?`/api/routes/${route.id}/files/${route.exports[0].id}`:'');

export default function PublishedLibrary({session,logout,onAdmin}){
 const [routes,setRoutes]=useState([]);
 const [selected,setSelected]=useState(null);
 const [query,setQuery]=useState('');
 const [error,setError]=useState('');
 const [loading,setLoading]=useState(true);
 const [pdf,setPdf]=useState(null);

 useEffect(()=>{
  let live=true;
  loadSavedRoutes(session.mode).then(saved=>{if(live)setRoutes(mergeOfficialRoutes(saved));}).catch(reason=>{if(live)setError(reason.message);}).finally(()=>{if(live)setLoading(false);});
  return()=>{live=false;};
 },[session.mode]);

 const lineCount=useMemo(()=>new Set(routes.map(route=>route.line)).size,[routes]);
 const filtered=useMemo(()=>{
  const term=query.trim().toLocaleLowerCase('es');
  if(!term)return routes;
  return routes.filter(route=>`${route.line} ${route.name} ${route.stops.map(stop=>stop.name).join(' ')}`.toLocaleLowerCase('es').includes(term));
 },[routes,query]);

 if(selected)return <div className="app published-app"><ReaderHeader session={session} logout={logout} onLibrary={()=>setSelected(null)} onAdmin={onAdmin}/><PublishedRouteViewer route={selected} video={videoUrl(selected)} onBack={()=>setSelected(null)}/></div>;

 return <div className="app published-app">
  <ReaderHeader session={session} logout={logout} onLibrary={()=>{}} onAdmin={onAdmin}/>
  <main className="published-library">
   <div className="library-page-heading">
    <div><small>BILBOBUS · AULA DE RUTAS</small><h1>Biblioteca de líneas</h1><p>{lineCount} líneas · {routes.length} recorridos oficiales</p></div>
    <input aria-label="Buscar línea, destino o parada" placeholder="Buscar por línea, destino o parada…" value={query} onChange={event=>setQuery(event.target.value)}/>
   </div>
   {loading&&<p>Cargando biblioteca…</p>}
   {error&&<p role="alert">{error}</p>}
   {!loading&&!error&&<div className="published-route-grid">{filtered.map(route=><RouteCard key={route.id} route={route} onOpen={()=>setSelected(route)} onPdf={route.pdfs[0]?()=>setPdf(route):null}/>)}</div>}
   {!loading&&!error&&!filtered.length&&<p>No hay recorridos para esa búsqueda.</p>}
  </main>
  {pdf&&<div className="modal-backdrop"><section className="catalog"><div className="catalog-heading"><h2>{pdf.name} · PDF</h2><button onClick={()=>setPdf(null)}>Cerrar</button></div><ConsultPdf url={`/api/routes/${pdf.id}/files/${pdf.pdfs[0].id}`}/></section></div>}
 </div>;
}

function RouteCard({route,onOpen,onPdf}){
 const hasVideo=route.exports.length>0;
 return <article><span className="library-line-number">{route.line}</span><div><h2>{route.name}</h2><p>{route.stops.length} paradas · {hasVideo?'Vídeo disponible':'Vídeo pendiente'}</p><div><button onClick={onOpen}>{hasVideo?'▶ Abrir recorrido':'Ver mapa y paradas'}</button>{onPdf&&<button onClick={onPdf}>Consultar PDF</button>}</div></div></article>;
}

function ReaderHeader({session,logout,onLibrary,onAdmin}){
 return <><header className="reader-header"><button className="reader-brand" onClick={onLibrary}><img src={asset('bilbobus.jpg')} alt="Bilbobus"/><span><strong>Aula de rutas</strong><small>Formación · Conocimiento del recorrido</small></span></button><nav><button onClick={onLibrary}>Biblioteca</button>{onAdmin&&<button onClick={onAdmin}>Administrar</button>}</nav></header><div className="reader-account"><span>{session.user.username} · {session.user.role==='admin'?'Administrador':'Usuario'}</span><button onClick={logout}>Cerrar sesión</button></div></>;
}
