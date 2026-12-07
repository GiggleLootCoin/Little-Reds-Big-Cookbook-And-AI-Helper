import { useEffect, useState } from 'react';
import { supabase } from './supabase';

type Report={id:string;testimonial_id:string;visitor_id:string;reason:string;created_at:string;status:string;post_message?:string;post_author?:string};
type Story={id:string;display_name:string;category:string;message:string;created_at:string;status:string;moderation_note:string|null};
const panel:React.CSSProperties={maxWidth:1050,margin:'0 auto',padding:'30px 18px 70px',color:'#f8eeee'};
const btn:React.CSSProperties={border:0,borderRadius:999,padding:'9px 15px',fontWeight:800,cursor:'pointer',background:'#a82d38',color:'#fff'};
export default function CommunityModeration({user}:{user:any}){
 const [allowed,setAllowed]=useState(false);const [checked,setChecked]=useState(false);
 const [reports,setReports]=useState<Report[]>([]);const [stories,setStories]=useState<Story[]>([]);const [log,setLog]=useState<any[]>([]);
 const [tab,setTab]=useState('Reports');const [notice,setNotice]=useState('Checking moderator access…');const [busy,setBusy]=useState('');
 const load=async()=>{
  const [r,s,l]=await Promise.all([
   supabase.from('community_testimonial_reports').select('*').eq('status','open').order('created_at',{ascending:false}).limit(100),
   supabase.from('community_testimonials').select('id,display_name,category,message,created_at,status,moderation_note').neq('status','published').order('created_at',{ascending:false}).limit(100),
   supabase.from('community_moderation_log').select('*').order('created_at',{ascending:false}).limit(50)
  ]);
  if(r.error||s.error||l.error){setNotice('Could not load moderation data. Check your moderator access and database policies.');return;}
  const reportIds=(r.data||[]).map((x:any)=>x.testimonial_id);let reportedPosts:any[]=[];if(reportIds.length){const postResult=await supabase.from('community_testimonials').select('id,message,display_name').in('id',reportIds);reportedPosts=postResult.data||[];}const postMap=new Map(reportedPosts.map((p:any)=>[p.id,p]));setReports((r.data||[]).map((x:any)=>({...x,post_message:postMap.get(x.testimonial_id)?.message||'[Post unavailable or already removed]',post_author:postMap.get(x.testimonial_id)?.display_name||'Unknown'})));setStories(s.data||[]);setLog(l.data||[]);setNotice('');
 };
 useEffect(()=>{let live=true;(async()=>{if(!user?.id){if(live){setChecked(true);setNotice('Sign in with an authorised moderator account to continue.');}return;}
  const {data,error}=await supabase.from('community_moderators').select('user_id').eq('user_id',user.id).maybeSingle();
  if(!live)return;setAllowed(!!data&&!error);setChecked(true);setNotice(data?'':'This account does not have moderator access.');if(data)await load();
 })();return()=>{live=false};},[user?.id]);
 const action=async(story:Story,kind:'hide'|'restore'|'remove')=>{
  const note=window.prompt(kind==='remove'?'Why should this post be removed from public view?':'Optional moderation note:')||'';
  if(kind==='remove'&&!note.trim()){setNotice('Add a short reason before permanently removing a post.');return;}
  if(!window.confirm(kind==='remove'?'Remove this post from public view? It will remain recoverable in the moderation centre.':kind==='hide'?'Hide this post from the public wall?':'Restore this post to the public wall?'))return;
  setBusy(story.id);const next=kind==='restore'?'published':kind==='hide'?'hidden':'removed';
  const {error}=await supabase.from('community_testimonials').update({status:next,moderated_at:new Date().toISOString(),moderation_note:note}).eq('id',story.id);
  if(error){setNotice('Action failed: '+error.message);setBusy('');return;}
  const logged=await supabase.from('community_moderation_log').insert({moderator_id:user.id,testimonial_id:story.id,action:kind,note:note.slice(0,500)});
  if(logged.error)setNotice('Post action succeeded, but the audit entry could not be saved: '+logged.error.message);else setNotice('Moderation action saved.');
  await load();setBusy('');
 };
 const reportAction=async(r:Report,kind:'review_report'|'dismiss_report')=>{
  setBusy(r.id);const {error}=await supabase.from('community_testimonial_reports').update({status:kind==='dismiss_report'?'dismissed':'reviewed',reviewed_at:new Date().toISOString()}).eq('id',r.id);
  if(error){setNotice('Could not update report: '+error.message);setBusy('');return;}
  await supabase.from('community_moderation_log').insert({moderator_id:user.id,report_id:r.id,action:kind,note:''});await load();setBusy('');
 };
 if(!checked)return <main style={panel}><h1>Community Moderation Centre</h1>{notice}</main>;
 if(!allowed)return <main style={panel}><h1>Community Moderation Centre</h1><p>{notice}</p></main>;
 const tabStyle=(x:string)=>({ ...btn,background:tab===x?'#a82d38':'#302326',border:'1px solid #68464a'});
 return <main style={panel}>
  <small style={{letterSpacing:3,color:'#e7a6a0',fontWeight:800}}>PRIVATE ADMIN AREA</small><h1 style={{fontSize:'clamp(2rem,6vw,3.5rem)',margin:'8px 0'}}>Community Moderation Centre</h1>
  <p style={{color:'#cdbfc0',lineHeight:1.6}}>Protect the community without silencing honest opinions. Criticism alone is not a reason to hide a post.</p>
  <div style={{display:'flex',gap:9,flexWrap:'wrap',margin:'22px 0'}}>{['Reports','Hidden posts','Removed/Restorable','Moderation history'].map(x=><button key={x} style={tabStyle(x)} onClick={()=>setTab(x)}>{x}</button>)}</div>
  {notice&&<p role="status" style={{padding:12,background:'#281c20',borderRadius:10}}>{notice}</p>}
  {tab==='Reports'&&<section><h2>Open reports ({reports.length})</h2>{reports.length===0?<p>No reports waiting. Lovely stuff.</p>:reports.map(r=><article key={r.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>Reported post by {r.post_author}</b><p style={{whiteSpace:'pre-wrap'}}>{r.post_message}</p><b>Report reason</b><p>{r.reason}</p><small style={{color:'#cdbfc0'}}>Post ID: {r.testimonial_id} · {new Date(r.created_at).toLocaleString()}</small><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}><button style={btn} disabled={!!busy} onClick={()=>void reportAction(r,'review_report')}>Mark reviewed</button><button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void reportAction(r,'dismiss_report')}>Dismiss report</button></div></article>)}</section>}
  {(tab==='Hidden posts'||tab==='Removed/Restorable')&&<section><h2>{tab}</h2>{stories.filter(s=>tab==='Hidden posts'?s.status==='hidden':s.status==='removed').length===0?<p>Nothing in this queue.</p>:stories.filter(s=>tab==='Hidden posts'?s.status==='hidden':s.status==='removed').map(s=><article key={s.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><small style={{color:'#e7a6a0'}}>{s.category} · {s.status}</small><p style={{whiteSpace:'pre-wrap',lineHeight:1.6}}>{s.message}</p><b>{s.display_name}</b>{s.moderation_note&&<p>Note: {s.moderation_note}</p>}<div style={{display:'flex',gap:8,marginTop:12,flexWrap:'wrap'}}>{s.status==='hidden'&&<button style={btn} disabled={!!busy} onClick={()=>void action(s,'restore')}>Restore post</button>}<button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void action(s,'hide')}>Keep hidden</button></div></article>)}</section>}
  {tab==='Moderation history'&&<section><h2>Recent actions</h2>{log.length===0?<p>No moderation actions recorded yet.</p>:log.map(x=><article key={x.id} style={{padding:13,borderBottom:'1px solid #49363a'}}><b>{x.action.replaceAll('_',' ')}</b><p style={{margin:'5px 0',color:'#cdbfc0'}}>{x.note||'No note supplied'}</p><small>{new Date(x.created_at).toLocaleString()}</small></article>)}</section>}
  <p style={{marginTop:28,color:'#cdbfc0',fontSize:13}}>Removed posts are kept privately and can be restored. This keeps moderation decisions reversible.</p>
 </main>;
}
