import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import KitchenSocialFeed from './KitchenSocialFeed';
type Props={user:any;onSignIn:()=>void};
type Profile={id:string;handle:string;display_name:string;kitchen_name:string|null;bio:string|null;banner_image_path:string|null;banner_moderation_status:string;avatar_image_path:string|null;avatar_moderation_status:string;visibility:'private'|'public';moderation_status:'pending'|'approved'|'rejected'};
const panel:React.CSSProperties={maxWidth:1080,margin:'0 auto',padding:'18px 14px 64px',color:'#f7f0e8'};
const field:React.CSSProperties={width:'100%',boxSizing:'border-box',padding:'13px 14px',borderRadius:12,border:'1px solid #49302e',background:'#151113',color:'#fff',font:'inherit',marginTop:7};
const button:React.CSSProperties={border:0,borderRadius:999,padding:'12px 20px',background:'#c92e35',color:'#fff',fontWeight:800,cursor:'pointer'};
const greetings=[
 (n:string)=>'Welcome back to Your Kitchen, '+n+'! Ready to cook up a little magic?',
 (n:string)=>'Your Kitchen missed you, '+n+'! What deliciousness shall I help you make today?',
 (n:string)=>"Look who's back in Your Kitchen, "+n+"! Ready to make today tasty?",
 (n:string)=>'Come on in, '+n+' — Your Kitchen is ready for a fresh idea and a bit of fun!',
 (n:string)=>'Hello again, '+n+'! Your Kitchen, your creations, your delicious rules.',
 (n:string)=>"There's always room for you in Your Kitchen, "+n+". What's cooking?",
 (n:string)=>'Apron at the ready, '+n+'! Your Kitchen is calling and something lovely is brewing.',
 (n:string)=>'Back where the good stuff happens, '+n+' — welcome to Your Kitchen!'
];
function kitchenTenure(createdAt:string, today:Date){
 const start=new Date(createdAt);
 if(Number.isNaN(start.getTime()))return null;
 const first=new Date(start.getFullYear(),start.getMonth(),start.getDate());
 const current=new Date(today.getFullYear(),today.getMonth(),today.getDate());
 if(current<first)return {days:1,years:0,months:0,extraDays:0,joined:first};
 const days=Math.floor((current.getTime()-first.getTime())/86400000)+1;
 let years=current.getFullYear()-first.getFullYear();
 let months=current.getMonth()-first.getMonth();
 let extraDays=current.getDate()-first.getDate();
 if(extraDays<0){
  months-=1;
  const previousMonthDays=new Date(current.getFullYear(),current.getMonth(),0).getDate();
  extraDays+=previousMonthDays;
 }
 if(months<0){years-=1;months+=12;}
 return {days,years,months,extraDays,joined:first};
}
function plural(value:number,word:string){return value+' '+word+(value===1?'':'s');}
const valid=(f:File)=>['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<=5*1024*1024;
const ext=(f:File)=>f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';
export default function YourKitchen({user,onSignIn}:Props){
 const [profile,setProfile]=useState<Profile|null>(null),[greetingIndex]=useState(()=>Math.floor(Math.random()*greetings.length));
 const [handle,setHandle]=useState(''),[displayName,setDisplayName]=useState(''),[kitchenName,setKitchenName]=useState(''),[bio,setBio]=useState(''),[visibility,setVisibility]=useState<'private'|'public'>('private');
 const [banner,setBanner]=useState<File|null>(null),[avatar,setAvatar]=useState<File|null>(null),[preview,setPreview]=useState(''),[avatarPreview,setAvatarPreview]=useState('');
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('Loading your kitchen…');
 const [editingProfile,setEditingProfile]=useState(false);
 const [today,setToday]=useState(()=>new Date());
 useEffect(()=>{const refresh=()=>setToday(new Date());window.addEventListener('focus',refresh);const timer=window.setInterval(refresh,60*60*1000);return()=>{window.removeEventListener('focus',refresh);window.clearInterval(timer);};},[]);
 const tenure=user?.created_at?kitchenTenure(user.created_at,today):null;
 useEffect(()=>{if(!user?.id)return;let alive=true;(async()=>{
  const {data,error}=await supabase.from('creator_profiles').select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status,avatar_image_path,avatar_moderation_status,visibility,moderation_status').eq('id',user.id).maybeSingle();
  if(!alive)return;if(error){setNotice('Could not load your kitchen profile: '+error.message);return;}
  if(data){const p=data as Profile;setProfile(p);setEditingProfile(false);setHandle(p.handle||'');setDisplayName(p.display_name||'');setKitchenName(p.kitchen_name||p.display_name||'');setBio(p.bio||'');setVisibility(p.visibility||'private');
   if(p.banner_image_path){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.banner_image_path,1800);if(alive&&s?.signedUrl)setPreview(s.signedUrl);}
   if(p.avatar_image_path){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.avatar_image_path,1800);if(alive&&s?.signedUrl)setAvatarPreview(s.signedUrl);}
  }else{setEditingProfile(true);const n=String(user.user_metadata?.name||user.email?.split('@')[0]||'cook').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);setHandle(n);setDisplayName(user.user_metadata?.name||'');setKitchenName(user.user_metadata?.name?user.user_metadata.name+"'s Kitchen":'Your Kitchen');setVisibility('private');}
  setNotice('');
 })();return()=>{alive=false;};},[user?.id]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!user?.id)return;
  if(!/^[a-z0-9_]{3,24}$/.test(handle)){setNotice('Your public handle must be 3–24 characters: lowercase letters, numbers or underscores.');return;}
  if(!kitchenName.trim()||!displayName.trim()){setNotice('Add your name and the name of your kitchen.');return;}
  if(banner&&!valid(banner)){setNotice('Choose a JPG, PNG or WebP banner under 5 MB.');return;}
  if(avatar&&!valid(avatar)){setNotice('Choose a JPG, PNG or WebP profile picture under 5 MB.');return;}
  setBusy(true);setNotice('');
  const uploadedPaths:string[]=[];
  let profileSaved=false;
  try{
   let bannerPath=profile?.banner_image_path||null,bannerStatus=profile?.banner_moderation_status||'none';
   let avatarPath=profile?.avatar_image_path||null,avatarStatus=profile?.avatar_moderation_status||'none';
   if(banner){const path=user.id+'/banner-'+crypto.randomUUID()+'.'+ext(banner);const up=await supabase.storage.from('creator-kitchen-banners').upload(path,banner,{contentType:banner.type,upsert:false});if(up.error)throw up.error;uploadedPaths.push(path);bannerPath=path;bannerStatus='pending';}
   if(avatar){const path=user.id+'/avatar-'+crypto.randomUUID()+'.'+ext(avatar);const up=await supabase.storage.from('creator-kitchen-banners').upload(path,avatar,{contentType:avatar.type,upsert:false});if(up.error)throw up.error;uploadedPaths.push(path);avatarPath=path;avatarStatus='pending';}
   const payload={id:user.id,handle:handle.trim(),display_name:displayName.trim(),kitchen_name:kitchenName.trim(),bio:bio.trim(),banner_image_path:bannerPath,banner_moderation_status:bannerStatus,avatar_image_path:avatarPath,avatar_moderation_status:avatarStatus,visibility,moderation_status:'pending'};
   const {data,error}=await supabase.from('creator_profiles').upsert(payload).select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status,avatar_image_path,avatar_moderation_status').single();
   if(error)throw error;
   profileSaved=true;
   setProfile(data as Profile);setEditingProfile(false);setBanner(null);setAvatar(null);
   const oldPaths=[banner?profile?.banner_image_path:null,avatar?profile?.avatar_image_path:null].filter((path):path is string=>Boolean(path));
   if(oldPaths.length){const removed=await supabase.storage.from('creator-kitchen-banners').remove(oldPaths);if(removed.error)console.warn('An older kitchen image could not be cleaned up:',removed.error.message);}
   setNotice(visibility==='public'?'Your profile has been submitted for approval. It will become publicly viewable only after review.':'Your profile is private. Only you can view your kitchen homepage.');
   if(bannerPath){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(bannerPath,604800);if(s?.signedUrl)setPreview(s.signedUrl);}
   if(avatarPath){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(avatarPath,604800);if(s?.signedUrl)setAvatarPreview(s.signedUrl);}
  }catch(e:any){
   if(!profileSaved&&uploadedPaths.length){const cleanup=await supabase.storage.from('creator-kitchen-banners').remove(uploadedPaths);if(cleanup.error)console.warn('Unused kitchen image uploads could not be cleaned up:',cleanup.error.message);}
   setNotice(e?.message||'Your kitchen could not be saved just now.');
  }finally{setBusy(false);}
 };
 if(!user)return <main style={panel}><p style={{color:'#e6b1a5',fontWeight:800}}>YOUR KITCHEN</p><h1>Make this kitchen yours.</h1><p>Sign in to create and manage your own kitchen homepage.</p><button style={button} onClick={onSignIn}>SIGN IN / JOIN</button></main>;
 return <main style={panel} className="your-kitchen-page">
  <style>{`
   .yk-tenure{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:18px 0 24px;padding:18px 20px;border:1px solid rgba(226,177,135,.38);border-radius:18px;background:linear-gradient(115deg,rgba(55,31,34,.94),rgba(19,15,18,.96));box-shadow:0 12px 30px rgba(0,0,0,.22)}
   .yk-tenure-copy small{font-size:9px;letter-spacing:.17em;font-weight:900;color:#e8b4a2}
   .yk-tenure-copy h2{margin:7px 0 4px;font:500 clamp(22px,4vw,30px)/1.1 Georgia,serif;color:#fff0e5}
   .yk-tenure-copy p{margin:0 0 7px;color:#e4c9c0;font-size:13px}
   .yk-tenure-copy span{color:#bfaeaa;font-size:11px}
   .yk-tenure-number{flex:0 0 auto;min-width:82px;text-align:center;color:#ffe1d2;font:500 34px/1 Georgia,serif;font-variant-numeric:tabular-nums}
   .yk-tenure-number small{display:block;margin-top:5px;color:#d7aaa2;font:800 9px/1 system-ui,sans-serif;letter-spacing:.18em}
   .yk-channel{overflow:hidden;border:1px solid rgba(255,255,255,.12);border-radius:22px;background:rgba(16,13,16,.92);box-shadow:0 18px 50px rgba(0,0,0,.32)}
   .yk-cover{position:relative;height:clamp(150px,27vw,270px);background:linear-gradient(115deg,#351b24,#171116 62%,#4b2228);background-size:cover;background-position:center;isolation:isolate}
   .yk-cover:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,6,9,.9),rgba(8,6,9,.05) 75%);z-index:-0}
   .yk-profile-row{position:relative;display:flex;align-items:flex-end;gap:18px;padding:0 24px 20px;margin-top:-52px;z-index:1}
   .yk-avatar{width:116px;height:116px;flex:0 0 116px;border-radius:50%;border:4px solid #171116;object-fit:cover;background:#39232b;box-shadow:0 8px 24px #0008}
   .yk-avatar-fallback{display:grid;place-items:center;font-size:38px;font-weight:900;color:#f8e9df}
   .yk-identity{min-width:0;flex:1;padding-bottom:5px}
   .yk-identity h1{font-size:clamp(24px,5vw,36px);line-height:1.08;margin:0 0 6px;overflow-wrap:anywhere}
   .yk-handle{color:#c9b8b8;font-size:14px}
   .yk-bio{color:#e0d2d0;line-height:1.55;margin:10px 0 0;max-width:720px;white-space:pre-wrap}
   .yk-actions{display:flex;gap:9px;flex-wrap:wrap;padding:0 24px 22px 158px}
   .yk-action{border:1px solid rgba(255,255,255,.17);border-radius:999px;padding:10px 17px;background:#30242a;color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
   .yk-action.primary{background:#c92e35;border-color:#d9575e}
   .yk-nav{display:flex;gap:8px;overflow-x:auto;border-top:1px solid #ffffff18;padding:0 18px}
   .yk-nav a{white-space:nowrap;text-decoration:none;color:#e5d6d4;font-size:13px;font-weight:800;padding:15px 13px;border-bottom:3px solid #c92e35}
   .yk-section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:26px 2px 12px}
   .yk-section-heading h2{font-size:22px;margin:0}
   .yk-editor{border:1px solid #49302e;border-radius:18px;padding:16px;background:rgba(16,14,16,.96)}
   .yk-editor-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
   @media(max-width:620px){.yk-profile-row{align-items:flex-end;gap:12px;padding:0 14px 16px;margin-top:-42px}.yk-avatar{width:86px;height:86px;flex-basis:86px;border-width:3px}.yk-identity h1{font-size:23px}.yk-handle{font-size:12px}.yk-actions{padding:0 14px 16px;gap:7px}.yk-action{padding:9px 13px;font-size:12px}.yk-editor-grid{grid-template-columns:1fr}.yk-cover{height:145px}.yk-nav{padding:0 8px}.yk-tenure{padding:14px;gap:10px}.yk-tenure-number{min-width:62px;font-size:27px}.yk-tenure-copy p{font-size:12px}}
  `}</style>
  <p style={{margin:"0 0 16px",textAlign:"center",color:"#e4c9c0",fontSize:14,fontWeight:700,letterSpacing:".02em"}}>The Place To Be You And Share What You Do! (If You’d Like)</p>
  <div className="yk-channel">
   <div className="yk-cover" style={preview?{backgroundImage:`url("${preview}")`}:{}}>
    {!preview&&<div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#f0c9ba',fontWeight:900,letterSpacing:'.2em',fontSize:12}}>YOUR CREATOR SPACE</div>}
   </div>
   <div className="yk-profile-row">
    {avatarPreview?<img className="yk-avatar" src={avatarPreview} alt="Your profile"/>:<div className="yk-avatar yk-avatar-fallback">{(displayName||'C').trim().charAt(0).toUpperCase()}</div>}
    <div className="yk-identity">
     <h1>{kitchenName||displayName||'Your Kitchen'}</h1>
     <div className="yk-handle">{displayName||'Creator'} · @{handle||'yourhandle'}</div>
     {bio.trim()&&<p className="yk-bio">{bio}</p>}
    </div>
   </div>
   <div className="yk-actions">
    <button type="button" className="yk-action primary" onClick={()=>document.getElementById('yk-create-post')?.scrollIntoView({behavior:'smooth',block:'start'})}>＋ Create a post</button>
    <button type="button" className="yk-action" onClick={()=>{setEditingProfile(v=>!v);setTimeout(()=>document.getElementById('yk-profile-editor')?.scrollIntoView({behavior:'smooth',block:'start'}),50);}}>{editingProfile?'Close profile editor':'Edit profile'}</button>
    <button type="button" className="yk-action" disabled={!profile?.id||visibility!=='public'||profile?.moderation_status!=='approved'} title={!profile?.id?'Save your profile first.':visibility!=='public'?'Make your profile public first.':profile?.moderation_status!=='approved'?'Your profile must be approved before sharing.':'Share your public kitchen'} onClick={async()=>{const shareUrl=new URL(window.location.href);shareUrl.search='';shareUrl.searchParams.set('kitchen',handle);const url=shareUrl.toString();try{if(navigator.share)await navigator.share({title:kitchenName||'My Kitchen',text:'Visit my kitchen on Little Red’s Big Cookbook',url});else if(navigator.clipboard){await navigator.clipboard.writeText(url);setNotice('Your kitchen link has been copied.');}}catch(e:any){if(e?.name!=='AbortError')setNotice('Could not share your kitchen link on this device.');}}}>↗ Share</button>
   </div>
   <nav className="yk-nav" aria-label="Your Kitchen navigation">
    <a href="#yk-posts">POSTS</a><a href="#yk-about">ABOUT</a><a href="#yk-profile-editor" onClick={()=>setEditingProfile(true)}>PROFILE SETTINGS</a>
   </nav>
  </div>

  {tenure&&<section className="yk-tenure" aria-label="Your time in the cookbook community">
   <div className="yk-tenure-copy"><small>TIME SPENT IN YOUR KITCHEN</small><h2>{plural(tenure.days,'day')} in Your Kitchen</h2>
    <p>{tenure.years>0?plural(tenure.years,'year')+' · ':''}{plural(tenure.months,'month')}{tenure.extraDays>0?' · '+plural(tenure.extraDays,'day'):''} spent in Your Kitchen</p>
    <span>First joined {tenure.joined.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</span>
   </div>
   <div className="yk-tenure-number" aria-hidden="true">{tenure.days.toLocaleString()}<small>DAYS</small></div>
  </section>}
  <div id="yk-posts" className="yk-section-heading"><h2>Your posts</h2><span style={{color:'#c8b9b1',fontSize:12}}>Your space. Your creations.</span></div>
  <div id="yk-create-post"><KitchenSocialFeed displayName={displayName} userId={user.id} ownerUserId={user.id}/></div>
  <section id="yk-about" className="yk-editor" style={{marginTop:22}}>
   <h2 style={{margin:'0 0 8px'}}>About this kitchen</h2>
   <p style={{margin:0,color:'#c8b9b1',lineHeight:1.65}}>{bio.trim()||'Add a little introduction so visitors can get to know you and what you love to cook.'}</p>
   <p style={{margin:'12px 0 0',color:'#e6b1a5',fontSize:13,fontWeight:800}}> @{handle||'yourhandle'} </p>
  </section>
  {notice&&<p role="status" style={{padding:12,borderRadius:10,background:'#211719',color:'#f4c8b7'}}>{notice}</p>}
  {editingProfile&&<form id="yk-profile-editor" onSubmit={save} className="yk-editor" style={{display:'grid',gap:18,marginTop:22}}>
   <div className="yk-section-heading" style={{margin:'0 0 2px'}}><h2>Edit your profile</h2><span style={{color:'#c8b9b1',fontSize:12}}>Only you can change these details.</span></div>
   <label style={{display:'grid',gap:7,color:'#f0d7d0',fontWeight:800}}>YOUR KITCHEN VISIBILITY<select value={visibility} onChange={e=>setVisibility(e.target.value as 'private'|'public')} style={field}><option value="private">PRIVATE · Only you can view your kitchen</option><option value="public">MAKE PUBLIC · Submit your profile for approval</option></select><small style={{color:'#c8b9b1',fontWeight:400}}>Your profile and shared posts stay private until you choose public. Public profiles require approval before anyone else can view them.</small>{profile?.visibility==='public'&&<small style={{color:'#e6b1a5'}}>Review status: {profile.moderation_status||'pending'}</small>}</label>
   <div className="yk-editor-grid">
    <section style={{border:'1px solid #49302e',borderRadius:16,padding:14,background:'#100e10'}}>
     <h3 style={{marginTop:0}}>Profile picture</h3><div style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}>
      {avatarPreview?<img src={avatarPreview} alt="Your profile picture preview" style={{width:84,height:84,borderRadius:'50%',objectFit:'cover',border:'2px solid #b52d3a'}}/>:<div className="yk-avatar-fallback" style={{width:84,height:84,borderRadius:'50%',background:'#251719'}}>PHOTO</div>}
      <label style={{fontWeight:800,flex:1}}>Upload profile picture<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setAvatar(f);if(f)setAvatarPreview(URL.createObjectURL(f));}} style={{display:'block',marginTop:10,maxWidth:'100%'}}/></label>
     </div><small style={{display:'block',color:'#c8b9b1',marginTop:10,lineHeight:1.5}}>JPG, PNG or WebP · maximum 5 MB. Profile pictures remain private until reviewed.</small>
     {profile?.avatar_moderation_status==='pending'&&<p style={{color:'#f0c78b'}}>Profile picture review pending</p>}{profile?.avatar_moderation_status==='rejected'&&<p style={{color:'#ff9a9a'}}>Your previous profile picture was not approved. Please upload a suitable image that follows the community guidelines.</p>}
    </section>
    <section style={{border:'1px solid #49302e',borderRadius:16,overflow:'hidden',background:'#100e10'}}>
     <div style={{height:120,background:'#251719',display:'grid',placeItems:'center'}}>{preview?<img src={preview} alt="Private preview of your kitchen banner" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:<b>YOUR COVER PHOTO</b>}</div>
     <div style={{padding:14}}><label style={{fontWeight:800}}>Upload cover photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setBanner(f);if(f)setPreview(URL.createObjectURL(f));}} style={{display:'block',marginTop:10,maxWidth:'100%'}}/></label><small style={{display:'block',color:'#c8b9b1',marginTop:9,lineHeight:1.5}}>JPG, PNG or WebP · maximum 5 MB. New images remain private until reviewed.</small>{profile?.banner_moderation_status==='pending'&&<p style={{color:'#f0c78b'}}>Cover review pending</p>}{profile?.banner_moderation_status==='rejected'&&<p style={{color:'#ff9a9a'}}>Your previous cover was not approved. Please upload an appropriate image.</p>}</div>
    </section>
   </div>
   <label>Your name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} style={field} maxLength={60}/></label>
   <label>Your kitchen name<input value={kitchenName} onChange={e=>setKitchenName(e.target.value)} style={field} maxLength={60}/></label>
   <label>Your public handle<input value={handle} onChange={e=>setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} style={field} maxLength={24}/></label>
   <label>About your kitchen<textarea value={bio} onChange={e=>setBio(e.target.value)} style={{...field,minHeight:110,resize:'vertical'}} maxLength={500}/></label>
   <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button type="submit" disabled={busy} style={{...button,opacity:busy?.65:1}}>{busy?'SAVING…':'SAVE PROFILE'}</button><button type="button" style={{...button,background:'#514247'}} onClick={()=>setEditingProfile(false)}>CANCEL</button></div>
  </form>}
 </main>;
}
