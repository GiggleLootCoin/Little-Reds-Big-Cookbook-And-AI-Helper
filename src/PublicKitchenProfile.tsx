import {useEffect,useState} from 'react';
import {supabase} from './supabase';
import KitchenSocialFeed from './KitchenSocialFeed';

type Profile={id:string;handle:string;display_name:string;kitchen_name:string|null;bio:string|null;banner_image_path:string|null;banner_moderation_status:string;avatar_image_path:string|null;avatar_moderation_status:string};

export default function PublicKitchenProfile({handle,user}:{handle:string;user:any}){
  const [profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [bannerUrl,setBannerUrl]=useState('');
  const [avatarUrl,setAvatarUrl]=useState('');
  useEffect(()=>{
    let alive=true;
    (async()=>{
      const {data,error}=await supabase.from('creator_profiles')
        .select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status,avatar_image_path,avatar_moderation_status')
        .eq('handle',handle.toLowerCase()).eq('visibility','public').eq('moderation_status','approved').maybeSingle();
      if(!alive)return;
      if(error){setError('This kitchen could not be loaded just now. Please try again.');}
      else if(!data){setError('This kitchen could not be found. Check the shared link and try again.');}
      else {
        const p=data as Profile;setProfile(p);
        if(p.banner_image_path&&p.banner_moderation_status==='approved'){
          const {data:signed}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.banner_image_path,1800);
          if(alive&&signed?.signedUrl)setBannerUrl(signed.signedUrl);
        }
        if(p.avatar_image_path&&p.avatar_moderation_status==='approved'){
          const {data:signed}=await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.avatar_image_path,1800);
          if(alive&&signed?.signedUrl)setAvatarUrl(signed.signedUrl);
        }
      }
      setLoading(false);
    })();
    return()=>{alive=false;};
  },[handle]);
  const panel:React.CSSProperties={maxWidth:1080,margin:'0 auto',padding:'24px 14px 64px',color:'#f7f0e8'};
  if(loading)return <main style={panel}><p>Opening this kitchen…</p></main>;
  if(error||!profile)return <main style={panel}><h1>Kitchen unavailable</h1><p role="status">{error||'This kitchen is not available.'}</p><a href="./">Return to the cookbook</a></main>;
  return <main style={panel} className="your-kitchen-page">
    <section style={{overflow:'hidden',border:'1px solid #55343a',borderRadius:22,background:bannerUrl?`linear-gradient(0deg,rgba(16,10,14,.94),rgba(16,10,14,.55)),url("${bannerUrl}") center/cover`:'linear-gradient(135deg,#29151c,#100e10 70%,#482129)',padding:'clamp(24px,5vw,52px)'}}>\n      {avatarUrl&&<img src={avatarUrl} alt={profile.display_name+"’s profile"} style={{width:104,height:104,borderRadius:'50%',objectFit:'cover',border:'3px solid #f0c7bd',marginBottom:16}}/>}
      <small style={{color:'#e6b1a5',fontWeight:900,letterSpacing:'.2em'}}>LITTLE RED’S BIG COOKBOOK · CREATOR KITCHEN</small>
      <h1 style={{fontSize:'clamp(32px,7vw,58px)',lineHeight:1.05,margin:'18px 0 8px'}}>{profile.kitchen_name||profile.display_name+"'s Kitchen"}</h1>
      <p style={{margin:0,color:'#e3c9c4',fontWeight:700}}>{profile.display_name} · @{profile.handle}</p>
      {profile.bio&&<p style={{maxWidth:760,color:'#f2e5df',lineHeight:1.7,whiteSpace:'pre-wrap',marginTop:18}}>{profile.bio}</p>}
    </section>
    <section style={{marginTop:24}}>
      <h2>Shared creations</h2>
      <p style={{color:'#c8b9b1',lineHeight:1.6}}>A look at the posts this creator has shared with the community.</p>
      <KitchenSocialFeed displayName={profile.display_name} userId={user?.id||''} ownerUserId={profile.id} readOnly/>
    </section>
  </main>;
}
