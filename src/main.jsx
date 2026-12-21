import React,{lazy,Suspense,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AccessGate} from './BilbobusAccess.jsx';
import 'maplibre-gl/dist/maplibre-gl.css';
import './bilbobus.css';
const PublishedLibrary=lazy(()=>import('./PublishedLibrary.jsx'));
const Bilbobus=lazy(()=>import('./Bilbobus.jsx'));
function BilbobusRoot({session,logout}){
 const [adminOpen,setAdminOpen]=useState(false);
 return <Suspense fallback={<main className="login-screen">Cargando aplicación…</main>}>{session.user.role==='admin'&&adminOpen?<Bilbobus key={session.user.id} session={session} logout={logout} onReader={()=>setAdminOpen(false)}/>:<PublishedLibrary key={session.user.id} session={session} logout={logout} onAdmin={session.user.role==='admin'?()=>setAdminOpen(true):null}/>}</Suspense>;
}
createRoot(document.getElementById('root')).render(<AccessGate>{(session,logout)=><BilbobusRoot session={session} logout={logout}/>}</AccessGate>);
