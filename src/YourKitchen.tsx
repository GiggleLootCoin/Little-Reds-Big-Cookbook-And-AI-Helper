import { useEffect, useState } from 'react';
import { supabase } from './supabase';

type Props = { user: any; onSignIn: () => void };
type Profile = {
  id: string; handle: string; display_name: string; kitchen_name: string | null;
  bio: string | null; banner_image_path: string | null; banner_moderation_status: string;
};

const panel: React.CSSProperties = { maxWidth: 900, margin: '0 auto', padding: '28px 18px 64px', color: '#f7f0e8' };
const field: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '13px 14px', borderRadius: 12, border: '1px solid #49302e', background: '#151113', color: '#fff', font: 'inherit', marginTop: 7 };
const button: React.CSSProperties = { border: 0, borderRadius: 999, padding: '12px 20px', background: '#c92e35', color: '#fff', fontWeight: 800, cursor: 'pointer' };
const kitchenGreetings = [
  (name: string) => 'Welcome back to Your Kitchen, ' + name + '! Ready to cook up a little magic?',
  (name: string) => 'Your Kitchen missed you, ' + name + '! What deliciousness are we making today?',
  (name: string) => "Look who's back in Your Kitchen, " + name + "! Let's make today tasty.",
  (name: string) => 'Come on in, ' + name + ' — Your Kitchen is ready for a fresh idea and a bit of fun!',
  (name: string) => 'Hello again, ' + name + '! Your Kitchen, your creations, your delicious rules.',
  (name: string) => "There's always room for you in Your Kitchen, " + name + ". What's cooking?",
  (name: string) => 'Apron at the ready, ' + name + '! Your Kitchen is calling and something lovely is brewing.',
  (name: string) => 'Back where the good stuff happens, ' + name + ' — welcome to Your Kitchen!'
];

export default function YourKitchen({ user, onSignIn }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [greetingIndex] = useState(() => Math.floor(Math.random() * kitchenGreetings.length));
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [kitchenName, setKitchenName] = useState('');
  const [bio, setBio] = useState('');
  const [banner, setBanner] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('Loading your kitchen…');

  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    (async () => {
      const { data, error } = await supabase.from('creator_profiles').select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status').eq('id', user.id).maybeSingle();
      if (!alive) return;
      if (error) { setNotice('Could not load your kitchen profile: ' + error.message); return; }
      if (data) {
        const p = data as Profile; setProfile(p);
        setHandle(p.handle || ''); setDisplayName(p.display_name || '');
        setKitchenName(p.kitchen_name || p.display_name || ''); setBio(p.bio || '');
        if (p.banner_image_path) {
          const { data: signed } = await supabase.storage.from('creator-kitchen-banners').createSignedUrl(p.banner_image_path, 1800);
          if (alive && signed?.signedUrl) setPreview(signed.signedUrl);
        }
      } else {
        const suggested = String(user.user_metadata?.name || user.email?.split('@')[0] || 'cook').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);
        setHandle(suggested); setDisplayName(user.user_metadata?.name || '');
        setKitchenName(user.user_metadata?.name ? user.user_metadata.name + "'s Kitchen" : 'Your Kitchen');
      }
      setNotice('');
    })();
    return () => { alive = false; };
  }, [user?.id]);

  const chooseBanner = (file?: File) => {
    setBanner(file || null);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user?.id) return;
    if (!/^[a-z0-9_]{3,24}$/.test(handle)) { setNotice('Your public handle must be 3–24 characters: lowercase letters, numbers or underscores.'); return; }
    if (!kitchenName.trim() || !displayName.trim()) { setNotice('Add your name and the name of your kitchen.'); return; }
    setBusy(true); setNotice('');
    try {
      let bannerPath = profile?.banner_image_path || null;
      let bannerStatus = profile?.banner_moderation_status || 'none';
      if (banner) {
        if (!['image/jpeg','image/png','image/webp'].includes(banner.type) || banner.size > 5 * 1024 * 1024) throw new Error('Choose a JPG, PNG or WebP banner under 5 MB.');
        const ext = banner.type === 'image/png' ? 'png' : banner.type === 'image/webp' ? 'webp' : 'jpg';
        const path = user.id + '/' + crypto.randomUUID() + '.' + ext;
        const uploaded = await supabase.storage.from('creator-kitchen-banners').upload(path, banner, { contentType: banner.type, upsert: false });
        if (uploaded.error) throw uploaded.error;
        bannerPath = path; bannerStatus = 'pending';
      }
      const payload = { id:user.id, handle:handle.trim(), display_name:displayName.trim(), kitchen_name:kitchenName.trim(), bio:bio.trim(), banner_image_path:bannerPath, banner_moderation_status:bannerStatus };
      const { data, error } = await supabase.from('creator_profiles').upsert(payload).select('id,handle,display_name,kitchen_name,bio,banner_image_path,banner_moderation_status').single();
      if (error) throw error;
      setProfile(data as Profile); setBanner(null);
      setNotice(bannerPath && bannerStatus === 'pending' ? 'Your kitchen details are saved. Your banner is safely uploaded and awaiting food-only review before it can appear publicly.' : 'Your kitchen details are saved.');
      if (bannerPath) {
        const { data: signed } = await supabase.storage.from('creator-kitchen-banners').createSignedUrl(bannerPath, 1800);
        if (signed?.signedUrl) setPreview(signed.signedUrl);
      }
    } catch (e:any) { setNotice(e?.message || 'We could not save your kitchen just now.'); }
    finally { setBusy(false); }
  };

  if (!user) return <main style={panel}><p style={{color:'#e6b1a5',fontWeight:800}}>YOUR KITCHEN</p><h1>Make this kitchen yours.</h1><p>Sign in to create and manage your own kitchen homepage.</p><button style={button} onClick={onSignIn}>SIGN IN / JOIN</button></main>;

  return <main style={panel}>
    <p style={{color:'#e6b1a5',fontWeight:800,letterSpacing:2}}>YOUR KITCHEN</p>
    <h1 style={{fontSize:'clamp(2rem,7vw,3.4rem)',margin:'8px 0'}}>{kitchenGreetings[greetingIndex](displayName.trim() || 'Chef')}</h1>
    <p style={{color:'#c8b9b1',lineHeight:1.7}}>Make yourself at home. This is your little corner of the cookbook — show off what you love cooking, share your creations, and make it yours.</p>
    {notice && <p role="status" style={{padding:12,borderRadius:10,background:'#211719',color:'#f4c8b7'}}>{notice}</p>}
    <form onSubmit={save} style={{display:'grid',gap:18}}>
      <section style={{border:'1px solid #49302e',borderRadius:18,overflow:'hidden',background:'#100e10'}}>
        <div style={{height:190,background:'#251719',display:'grid',placeItems:'center',position:'relative'}}>
          {preview ? <img src={preview} alt="Private preview of your uploaded kitchen banner" style={{width:'100%',height:'100%',objectFit:'cover'}}/> : <div style={{textAlign:'center',padding:20,color:'#c9b8b0'}}><div style={{fontSize:38}}>🍲</div><b>YOUR KITCHEN BANNER</b><p style={{marginBottom:0}}>Add a photo of food, ingredients or a dish you’ve made</p></div>}
        </div>
        <div style={{padding:16}}><label style={{fontWeight:800}}>Upload your kitchen banner<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseBanner(e.target.files?.[0])} style={{display:'block',marginTop:10,maxWidth:'100%'}}/></label><small style={{display:'block',color:'#c8b9b1',marginTop:9,lineHeight:1.5}}>JPG, PNG or WebP · maximum 5 MB. Banners stay private until reviewed. Only food-related images may be approved; people, pets, logos and unrelated pictures are not allowed.</small>{profile?.banner_moderation_status === 'pending' && <p style={{color:'#f0c78b',fontWeight:700}}>Banner review pending</p>}{profile?.banner_moderation_status === 'rejected' && <p style={{color:'#ff9a9a'}}>The previous banner was not approved. Please upload a food-only image.</p>}</div>
      </section>
      <label>Your name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} style={field} maxLength={60} placeholder="The name you want visitors to see"/></label>
      <label>Your kitchen name<input value={kitchenName} onChange={e=>setKitchenName(e.target.value)} style={field} maxLength={60} placeholder="e.g. Red's Kitchen"/></label>
      <label>Your public handle<input value={handle} onChange={e=>setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,''))} style={field} maxLength={24} placeholder="yourname"/></label>
      <label>About your kitchen<textarea value={bio} onChange={e=>setBio(e.target.value)} style={{...field,minHeight:110,resize:'vertical'}} maxLength={500} placeholder="What do you love cooking? What can people expect to find here?"/></label>
      <button type="submit" disabled={busy} style={{...button,opacity:busy?.65:1}}>{busy ? 'SAVING…' : 'SAVE MY KITCHEN'}</button>
    </form>
  </main>;
}
