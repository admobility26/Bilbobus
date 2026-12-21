import PublishedLibrary from './PublishedLibrary.jsx';
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import Bilbobus from './Bilbobus.jsx';
import {AccessGate} from './BilbobusAccess.jsx';
import 'maplibre-gl/dist/maplibre-gl.css';
import './bilbobus.css';
function BilbobusRoot({session,logout}){
 const [adminOpen,setAdminOpen]=useState(false);
 if(session.user.role==='admin'&&adminOpen)return <Bilbobus key={session.user.id} session={session} logout={logout} onReader={()=>setAdminOpen(false)}/>;
 return <PublishedLibrary key={session.user.id} session={session} logout={logout} onAdmin={session.user.role==='admin'?()=>setAdminOpen(true):null}/>;
}
createRoot(document.getElementById('root')).render(<AccessGate>{(session,logout)=><BilbobusRoot session={session} logout={logout}/>}</AccessGate>);
