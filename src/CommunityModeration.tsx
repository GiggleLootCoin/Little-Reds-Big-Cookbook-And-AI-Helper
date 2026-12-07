import { useEffect, useState } from 'react';
import { supabase } from './supabase';
type Report={id:string;testimonial_id:string;reason:string;created_at:string;post_message?:string;post_author?:string};
type Story={id:string;display_name:string;category:string;message:string;created_at:string;status:string;moderation_note:string|null};
type Member={user_id:string;handle:string;display_name:string;is_blocked:boolean;restriction_reason:string};
type PendingImage={user_id:string;handle:string;display_name:string;image_kind:'banner'|'avatar';image_path:string;previewUrl?:string};
type DeveloperMessage={id:string;sender_name:string;reply_email:string;topic:string;message:string;created_at:string;status:string};
type PublicComment={id:string;testimonial_id:string;display_name:string;message:string;created_at:string;status:string};
const panel:React.CSSProperties={maxWidth:1050,margin:'0 auto',padding:'30px 18px 70px',color:'#f8eeee'};
const btn:React.CSSProperties={border:0,borderRadius:999,padding:'9px 15px',fontWeight:800,cursor:'pointer',background:'#a82d38',color:'#fff'};
export default function CommunityModeration({user}:{user:any}){
 const [allowed,setAllowed]=useState(false),[checked,setChecked]=useState(false);
 const [reports,setReports]=useState<Report[]>([]),[stories,setStories]=useState<Story[]>([]),[log,setLog]=useState<any[]>([]);
 const [members,setMembers]=useState<Member[]>([]),[images,setImages]=useState<PendingImage[]>([]),[inbox,setInbox]=useState<DeveloperMessage[]>([]),[comments,setComments]=useState<PublicComment[]>([]);
 const [tab,setTab]=useState('Reports'),[notice,setNotice]=useState('Checking moderator access…'),[busy,setBusy]=useState('');
 const load=async()=>{
  const [r,s,l,m,p,d,c]=await Promise.all([
   supabase.from('community_testimonial_reports').select('*').eq('status','open').order('created_at',{ascending:false}).limit(100),
   supabase.from('community_testimonials').select('id,display_name,category,message,created_at,status,moderation_note').neq('status','published').order('created_at',{ascending:false}).limit(100),
   supabase.from('community_moderation_log').select('*').order('created_at',{ascending:false}).limit(100),
   supabase.rpc('moderator_list_members'),supabase.rpc('moderator_list_pending_images'),supabase.from('developer_messages').select('*').eq('status','open').order('created_at',{ascending:false}).limit(100),
   supabase.from('community_testimonial_comments').select('*').order('created_at',{ascending:false}).limit(300)
  ]);
  if(r.error||s.error||l.error||m.error||p.error||d.error||c.error){setNotice('Moderation data could not load. Check database permissions and refresh.');return;}
  const ids=(r.data||[]).map((x:any)=>x.testimonial_id);let posts:any[]=[];
  if(ids.length){const result=await supabase.from('community_testimonials').select('id,message,display_name').in('id',ids);posts=result.data||[];}
  const map=new Map(posts.map((x:any)=>[x.id,x]));
  setReports((r.data||[]).map((x:any)=>({...x,post_message:map.get(x.testimonial_id)?.message||'[Post unavailable]',post_author:map.get(x.testimonial_id)?.display_name||'Unknown'})));
  setStories(s.data||[]);setLog(l.data||[]);setMembers(m.data||[]);setInbox(d.data||[]);setComments(c.data||[]);
  const pending=(p.data||[]) as PendingImage[];
  setImages(await Promise.all(pending.map(async x=>{const {data}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(x.image_path,600);return {...x,previewUrl:data?.signedUrl||''};})));
  setNotice('');
 };
 useEffect(()=>{let live=true;(async()=>{
  if(!user?.id){if(live){setChecked(true);setNotice('Sign in with the authorised moderator account.');}return;}
  const {data,error}=await supabase.from('community_moderators').select('user_id').eq('user_id',user.id).maybeSingle();
  if(!live)return;setAllowed(!!data&&!error);setChecked(true);setNotice(data?'':'This account does not have moderator access.');if(data)await load();
 })();return()=>{live=false;};},[user?.id]);
 const postAction=async(s:Story,kind:'hide'|'restore'|'remove')=>{
  const note=window.prompt(kind==='remove'?'Reason for removing this post:':'Optional moderation note:')||'';
  if(kind==='remove'&&!note.trim()){setNotice('A reason is required.');return;}
  const question=kind==='restore'?'Restore this post to the public wall?':kind==='hide'?'Hide this post?':'Remove this post from public view? It remains recoverable.';
  if(!window.confirm(question))return;setBusy(s.id);
  const {error}=await supabase.from('community_testimonials').update({status:kind==='restore'?'published':kind==='hide'?'hidden':'removed',moderated_at:new Date().toISOString(),moderation_note:note}).eq('id',s.id);
  if(error)setNotice('Post action failed: '+error.message);else{
   const logged=await supabase.from('community_moderation_log').insert({moderator_id:user.id,testimonial_id:s.id,action:kind,note:note.slice(0,500)});
   setNotice(logged.error?'Post changed, but audit logging failed.':'Moderation action saved.');
  }await load();setBusy('');
 };
 const reportAction=async(r:Report,kind:'review_report'|'dismiss_report')=>{
  setBusy(r.id);const {error}=await supabase.from('community_testimonial_reports').update({status:kind==='dismiss_report'?'dismissed':'reviewed',reviewed_at:new Date().toISOString()}).eq('id',r.id);
  if(error)setNotice('Could not update report: '+error.message);else{await supabase.from('community_moderation_log').insert({moderator_id:user.id,report_id:r.id,action:kind,note:''});setNotice('Report updated.');}
  await load();setBusy('');
 };
 const reviewImage=async(x:PendingImage,status:'approved'|'rejected')=>{
  const note=status==='rejected'?(window.prompt('Why is this image being rejected?')||'Please upload an appropriate image that follows the community guidelines.'):(window.prompt('Optional review note:')||'');
  if(status==='rejected'&&!note.trim())return;if(!window.confirm(status==='approved'?'Approve this image for public display?':'Reject this image?'))return;
  setBusy(x.user_id+x.image_kind);const {error}=await supabase.rpc('moderator_review_creator_image',{p_user_id:x.user_id,p_image_kind:x.image_kind,p_status:status,p_note:note});
  setNotice(error?'Image review failed: '+error.message:'Image review saved.');await load();setBusy('');
 };
 const setBlock=async(x:Member,blocked:boolean)=>{
  const reason=blocked?(window.prompt('Reason for temporarily restricting this account:')||''):(window.prompt('Optional note for lifting the restriction:')||'');
  if(blocked&&!reason.trim()){setNotice('A reason is required.');return;}
  if(!window.confirm(blocked?'Temporarily restrict this member until the issue is corrected?':'Lift this member restriction?'))return;
  setBusy(x.user_id);const {error}=await supabase.rpc('moderator_set_member_block',{p_user_id:x.user_id,p_blocked:blocked,p_reason:reason});
  setNotice(error?'Account action failed: '+error.message:(blocked?'Account restricted.':'Restriction lifted.'));await load();setBusy('');
 };
 if(!checked)return <main style={panel}><h1>Community Moderation Centre</h1>{notice}</main>;
 if(!allowed)return <main style={panel}><h1>Community Moderation Centre</h1><p>{notice}</p></main>;
 const tabs=['Reports','Public comments','Developer inbox','Image reviews','Member accounts','Hidden posts','Removed/Restorable','Moderation history'];
 const queued=(status:string)=>stories.filter(x=>x.status===status);
 const tabStyle=(x:string)=>({...btn,background:tab===x?'#a82d38':'#302326',border:'1px solid #68464a'});
 return <main style={panel}>
  <small style={{letterSpacing:3,color:'#e7a6a0',fontWeight:800}}>PRIVATE ADMIN AREA · LITTLE RED ONLY</small>
  <h1 style={{fontSize:'clamp(2rem,6vw,3.5rem)',margin:'8px 0'}}>Community Moderation Centre</h1>
  <p style={{color:'#cdbfc0',lineHeight:1.6}}>You are the sole moderator. Review reports and profile images, restrict accounts where necessary, and restore posts. Honest criticism alone is never a reason to hide a post.</p>
  <div style={{display:'flex',gap:9,flexWrap:'wrap',margin:'22px 0'}}>{tabs.map(x=><button key={x} style={tabStyle(x)} onClick={()=>setTab(x)}>{x}</button>)}</div>
  {notice&&<p role="status" style={{padding:12,background:'#281c20',borderRadius:10}}>{notice}</p>}
  {tab==='Reports'&&<section><h2>Open reports ({reports.length})</h2>{reports.length===0?<p>No reports waiting.</p>:reports.map(r=><article key={r.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>Reported post by {r.post_author}</b><p style={{whiteSpace:'pre-wrap'}}>{r.post_message}</p><b>Reason</b><p>{r.reason}</p><small>{new Date(r.created_at).toLocaleString()}</small><div style={{display:'flex',gap:8,marginTop:12}}><button style={btn} disabled={!!busy} onClick={()=>void reportAction(r,'review_report')}>Mark reviewed</button><button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void reportAction(r,'dismiss_report')}>Dismiss</button></div></article>)}</section>}
  {tab==='Public comments'&&<section><h2>Public community comments ({comments.length})</h2><p>These comments are visible to the community. Hide or remove anything that breaks the guidelines; no member-to-member private messaging is provided.</p>{comments.length===0?<p>No comments have been posted yet.</p>:comments.map(x=><article key={x.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>{x.display_name}</b><small style={{display:'block',color:'#cdbfc0'}}>{new Date(x.created_at).toLocaleString()} · {x.status}</small><p style={{whiteSpace:'pre-wrap'}}>{x.message}</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{x.status==='published'?<button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={async()=>{setBusy(x.id);const {error}=await supabase.from('community_testimonial_comments').update({status:'hidden'}).eq('id',x.id);setNotice(error?'Could not hide comment: '+error.message:'Comment hidden from the public wall.');await load();setBusy('');}}>Hide comment</button>:<button style={btn} disabled={!!busy} onClick={async()=>{setBusy(x.id);const {error}=await supabase.from('community_testimonial_comments').update({status:'published'}).eq('id',x.id);setNotice(error?'Could not restore comment: '+error.message:'Comment restored to the public wall.');await load();setBusy('');}}>Restore comment</button>}<button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={async()=>{if(!window.confirm('Permanently delete this comment?'))return;setBusy(x.id);const {error}=await supabase.from('community_testimonial_comments').delete().eq('id',x.id);setNotice(error?'Could not delete comment: '+error.message:'Comment permanently deleted.');await load();setBusy('');}}>Delete comment</button></div></article>)}</section>}
  {tab==='Developer inbox'&&<section><h2>Private Report an Issue submissions ({inbox.length})</h2>{inbox.length===0?<p>Your inbox is clear.</p>:inbox.map(x=><article key={x.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>{x.topic}</b><p style={{whiteSpace:'pre-wrap',lineHeight:1.6}}>{x.message}</p><small>{x.sender_name} · {x.reply_email||'No reply email supplied'} · {new Date(x.created_at).toLocaleString()}</small><div style={{marginTop:12}}><button style={btn} disabled={!!busy} onClick={async()=>{setBusy(x.id);const {error}=await supabase.from('developer_messages').update({status:'handled',handled_at:new Date().toISOString()}).eq('id',x.id);setNotice(error?'Could not update message: '+error.message:'Message marked handled.');await load();setBusy('');}}>Mark handled</button></div></article>)}</section>}
  {tab==='Image reviews'&&<section><h2>Pending profile images ({images.length})</h2><p>Images stay private until you approve them. You may approve any appropriate image; reject inappropriate or offensive content.</p>{images.length===0?<p>No images awaiting review.</p>:images.map(x=><article key={x.user_id+x.image_kind} style={{padding:16,marginBottom:14,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>{x.display_name} · @{x.handle}</b><p>{x.image_kind==='avatar'?'Profile picture':'Kitchen banner'}</p>{x.previewUrl?<img src={x.previewUrl} alt={'Pending '+x.image_kind+' from '+x.handle} style={{display:'block',maxWidth:'100%',maxHeight:280,objectFit:'contain',borderRadius:12,margin:'10px 0'}}/>:<p>Preview unavailable; refresh and retry.</p>}<div style={{display:'flex',gap:8}}><button style={btn} disabled={!!busy||!x.previewUrl} onClick={()=>void reviewImage(x,'approved')}>Approve</button><button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void reviewImage(x,'rejected')}>Reject</button></div></article>)}</section>}
  {tab==='Member accounts'&&<section><h2>Member accounts ({members.length})</h2><p>Restrictions stop normal profile changes and community interactions. A restricted member can still upload a corrected profile image for review and use Report an Issue to contact you privately.</p>{members.length===0?<p>No member profiles found.</p>:members.map(x=><article key={x.user_id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><b>{x.display_name} · @{x.handle}</b>{x.is_blocked&&<p style={{color:'#ffb6ae'}}>RESTRICTED · {x.restriction_reason}</p>}{x.user_id!==user.id&&(x.is_blocked?<button style={btn} disabled={!!busy} onClick={()=>void setBlock(x,false)}>Lift restriction</button>:<button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void setBlock(x,true)}>Temporarily restrict account</button>)}</article>)}</section>}
  {tab==='Hidden posts'&&<section><h2>Hidden posts ({queued('hidden').length})</h2>{queued('hidden').length===0?<p>Nothing in this queue.</p>:queued('hidden').map(s=><article key={s.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><small>{s.category} · hidden</small><p style={{whiteSpace:'pre-wrap'}}>{s.message}</p><b>{s.display_name}</b>{s.moderation_note&&<p>Note: {s.moderation_note}</p>}<button style={btn} disabled={!!busy} onClick={()=>void postAction(s,'restore')}>Restore post</button> <button style={{...btn,background:'#514044'}} disabled={!!busy} onClick={()=>void postAction(s,'remove')}>Remove from public view</button></article>)}</section>}
  {tab==='Removed/Restorable'&&<section><h2>Removed posts ({queued('removed').length})</h2>{queued('removed').length===0?<p>Nothing in this queue.</p>:queued('removed').map(s=><article key={s.id} style={{padding:16,marginBottom:12,border:'1px solid #56383c',borderRadius:15,background:'#191315'}}><small>{s.category} · removed</small><p style={{whiteSpace:'pre-wrap'}}>{s.message}</p><b>{s.display_name}</b>{s.moderation_note&&<p>Note: {s.moderation_note}</p>}<button style={btn} disabled={!!busy} onClick={()=>void postAction(s,'restore')}>Restore to public wall</button></article>)}</section>}
  {tab==='Moderation history'&&<section><h2>Recent actions</h2>{log.length===0?<p>No moderation actions recorded yet.</p>:log.map(x=><article key={x.id} style={{padding:13,borderBottom:'1px solid #49363a'}}><b>{String(x.action).replaceAll('_',' ')}</b>{x.target_user_id&&<p>Member: {x.target_user_id}</p>}<p>{x.note||'No note supplied'}</p><small>{new Date(x.created_at).toLocaleString()}</small></article>)}</section>}
  <p style={{marginTop:28,color:'#cdbfc0',fontSize:13}}>Removed posts remain recoverable. Account restrictions and image decisions are recorded in moderation history.</p>
 </main>;
}
