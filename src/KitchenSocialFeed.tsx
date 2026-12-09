import {useEffect,useState} from 'react';
import {supabase} from './supabase';
type Post={id:string;visitor_id:string;author_name:string;body:string;media_path:string|null;media_type:string|null;created_at:string;hearts:number;comments:CommentRow[]};
type CommentRow={id:string;post_id:string;visitor_id:string;owner_user_id:string|null;author_name:string;body:string;created_at:string;updated_at:string};
function visitor(){try{let v=localStorage.getItem('lr-kitchen-social-id');if(!v){v='kitchen-'+crypto.randomUUID();localStorage.setItem('lr-kitchen-social-id',v);}return v;}catch{return 'kitchen-'+Date.now()+Math.random().toString(36).slice(2);}}
const field:React.CSSProperties={width:'100%',boxSizing:'border-box',padding:12,borderRadius:10,border:'1px solid #49302e',background:'#151113',color:'#fff',font:'inherit',marginTop:7};
const btn:React.CSSProperties={border:0,borderRadius:999,padding:'11px 18px',background:'#c92e35',color:'#fff',fontWeight:800,cursor:'pointer'};
export default function KitchenSocialFeed({displayName='',userId,ownerUserId,readOnly=false}:{displayName?:string;userId:string;ownerUserId?:string;readOnly?:boolean}){
 const [posts,setPosts]=useState<Post[]>([]),[name,setName]=useState(displayName),[body,setBody]=useState(''),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [drafts,setDrafts]=useState<Record<string,string>>({}),[commenter,setCommenter]=useState<Record<string,string>>({});
 const [editingCommentId,setEditingCommentId]=useState<string|null>(null),[editDraft,setEditDraft]=useState(''),[commentBusy,setCommentBusy]=useState(false);
 const [id]=useState(visitor);
 const load=async()=>{
  let postQuery=supabase.from('kitchen_posts').select('*').order('created_at',{ascending:false}).limit(60);if(ownerUserId)postQuery=postQuery.eq('owner_user_id',ownerUserId);const [p,h,c]=await Promise.all([postQuery,supabase.from('kitchen_post_hearts').select('post_id'),supabase.from('kitchen_post_comments').select('*').order('created_at').limit(500)]);
  if(p.error){setNotice('Could not load posts: '+p.error.message);return;}
  const counts:Record<string,number>={};(h.data||[]).forEach((x:any)=>counts[x.post_id]=(counts[x.post_id]||0)+1);
  const grouped:Record<string,CommentRow[]>={};(c.data||[]).forEach((x:any)=>(grouped[x.post_id]||=[]).push(x));
  setPosts((p.data||[]).map((x:any)=>({...x,hearts:counts[x.id]||0,comments:grouped[x.id]||[]})));
 };
 useEffect(()=>{void load();const t=window.setInterval(()=>void load(),30000);return()=>window.clearInterval(t);},[ownerUserId]);
 const share=async(e:React.FormEvent)=>{
  e.preventDefault();if(!body.trim()&&!file){setNotice('Add words, a photo or a video first.');return;}
  const author=(name||displayName||'Kitchen friend').trim().slice(0,48);if(!author){setNotice('Add a display name.');return;}
  if(file&&(!file.type.startsWith('image/')&&!file.type.startsWith('video/'))){setNotice('Choose an image or video.');return;}
  if(file&&file.size>50*1024*1024){setNotice('Choose a file under 50 MB.');return;}
  setBusy(true);setNotice('');
  try{
   let path:string|null=null,type:string|null=null;
   if(file){type=file.type.startsWith('video/')?'video':'image';const ext=file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g,'')||'bin';path=id+'/'+crypto.randomUUID()+'.'+ext;
    const up=await supabase.storage.from('kitchen-social').upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;}
   const result=await supabase.from('kitchen_posts').insert({visitor_id:id,owner_user_id:userId||null,author_name:author,body:body.trim(),media_path:path,media_type:type});if(result.error)throw result.error;
   setBody('');setFile(null);setNotice('Shared with Your Kitchen.');await load();
  }catch(e:any){setNotice(e.message||'Could not share this post.');}finally{setBusy(false);}
 };
 const heart=async(postId:string)=>{const r=await supabase.from('kitchen_post_hearts').insert({post_id:postId,visitor_id:id});if(r.error){setNotice(r.error.code==='23505'?'You have already sent this post a heart.':r.error.message);return;}await load();};
 const comment=async(postId:string)=>{const text=(drafts[postId]||'').trim();if(!text)return;if(!userId){setNotice('Please sign in to comment.');return;}setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').insert({post_id:postId,visitor_id:id,owner_user_id:userId,author_name:(commenter[postId]||name||displayName||'Kitchen friend').trim().slice(0,48),body:text});setCommentBusy(false);if(r.error){setNotice(r.error.message);return;}setDrafts(v=>({...v,[postId]:''}));await load();};
 const saveComment=async(commentId:string)=>{const text=editDraft.trim();if(!text){setNotice('A comment cannot be empty.');return;}setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').update({body:text}).eq('id',commentId).eq('owner_user_id',userId).select('id').maybeSingle();setCommentBusy(false);if(r.error||!r.data){setNotice(r.error?.message||'That comment could not be updated. Refresh and try again.');return;}setEditingCommentId(null);setEditDraft('');setNotice('Comment updated.');await load();};
 const deleteComment=async(commentId:string)=>{if(!window.confirm('Delete this comment? This cannot be undone.'))return;setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').delete().eq('id',commentId).eq('owner_user_id',userId).select('id').maybeSingle();setCommentBusy(false);if(r.error||!r.data){setNotice(r.error?.message||'That comment could not be deleted. Refresh and try again.');return;}if(editingCommentId===commentId)setEditingCommentId(null);setNotice('Comment deleted.');await load();};
 const url=(path:string)=>supabase.storage.from('kitchen-social').getPublicUrl(path).data.publicUrl;
 return <section style={{margin:'28px 0',display:'grid',gap:16}}>
  {!readOnly&&<div style={{border:'1px solid #633238',borderRadius:18,padding:18,background:'linear-gradient(145deg,#1b1115,#100e10)'}}>
   <small style={{color:'#e6b1a5',fontWeight:800,letterSpacing:2}}>YOUR KITCHEN · YOUR COMMUNITY</small><h2>Pull up a chair. Share what you like.</h2>
   <p style={{color:'#c8b9b1',lineHeight:1.6}}>Share words, photos and videos, leave comments and send hearts. Connect over your creations. There are no private messages or DMs here.</p>
   <form onSubmit={share} style={{display:'grid',gap:10}}>
    <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your display name" maxLength={48} style={field}/>
    <textarea value={body} onChange={e=>setBody(e.target.value)} rows={4} maxLength={3000} placeholder="What would you like to share?" style={field}/>
    <label style={{display:'block',padding:12,border:'1px dashed #a94a50',borderRadius:10}}>ADD PHOTO OR VIDEO<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={e=>setFile(e.target.files?.[0]||null)} style={{display:'block',marginTop:8,maxWidth:'100%'}}/><small>Images and videos up to 50 MB</small></label>
    {file&&<p>{file.name} <button type="button" style={btn} onClick={()=>setFile(null)}>REMOVE</button></p>}
    <button disabled={busy} style={btn}>{busy?'SHARING…':'SHARE WITH THE KITCHEN ♥'}</button>
   </form>
   {notice&&<p role="status" style={{color:'#f4c8b7'}}>{notice}</p>}
  </div>}
  <h2>{readOnly?'Shared creations':'Around Your Kitchen'}</h2>
  {!posts.length&&<p style={{color:'#c8b9b1'}}>No posts yet. Be the first to share something.</p>}
  {posts.map(p=><article key={p.id} style={{border:'1px solid #49302e',borderRadius:16,overflow:'hidden',background:'#100e10'}}>
   <div style={{padding:14}}><b>{p.author_name}</b><small style={{display:'block',color:'#bda9a3'}}>{new Date(p.created_at).toLocaleString()}</small>{p.body&&<p style={{whiteSpace:'pre-wrap',lineHeight:1.6}}>{p.body}</p>}</div>
   {p.media_path&&p.media_type==='image'&&<img src={url(p.media_path)} alt={'Shared by '+p.author_name} loading="lazy" style={{width:'100%',maxHeight:520,objectFit:'contain',background:'#080708'}}/>}
   {p.media_path&&p.media_type==='video'&&<video src={url(p.media_path)} controls playsInline preload="metadata" style={{width:'100%',maxHeight:520,background:'#080708'}}/>}
   <div style={{padding:14,display:'grid',gap:10}}><button type="button" style={{...btn,justifySelf:'start'}} onClick={()=>void heart(p.id)}>♥ SEND A HEART · {p.hearts}</button>
    <b>Comments ({p.comments.length})</b>{p.comments.map(c=><div key={c.id} style={{background:'#1b1518',padding:10,borderRadius:9,margin:0}}><b>{c.author_name}</b>{editingCommentId===c.id?<><textarea aria-label="Edit your comment" style={field} rows={3} maxLength={1200} value={editDraft} onChange={e=>setEditDraft(e.target.value)}/><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={btn} disabled={commentBusy} onClick={()=>void saveComment(c.id)}>{commentBusy?'SAVING…':'SAVE EDIT'}</button><button type="button" style={{...btn,background:'#514247'}} onClick={()=>{setEditingCommentId(null);setEditDraft('');}}>CANCEL</button></div></>:<><p style={{whiteSpace:'pre-wrap',margin:'6px 0'}}>{c.body}</p>{c.owner_user_id===userId&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={{...btn,padding:'7px 12px',fontSize:12}} disabled={commentBusy} onClick={()=>{setEditingCommentId(c.id);setEditDraft(c.body);}}>EDIT</button><button type="button" style={{...btn,padding:'7px 12px',fontSize:12,background:'#514247'}} disabled={commentBusy} onClick={()=>void deleteComment(c.id)}>DELETE</button></div>}</>}<small style={{display:'block',color:'#bda9a3',marginTop:6}}>{new Date(c.created_at).toLocaleString()}{c.updated_at&&c.updated_at!==c.created_at?' · edited':''}</small></div>)}
    <input style={field} value={commenter[p.id]||''} onChange={e=>setCommenter(v=>({...v,[p.id]:e.target.value}))} placeholder="Your name"/>
    <textarea style={field} rows={2} maxLength={1200} value={drafts[p.id]||''} onChange={e=>setDrafts(v=>({...v,[p.id]:e.target.value}))} placeholder="Write a comment…"/>
    <button type="button" style={{...btn,justifySelf:'start'}} disabled={commentBusy} onClick={()=>void comment(p.id)}>{commentBusy?'POSTING…':'POST COMMENT'}</button>
   </div>
  </article>)}
 </section>;
}
