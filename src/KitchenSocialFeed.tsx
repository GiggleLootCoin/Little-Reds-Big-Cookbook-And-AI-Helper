import {useEffect,useState} from 'react';
import {supabase} from './supabase';
type Post={id:string;visitor_id:string;author_name:string;body:string;media_path:string|null;media_url:string|null;media_type:string|null;link_url:string|null;link_title:string|null;visibility:'private'|'public';moderation_status:'pending'|'approved'|'rejected';created_at:string;hearts:number;comments:CommentRow[]};
type CommentRow={id:string;post_id:string;visitor_id:string;owner_user_id:string|null;author_name:string;body:string;created_at:string;updated_at:string};
function visitor(){try{let v=localStorage.getItem('lr-kitchen-social-id');if(!v){v='kitchen-'+crypto.randomUUID();localStorage.setItem('lr-kitchen-social-id',v);}return v;}catch{return 'kitchen-'+Date.now()+Math.random().toString(36).slice(2);}}
function safeLink(value:string){try{const parsed=new URL(value.trim());return parsed.protocol==='https:'||parsed.protocol==='http:'?parsed.toString():null;}catch{return null;}}
function youtubeId(value:string){try{const u=new URL(value);const host=u.hostname.replace(/^www\./,'').toLowerCase();if(host==='youtu.be')return u.pathname.split('/').filter(Boolean)[0]||null;if(host==='youtube.com'||host==='m.youtube.com'||host==='music.youtube.com'){if(u.pathname==='/watch')return u.searchParams.get('v');const parts=u.pathname.split('/').filter(Boolean);if(['embed','shorts','live'].includes(parts[0]))return parts[1]||null;}}catch{}return null;}
function linkHost(value:string){try{return new URL(value).hostname.replace(/^www\./,'');}catch{return value;}}
const field:React.CSSProperties={width:'100%',boxSizing:'border-box',padding:12,borderRadius:10,border:'1px solid #49302e',background:'#151113',color:'#fff',font:'inherit',marginTop:7};
const btn:React.CSSProperties={border:0,borderRadius:999,padding:'11px 18px',background:'#c92e35',color:'#fff',fontWeight:800,cursor:'pointer'};
export default function KitchenSocialFeed({displayName='',userId,ownerUserId,readOnly=false}:{displayName?:string;userId:string;ownerUserId?:string;readOnly?:boolean}){
 const [posts,setPosts]=useState<Post[]>([]),[name,setName]=useState(displayName),[body,setBody]=useState(''),[linkUrl,setLinkUrl]=useState(''),[linkTitle,setLinkTitle]=useState(''),[visibility,setVisibility]=useState<'private'|'public'>('private'),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [drafts,setDrafts]=useState<Record<string,string>>({}),[commenter,setCommenter]=useState<Record<string,string>>({});
 const [editingCommentId,setEditingCommentId]=useState<string|null>(null),[editDraft,setEditDraft]=useState(''),[commentBusy,setCommentBusy]=useState(false);
 const [id]=useState(visitor);
  const load=async()=>{
   let postQuery=supabase.from('kitchen_posts').select('*').order('created_at',{ascending:false}).limit(60);
   if(ownerUserId)postQuery=postQuery.eq('owner_user_id',ownerUserId);
   if(readOnly)postQuery=postQuery.eq('visibility','public').eq('moderation_status','approved');
   const [p,c]=await Promise.all([postQuery,supabase.from('kitchen_post_comments').select('*').order('created_at').limit(500)]);
   if(p.error){setNotice('Could not load posts: '+p.error.message);return;}
   const rows=p.data||[];
   const {data:hearts,error:heartError}=await supabase.rpc('kitchen_post_heart_counts',{p_post_ids:rows.map((x:any)=>x.id)});
   if(heartError)setNotice('Post heart totals could not be loaded: '+heartError.message);
   const paths=rows.map((x:any)=>x.media_path).filter((path:any):path is string=>Boolean(path));let signedData:any[]=[];
   if(paths.length){const signed=await supabase.storage.from('kitchen-social').createSignedUrls(paths,3600);if(signed.error)setNotice('Post media could not be opened: '+signed.error.message);signedData=signed.data||[];}
   const mediaUrls:Record<string,string>={};signedData.forEach((x:any)=>{if(x.path&&x.signedUrl)mediaUrls[x.path]=x.signedUrl;});
   const counts:Record<string,number>={};(hearts||[]).forEach((x:any)=>counts[x.post_id]=Number(x.heart_count)||0);
   const grouped:Record<string,CommentRow[]>={};(c.data||[]).forEach((x:any)=>(grouped[x.post_id]||=[]).push(x));
   setPosts(rows.map((x:any)=>({...x,media_url:x.media_path?mediaUrls[x.media_path]||null:null,hearts:counts[x.id]||0,comments:grouped[x.id]||[]})));
  };
 useEffect(()=>{void load();const t=window.setInterval(()=>void load(),30000);return()=>window.clearInterval(t);},[ownerUserId]);
 const share=async(e:React.FormEvent)=>{
  e.preventDefault();const cleanLink=linkUrl.trim()?safeLink(linkUrl):null;if(linkUrl.trim()&&!cleanLink){setNotice('Please enter a complete YouTube, BandLab or website link beginning with https:// or http://.');return;}if(!body.trim()&&!file&&!cleanLink){setNotice('Add a message, photo, video or link first.');return;}
  const author=(name||displayName||'Kitchen friend').trim().slice(0,48);if(!author){setNotice('Add a display name.');return;}
  if(file&&(!file.type.startsWith('image/')&&!file.type.startsWith('video/'))){setNotice('Choose an image or video.');return;}
  if(file&&file.size>50*1024*1024){setNotice('Choose a file under 50 MB.');return;}
  setBusy(true);setNotice('');
  try{
   let path:string|null=null,type:string|null=null;
   if(file){type=file.type.startsWith('video/')?'video':'image';const ext=file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g,'')||'bin';path=userId+'/'+crypto.randomUUID()+'.'+ext;
    const up=await supabase.storage.from('kitchen-social').upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;}
   const result=await supabase.from('kitchen_posts').insert({visitor_id:id,owner_user_id:userId||null,author_name:author,body:body.trim(),media_path:path,media_type:type,link_url:cleanLink,link_title:linkTitle.trim().slice(0,120)||null,visibility,moderation_status:'pending'});if(result.error)throw result.error;
   setBody('');setLinkUrl('');setLinkTitle('');setVisibility('private');setFile(null);setNotice(visibility==='public'?'Submitted for review. It will appear on the Community Homepage only after approval.':'Saved privately in Your Kitchen.');await load();
  }catch(e:any){setNotice(e.message||'Could not share this post.');}finally{setBusy(false);}
 };
 const heart=async(postId:string)=>{const r=await supabase.from('kitchen_post_hearts').insert({post_id:postId,visitor_id:id});if(r.error){setNotice(r.error.code==='23505'?'You have already sent this post a heart.':r.error.message);return;}await load();};
 const comment=async(postId:string)=>{const text=(drafts[postId]||'').trim();if(!text)return;if(!userId){setNotice('Please sign in to comment.');return;}setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').insert({post_id:postId,visitor_id:id,owner_user_id:userId,author_name:(commenter[postId]||name||displayName||'Kitchen friend').trim().slice(0,48),body:text});setCommentBusy(false);if(r.error){setNotice(r.error.message);return;}setDrafts(v=>({...v,[postId]:''}));await load();};
 const saveComment=async(commentId:string)=>{const text=editDraft.trim();if(!text){setNotice('A comment cannot be empty.');return;}setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').update({body:text}).eq('id',commentId).eq('owner_user_id',userId).select('id').maybeSingle();setCommentBusy(false);if(r.error||!r.data){setNotice(r.error?.message||'That comment could not be updated. Refresh and try again.');return;}setEditingCommentId(null);setEditDraft('');setNotice('Comment updated.');await load();};
 const deleteComment=async(commentId:string)=>{if(!window.confirm('Delete this comment? This cannot be undone.'))return;setCommentBusy(true);const r=await supabase.from('kitchen_post_comments').delete().eq('id',commentId).eq('owner_user_id',userId).select('id').maybeSingle();setCommentBusy(false);if(r.error||!r.data){setNotice(r.error?.message||'That comment could not be deleted. Refresh and try again.');return;}if(editingCommentId===commentId)setEditingCommentId(null);setNotice('Comment deleted.');await load();};
 return <section style={{margin:'28px 0',display:'grid',gap:16}}>
  {!readOnly&&<div style={{border:'1px solid #633238',borderRadius:18,padding:18,background:'linear-gradient(145deg,#1b1115,#100e10)'}}>
   <small style={{color:'#e6b1a5',fontWeight:800,letterSpacing:2}}>YOUR KITCHEN · YOUR COMMUNITY</small><h2>Pull up a chair. Share what you like.</h2>
   <p style={{color:'#c8b9b1',lineHeight:1.6}}>Share your videos, music, links, photos and ideas. Leave comments and send hearts. Connect over what you create. There are no private messages or DMs here.</p>
   <form onSubmit={share} style={{display:'grid',gap:10}}>
    <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your display name" maxLength={48} style={field}/>
    <textarea value={body} onChange={e=>setBody(e.target.value)} rows={3} maxLength={3000} placeholder="What would you like to share with the community?" style={field}/>
    <label style={{display:'grid',gap:5,color:'#f0d7d0',fontSize:13,fontWeight:800}}>ADD A LINK · ANY WEBSITE, CREATOR PAGE OR MEDIA<input type="url" inputMode="url" value={linkUrl} onChange={e=>setLinkUrl(e.target.value)} placeholder="Paste any website or media link" style={field}/></label>
    {linkUrl.trim()&&<input value={linkTitle} onChange={e=>setLinkTitle(e.target.value)} maxLength={120} placeholder="Link title (optional)" style={field}/> }
    <label style={{display:'grid',gap:6,color:'#f0d7d0',fontSize:13,fontWeight:800}}>POST VISIBILITY<select value={visibility} onChange={e=>setVisibility(e.target.value as 'private'|'public')} style={field}><option value="private">PRIVATE · Only you can see this post</option><option value="public">MAKE PUBLIC · Submit for approval</option></select><small style={{color:'#c8b9b1',fontWeight:400}}>Public posts stay hidden until approved. You decide what to share.</small></label>
    <label style={{display:'block',padding:12,border:'1px dashed #a94a50',borderRadius:10}}>ADD PHOTO OR VIDEO<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={e=>setFile(e.target.files?.[0]||null)} style={{display:'block',marginTop:8,maxWidth:'100%'}}/><small>Images and videos up to 50 MB</small></label>
    {file&&<p>{file.name} <button type="button" style={btn} onClick={()=>setFile(null)}>REMOVE</button></p>}
    <button disabled={busy} style={btn}>{busy?'SHARING…':'SHARE WITH THE KITCHEN ♥'}</button>
   </form>
   {notice&&<p role="status" style={{color:'#f4c8b7'}}>{notice}</p>}
  </div>}
  <h2>{readOnly?'Shared creations':'Around Your Kitchen'}</h2>
  {!posts.length&&<p style={{color:'#c8b9b1'}}>No posts yet. Be the first to share something.</p>}
  {posts.map(p=><article key={p.id} style={{border:'1px solid #49302e',borderRadius:16,overflow:'hidden',background:'#100e10'}}>
   <div style={{padding:14}}><b>{p.author_name}</b><small style={{display:'block',color:'#bda9a3'}}>{new Date(p.created_at).toLocaleString()}</small>{!readOnly&&<div style={{display:'flex',gap:7,alignItems:'center',flexWrap:'wrap',marginTop:8}}><small style={{padding:'4px 9px',borderRadius:99,background:p.visibility==='private'?'#342a30':'#3c3020',color:p.visibility==='private'?'#e9c6d6':'#f2d7a5',fontWeight:800}}>{p.visibility==='private'?'PRIVATE':p.moderation_status==='approved'?'PUBLIC · APPROVED':p.moderation_status==='rejected'?'NOT APPROVED':'AWAITING REVIEW'}</small><button type="button" style={{...btn,padding:'6px 11px',fontSize:11,background:p.visibility==='private'?'#8d3b46':'#514247'}} onClick={async()=>{const next=p.visibility==='private'?'public':'private';const result=await supabase.from('kitchen_posts').update({visibility:next,moderation_status:'pending'}).eq('id',p.id).eq('owner_user_id',userId).select('id').maybeSingle();if(result.error||!result.data){setNotice(result.error?.message||'Could not update post visibility.');return;}setNotice(next==='public'?'Submitted for approval. It will appear publicly only after review.':'This post is now private.');await load();}}>{p.visibility==='private'?'MAKE PUBLIC':'MAKE PRIVATE'}</button></div>}{p.body&&<p style={{whiteSpace:'pre-wrap',lineHeight:1.6}}>{p.body}</p>}</div>
   {p.media_url&&p.media_type==='image'&&<img src={p.media_url} alt={'Shared by '+p.author_name} loading="lazy" style={{width:'100%',maxHeight:520,objectFit:'contain',background:'#080708'}}/>}
   {p.media_url&&p.media_type==='video'&&<video src={p.media_url} controls playsInline preload="metadata" style={{width:'100%',maxHeight:520,background:'#080708'}}/>}
   {p.link_url&&(()=>{const videoId=youtubeId(p.link_url);return <div style={{margin:'0 14px 14px',overflow:'hidden',border:'1px solid #49302e',borderRadius:14,background:'#171115'}}>{videoId?<><div style={{position:'relative',width:'100%',aspectRatio:'16/9',background:'#080708'}}><iframe src={'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(videoId)} title={p.link_title||'Shared YouTube video'} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{position:'absolute',inset:0,width:'100%',height:'100%',border:0}}/></div><div style={{padding:'12px 14px'}}><b>{p.link_title||'YouTube video'}</b><small style={{display:'block',color:'#c8b9b1',marginTop:4}}>Shared YouTube video</small><a href={p.link_url} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',marginTop:10,color:'#f1b9a9',fontWeight:800}}>OPEN ON YOUTUBE ↗</a></div></>:<div style={{padding:15}}><small style={{color:'#e6b1a5',fontWeight:900,letterSpacing:1}}>SHARED LINK · {linkHost(p.link_url)}</small><h3 style={{margin:'7px 0',fontSize:18}}>{p.link_title||linkHost(p.link_url)}</h3><a href={p.link_url} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',marginTop:5,color:'#f1b9a9',fontWeight:800,overflowWrap:'anywhere'}}>OPEN SHARED LINK ↗</a></div>}</div>})() }
   <div style={{padding:14,display:'grid',gap:10}}><button type="button" style={{...btn,justifySelf:'start'}} onClick={()=>void heart(p.id)}>♥ SEND A HEART · {p.hearts}</button>
    <b>Comments ({p.comments.length})</b>{p.comments.map(c=><div key={c.id} style={{background:'#1b1518',padding:10,borderRadius:9,margin:0}}><b>{c.author_name}</b>{editingCommentId===c.id?<><textarea aria-label="Edit your comment" style={field} rows={3} maxLength={1200} value={editDraft} onChange={e=>setEditDraft(e.target.value)}/><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={btn} disabled={commentBusy} onClick={()=>void saveComment(c.id)}>{commentBusy?'SAVING…':'SAVE EDIT'}</button><button type="button" style={{...btn,background:'#514247'}} onClick={()=>{setEditingCommentId(null);setEditDraft('');}}>CANCEL</button></div></>:<><p style={{whiteSpace:'pre-wrap',margin:'6px 0'}}>{c.body}</p>{c.owner_user_id===userId&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}><button type="button" style={{...btn,padding:'7px 12px',fontSize:12}} disabled={commentBusy} onClick={()=>{setEditingCommentId(c.id);setEditDraft(c.body);}}>EDIT</button><button type="button" style={{...btn,padding:'7px 12px',fontSize:12,background:'#514247'}} disabled={commentBusy} onClick={()=>void deleteComment(c.id)}>DELETE</button></div>}</>}<small style={{display:'block',color:'#bda9a3',marginTop:6}}>{new Date(c.created_at).toLocaleString()}{c.updated_at&&c.updated_at!==c.created_at?' · edited':''}</small></div>)}
    <input style={field} value={commenter[p.id]||''} onChange={e=>setCommenter(v=>({...v,[p.id]:e.target.value}))} placeholder="Your name"/>
    <textarea style={field} rows={2} maxLength={1200} value={drafts[p.id]||''} onChange={e=>setDrafts(v=>({...v,[p.id]:e.target.value}))} placeholder="Write a comment…"/>
    <button type="button" style={{...btn,justifySelf:'start'}} disabled={commentBusy} onClick={()=>void comment(p.id)}>{commentBusy?'POSTING…':'POST COMMENT'}</button>
   </div>
  </article>)}
 </section>;
}
