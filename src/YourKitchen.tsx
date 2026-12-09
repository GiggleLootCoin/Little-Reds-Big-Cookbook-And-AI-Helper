import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import KitchenSocialFeed from './KitchenSocialFeed';
type Props={user:any;onSignIn:()=>void};
type Profile={id:string;handle:string;display_name:string;kitchen_name:string|null;bio:string|null;banner_image_path:string|null;banner_moderation_status:string;avatar_image_path:string|null;avatar_moderation_status:string};
const panel:React.CSSProperties={maxWidth:900,margin:'0 auto',padding:'28px 18px 64px',color:'#f7f0e8'};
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
const valid=(f:File)=>['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<=5*1024*1024;
const ext=(f:File)=>f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';
export default function YourKitchen({user,onSignIn}:Props){
 const [profile,setProfile]=useState<Profile|null>(null),[greetingIndex]=useState(()=>Math.floor(Math.random()*greetings.length));
 const [handle,setHandle]=useState(''),[displayName,setDisplayName]=useState(''),[kitchenName,setKitchenName]=useState(''),[bio,setBio]=useState('');
 const [banner,setBanner]=useState<File|null>(null),[avatar,setAvatar]=useState<File|null>(null),[preview,setPreview]=useState(''),[avatarPreview,setAvatarPreview]=useState('');
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('Loading your kitchen…');
 useEffect(()=>{if(!user?.id)return;let alive=true;(async()=>{
  const {data,error}=await supabase.from('creator_profiles').select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status,avatar_image_path,avatar_moderation_status').eq('id',user.id).maybeSingle();
  if(!alive)return;if(error){setNotice('Could not load your kitchen profile: '+error.message);return;}
  if(data){const p=data as Profile;setProfile(p);setHandle(p.handle||'');setDisplayName(p.display_name||'');setKitchenName(p.kitchen_name||p.display_name||'');setBio(p.bio||'');
   if(p.banner_image_path){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.banner_image_path,1800);if(alive&&s?.signedUrl)setPreview(s.signedUrl);}
   if(p.avatar_image_path){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.avatar_image_path,1800);if(alive&&s?.signedUrl)setAvatarPreview(s.signedUrl);}
  }else{const n=String(user.user_metadata?.name||user.email?.split('@')[0]||'cook').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);setHandle(n);setDisplayName(user.user_metadata?.name||'');setKitchenName(user.user_metadata?.name?user.user_metadata.name+"'s Kitchen":'Your Kitchen');}
  setNotice('');
 })();return()=>{alive=false;};},[user?.id]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!user?.id)return;
  if(!/^[a-z0-9_]{3,24}$/.test(handle)){setNotice('Your public handle must be 3–24 characters: lowercase letters, numbers or underscores.');return;}
  if(!kitchenName.trim()||!displayName.trim()){setNotice('Add your name and the name of your kitchen.');return;}
  if(banner&&!valid(banner)){setNotice('Choose a JPG, PNG or WebP banner under 5 MB.');return;}
  if(avatar&&!valid(avatar)){setNotice('Choose a JPG, PNG or WebP profile picture under 5 MB.');return;}
  setBusy(true);setNotice('');
  try{
   let bannerPath=profile?.banner_image_path||null,bannerStatus=profile?.banner_moderation_status||'none';
   let avatarPath=profile?.avatar_image_path||null,avatarStatus=profile?.avatar_moderation_status||'none';
   if(banner){const path=user.id+'/banner-'+crypto.randomUUID()+'.'+ext(banner);const up=await supabase.storage.from('creator-kitchen-banners').upload(path,banner,{contentType:banner.type,upsert:false});if(up.error)throw up.error;bannerPath=path;bannerStatus='pending';}
   if(avatar){const path=user.id+'/avatar-'+crypto.randomUUID()+'.'+ext(avatar);const up=await supabase.storage.from('creator-kitchen-banners').upload(path,avatar,{contentType:avatar.type,upsert:false});if(up.error)throw up.error;avatarPath=path;avatarStatus='pending';}
   const payload={id:user.id,handle:handle.trim(),display_name:displayName.trim(),kitchen_name:kitchenName.trim(),bio:bio.trim(),banner_image_path:bannerPath,banner_moderation_status:bannerStatus,avatar_image_path:avatarPath,avatar_moderation_status:avatarStatus};
   const {data,error}=await supabase.from('creator_profiles').upsert(payload).select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status,avatar_image_path,avatar_moderation_status').single();
   if(error)throw error;setProfile(data as Profile);setBanner(null);setAvatar(null);
   setNotice((banner&&bannerStatus==='pending')||(avatar&&avatarStatus==='pending')?'Your details are saved. New profile images are private and awaiting the moderator’s review.':'Your kitchen details are saved.');
   if(bannerPath){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(bannerPath,1800);if(s?.signedUrl)setPreview(s.signedUrl);}
   if(avatarPath){const {data:s}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(avatarPath,1800);if(s?.signedUrl)setAvatarPreview(s.signedUrl);}
  }catch(e:any){setNotice(e?.message||'Your kitchen could not be saved just now.');}finally{setBusy(false);}
 };
 if(!user)return <main style={panel}><p style={{color:'#e6b1a5',fontWeight:800}}>YOUR KITCHEN</p><h1>Make this kitchen yours.</h1><p>Sign in to create and manage your own kitchen homepage.</p><button style={button} onClick={onSignIn}>SIGN IN / JOIN</button></main>;
 return <main style={panel}>
  <p style={{color:'#e6b1a5',fontWeight:800,letterSpacing:2}}>YOUR KITCHEN</p><h1 style={{fontSize:'clamp(2rem,7vw,3.4rem)',margin:'8px 0'}}>{greetings[greetingIndex](displayName.trim()||'Chef')}</h1>
  <p style={{color:'#c8b9b1',lineHeight:1.7}}>Make yourself at home. This is your little corner of the cookbook — show off what you love cooking, share your creations, and make it yours.</p>
  <KitchenSocialFeed displayName={displayName} userId={user.id}/>
  {notice&&<p role="status" style={{padding:12,borderRadius:10,background:'#211719',color:'#f4c8b7'}}>{notice}</p>}
  <form onSubmit={save} style={{display:'grid',gap:18}}>
   <section style={{border:'1px solid #49302e',borderRadius:18,padding:16,background:'#100e10'}}>
    <h2 style={{marginTop:0}}>Your profile picture</h2><div style={{display:'flex',alignItems:'center',gap:16,flexWrap:'wrap'}}>
     {avatarPreview?<img src={avatarPreview} alt="Your profile picture preview" style={{width:104,height:104,borderRadius:'50%',objectFit:'cover',border:'2px solid #b52d3a'}}/>:<div style={{width:104,height:104,borderRadius:'50%',display:'grid',placeItems:'center',background:'#251719'}}>ADD PHOTO</div>}
     <label style={{fontWeight:800,flex:1}}>Upload profile picture<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setAvatar(f);if(f)setAvatarPreview(URL.createObjectURL(f));}} style={{display:'block',marginTop:10,maxWidth:'100%'}}/></label></div>
    <small style={{display:'block',color:'#c8b9b1',marginTop:10,lineHeight:1.5}}>JPG, PNG or WebP · maximum 5 MB. Profile pictures remain private until the Developer reviews them for suitability.</small>
    {profile?.avatar_moderation_status==='pending'&&<p style={{color:'#f0c78b'}}>Profile picture review pending</p>}{profile?.avatar_moderation_status==='rejected'&&<p style={{color:'#ff9a9a'}}>Your previous profile picture was not approved. Please upload a suitable image that follows the community guidelines.</p>}
   </section>
   <section style={{border:'1px solid #49302e',borderRadius:18,overflow:'hidden',background:'#100e10'}}>
    <div style={{height:190,background:'#251719',display:'grid',placeItems:'center'}}>{preview?<img src={preview} alt="Private preview of your kitchen banner" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:<b>YOUR KITCHEN BANNER</b>}</div>
    <div style={{padding:16}}><label style={{fontWeight:800}}>Upload your kitchen banner<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setBanner(f);if(f)setPreview(URL.createObjectURL(f));}} style={{display:'block',marginTop:10,maxWidth:'100%'}}/></label><small style={{display:'block',color:'#c8b9b1',marginTop:9,lineHeight:1.5}}>JPG, PNG or WebP · maximum 5 MB. Banners stay private until reviewed. You may upload any suitable image. Inappropriate or offensive images can be reported and will be reviewed by the Developer.</small>{profile?.banner_moderation_status==='pending'&&<p style={{color:'#f0c78b'}}>Banner review pending</p>}{profile?.banner_moderation_status==='rejected'&&<p style={{color:'#ff9a9a'}}>Your previous banner was not approved. Please upload an appropriate image that follows the community guidelines.</p>}</div>
   </section>
   <label>Your name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} style={field} maxLength={60}/></label>
   <label>Your kitchen name<input value={kitchenName} onChange={e=>setKitchenName(e.target.value)} style={field} maxLength={60}/></label>
   <label>Your public handle<input value={handle} onChange={e=>setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} style={field} maxLength={24}/></label>
   <label>About your kitchen<textarea value={bio} onChange={e=>setBio(e.target.value)} style={{...field,minHeight:110,resize:'vertical'}} maxLength={500}/></label>
   <button type="submit" disabled={busy} style={{...button,opacity:busy?.65:1}}>{busy?'SAVING…':'SAVE MY KITCHEN'}</button>
  </form>
 </main>;
}
