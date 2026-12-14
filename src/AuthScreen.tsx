import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { api } from './platform';

type Props = { user: any; onContinue: () => void };
const AVATAR_BUCKET = 'cookbook-avatars';
const USERNAME_RULE = /^[A-Za-z0-9_]{3,20}$/;
const BIRTHDAY_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'].map((label,index)=>({label,value:String(index+1)}));

async function isCompromisedPassword(value: string): Promise<boolean> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure password checking is not available in this browser. Please use a supported browser.');
  }
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);
  const { data } = await api.post('/api/check-password', { prefix });
  if (data?.ok !== true || !Array.isArray(data.rows)) {
    throw new Error('The password safety check could not be completed. Please try again.');
  }
  return data.rows.some((row: unknown) => String(row).trim().split(':')[0].toUpperCase() === suffix);
}


export default function AuthScreen({ user, onContinue }: Props) {
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [ageEligibility, setAgeEligibility] = useState('');
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [birthdayMonth, setBirthdayMonth] = useState('');
  const [birthdayDay, setBirthdayDay] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarPath, setAvatarPath] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(() => new URLSearchParams(window.location.hash.replace(/^#/, '')).get('type') === 'recovery');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    setProfileLoading(true);
    setEmail(user.email || '');
    setDisplayName(String(user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || ''));
    setUsername(String(user.user_metadata?.username || ''));
    const optedIn = user.user_metadata?.email_opt_in === true || user.user_metadata?.email_opt_in === 'true';
    setEmailOptIn(optedIn);
    setBirthdayMonth(optedIn ? String(user.user_metadata?.birthday_month || '') : '');
    setBirthdayDay(optedIn ? String(user.user_metadata?.birthday_day || '') : '');
    setAvatarUrl('');
    setAvatarPath('');
    void (async () => {
      try {
        const { data, error: loadError } = await supabase.from('profiles')
          .select('username, avatar_url').eq('id', user.id).maybeSingle();
        if (!active) return;
        if (loadError) {
          setError('I could not load your account profile. Please try again.');
          return;
        }
        if (data) {
          setUsername(data.username || '');
          const path = data.avatar_url || '';
          setAvatarPath(path);
          if (path) {
            const { data: signed } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path, 604800);
            if (active) setAvatarUrl(signed?.signedUrl || '');
          }
        }
      } catch {
        if (active) setError('I could not load your account profile. Please try again.');
      } finally {
        if (active) setProfileLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user?.id]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      if (mode === 'signup') {
        if (ageEligibility === 'under13') throw new Error('Account creation is not available to children under 13. Please do not submit personal information.');
        if (ageEligibility !== '13plus') throw new Error('Please complete the age check before creating an account.');
        if (!USERNAME_RULE.test(username.trim())) throw new Error('Choose a username of 3–20 characters using letters, numbers or underscores.');
        if (password.length < 8) throw new Error('Choose a password with at least 8 characters.');
        setMessage('Checking this password against known breaches without sending the password itself…');
        if (await isCompromisedPassword(password)) throw new Error('This password has appeared in known data breaches. Please choose a different password.');
        setMessage('Password safety check passed. Creating your account…');
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: { display_name: displayName.trim(), username: username.trim(), email_opt_in: emailOptIn, birthday_month: emailOptIn ? (birthdayMonth || null) : null, birthday_day: emailOptIn ? (birthdayDay || null) : null },
            emailRedirectTo: 'https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/',
          },
        });
        if (error) throw error;
        if (!data.session) setMessage('Your account has been created. Check your inbox for the confirmation link, then return here and sign in. Your username will be ready in your account profile.');
        else setMessage('Your account is ready. You can now finish setting up your profile.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setMessage('Signed in successfully.');
      }
    } catch (e: any) {
      setError(e?.message || 'I couldn’t complete that request. Please try again.');
    } finally { setBusy(false); }
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!user?.id) return;
    const cleanUsername = username.trim();
    if (!USERNAME_RULE.test(cleanUsername)) {
      setError('Choose a username of 3–20 characters using letters, numbers or underscores.');
      return;
    }
    if (selectedAvatar && !['image/jpeg', 'image/png', 'image/webp'].includes(selectedAvatar.type)) {
      setError('Please choose a JPG, PNG or WebP picture.');
      return;
    }
    if (selectedAvatar && selectedAvatar.size > 2 * 1024 * 1024) {
      setError('That picture is larger than 2 MB. Choose a smaller image.');
      return;
    }

    setProfileBusy(true); setError(''); setMessage('');
    let uploadedPath = '';
    let metadataSaveFailed = false;
    try {
      let nextAvatarPath = avatarRemoved ? null : (avatarPath || null);
      if (selectedAvatar) {
        const extension = selectedAvatar.type === 'image/png' ? 'png' : selectedAvatar.type === 'image/webp' ? 'webp' : 'jpg';
        uploadedPath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
        const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(uploadedPath, selectedAvatar, {
          contentType: selectedAvatar.type,
          cacheControl: '3600',
          upsert: false,
        });
        if (uploadError) throw uploadError;
        nextAvatarPath = uploadedPath;
      }

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        username: cleanUsername,
        avatar_url: nextAvatarPath,
      }, { onConflict: 'id' });
      if (profileError) throw profileError;

      const { error: metadataError } = await supabase.auth.updateUser({
        data: { username: cleanUsername, display_name: displayName.trim(), avatar_url: nextAvatarPath, email_opt_in: emailOptIn, birthday_month: emailOptIn ? (birthdayMonth || null) : null, birthday_day: emailOptIn ? (birthdayDay || null) : null },
      });
      if (metadataError) { metadataSaveFailed = true; console.warn('Profile saved, but auth metadata did not refresh:', metadataError.message); }

      if ((avatarRemoved || selectedAvatar) && avatarPath) await supabase.storage.from(AVATAR_BUCKET).remove([avatarPath]);
      setAvatarPath(nextAvatarPath || '');
      if (nextAvatarPath) {
        const { data: signed } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(nextAvatarPath, 604800);
        setAvatarUrl(signed?.signedUrl || '');
      } else setAvatarUrl('');
      setAvatarPreview('');
      setSelectedAvatar(null);
      setAvatarRemoved(false);
      setMessage(metadataSaveFailed ? 'Your profile was saved, but your email preference could not be updated. Please save again.' : 'Your profile has been saved.');
    } catch (e: any) {
      if (uploadedPath) await supabase.storage.from(AVATAR_BUCKET).remove([uploadedPath]);
      if (e?.code === '23505') setError('That username is already taken. Try another one.');
      else setError(e?.message || 'Your profile could not be saved. Please try again.');
    } finally { setProfileBusy(false); }
  }

  async function sendPasswordReset(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: 'https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/',
      });
      if (error) throw error;
      setMessage('Password reset instructions have been sent if that email belongs to an account. Check your inbox.');
    } catch (e: any) { setError(e?.message || 'The reset email could not be sent. Please try again.'); }
    finally { setBusy(false); }
  }

  async function updatePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (newPassword.length < 8) throw new Error('Choose a password with at least 8 characters.');
      if (await isCompromisedPassword(newPassword)) throw new Error('This password has appeared in known data breaches. Please choose a different password.');
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setRecoveryMode(false);
      window.history.replaceState({}, document.title, window.location.pathname);
      setMessage('Your password has been changed. You are signed in.');
    } catch (e: any) { setError(e?.message || 'Your password could not be changed. Please try again.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setMessage('You have been signed out safely.');
    } catch (e: any) {
      setError(e?.message || 'I could not sign you out. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function chooseAvatar(file?: File) {
    setError(''); setMessage('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose a JPG, PNG or WebP picture.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('That picture is larger than 2 MB. Choose a smaller image.');
      return;
    }
    setSelectedAvatar(file);
    setAvatarRemoved(false);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  const visibleAvatar = avatarPreview || (avatarRemoved ? '' : avatarUrl);

  return <main className="auth-screen" style={{minHeight:'100svh',padding:'max(24px, env(safe-area-inset-top)) 18px max(24px, env(safe-area-inset-bottom))',boxSizing:'border-box',display:'grid',placeItems:'start center',overflowY:'auto',background:'radial-gradient(ellipse at 20% 10%,#301219,#08090b 65%)',color:'#f7eee9',fontFamily:'system-ui,sans-serif'}}>
    <section className="auth-card" style={{width:'min(100%,480px)',boxSizing:'border-box',padding:26,border:'1px solid #63303b',borderTop:'4px solid #d64b55',borderRadius:18,background:'#151114',boxShadow:'0 22px 70px #0009'}}>
      <p style={{fontSize:11,letterSpacing:3,color:'#f18a91',fontWeight:800}}>LITTLE RED’S BIG COOKBOOK</p>
      <p style={{fontSize:10,letterSpacing:1.5,color:'#d9a2a8',fontWeight:700,margin:'-4px 0 10px'}}>CREATED BY LittleRedBigSmile aka Red</p>
      <h1 style={{fontFamily:'Georgia,serif',fontWeight:400,fontSize:34,lineHeight:1.08,margin:'10px 0'}}>Your kitchen.<br/><em>Your account.</em></h1>
      {recoveryMode ? <>
        <p style={copy}>Choose a new password for your cookbook account.</p>
        <form onSubmit={updatePassword} style={formStyle}>
          <label style={fieldLabel}>New password<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password" minLength={8} required style={field}/></label>
          <button type="submit" disabled={busy} style={primary}>{busy?'PLEASE WAIT…':'SAVE NEW PASSWORD'}</button>
        </form>
      </> : user ? <>
        <p style={copy}>Manage your account details. Your email and profile picture are private. Your username is yours to change.</p>
        {profileLoading ? <p style={copy}>Loading your profile…</p> : <form onSubmit={saveProfile} style={formStyle}>
          <div style={{display:'grid',justifyItems:'center',gap:10,margin:'4px 0 12px'}}>
            {visibleAvatar ? <img src={visibleAvatar} alt="Your profile" style={{width:112,height:112,borderRadius:'50%',objectFit:'cover',border:'3px solid #b94b5a',background:'#09090c'}}/> : <div aria-label="No profile picture selected" style={{width:112,height:112,borderRadius:'50%',display:'grid',placeItems:'center',border:'2px dashed #85505a',background:'#09090c',color:'#f18a91',fontSize:42}}>＋</div>}
            <label style={uploadLabel}>CHOOSE PROFILE PICTURE<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseAvatar(e.target.files?.[0])} style={{display:'none'}}/></label>
            {(avatarPath || avatarUrl || selectedAvatar) && <button type="button" onClick={()=>{setSelectedAvatar(null);setAvatarPreview('');setAvatarRemoved(true);}} style={textButton}>REMOVE PICTURE</button>}
            <small style={{color:'#a99598'}}>JPG, PNG or WebP · up to 2 MB · visible only to you</small>
          </div>
          <label style={fieldLabel}>Display name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} maxLength={50} autoComplete="name" style={field}/></label>
          <label style={fieldLabel}>Username<input value={username} onChange={e=>setUsername(e.target.value)} minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" autoCapitalize="none" autoCorrect="off" required style={field}/><small style={{color:'#a99598',fontWeight:400}}>3–20 letters, numbers or underscores. Each username is unique.</small></label>
          <label style={fieldLabel}>Email address<input value={user.email || ''} readOnly style={{...field,opacity:.7}}/></label>
          <label style={{display:'flex',alignItems:'flex-start',gap:10,color:'#eadbdd',fontSize:13,lineHeight:1.5}}><input type="checkbox" checked={emailOptIn} onChange={e=>setEmailOptIn(e.target.checked)} style={{width:18,height:18,marginTop:2,accentColor:'#c92e35',flexShrink:0}}/><span><b>Optional email updates</b><small style={{display:'block',color:'#a99598',fontWeight:400}}>Receive occasional welcome notes, important updates, special announcements, birthday greetings and app-milestone thank-yous. You can switch this off anytime.</small></span></label>
{emailOptIn && <div style={{display:'grid',gap:8,padding:'10px 12px',border:'1px solid #4c272d',borderRadius:10,background:'#110b0d'}}>
              <b style={{fontSize:13,color:'#eadbdd'}}>Birthday card (optional)</b>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                <label style={fieldLabel}>Month<select value={birthdayMonth} onChange={e=>{const value=e.target.value;setBirthdayMonth(value);if(!value||(birthdayDay&&Number(birthdayDay)>new Date(2024,Number(value),0).getDate()))setBirthdayDay('');}} style={field}><option value="">Choose month</option>{BIRTHDAY_MONTHS.map(month=><option key={month.value} value={month.value}>{month.label}</option>)}</select></label>
                <label style={fieldLabel}>Day<select value={birthdayDay} onChange={e=>setBirthdayDay(e.target.value)} disabled={!birthdayMonth} style={{...field,opacity:birthdayMonth?1:0.55}}><option value="">Choose day</option>{Array.from({length:birthdayMonth?new Date(2024,Number(birthdayMonth),0).getDate():31},(_,index)=>index+1).map(day=><option key={day} value={String(day)}>{day}</option>)}</select></label>
              </div>
              <small style={{color:'#a99598'}}>Only the month and day are saved. No birth year is collected.</small>
            </div>}
          <button type="submit" disabled={profileBusy} style={{...primary,opacity:profileBusy ? 0.65 : 1}}>{profileBusy?'SAVING…':'SAVE MY PROFILE'}</button>
        </form>}
        <button type="button" onClick={onContinue} style={primary}>CONTINUE TO THE COOKBOOK</button>
        <button type="button" disabled={busy} onClick={signOut} style={secondary}>{busy?'PLEASE WAIT…':'SIGN OUT'}</button>
      </> : forgotMode ? <>
        <p style={copy}>Enter the email address for your account and a password reset link will be sent to that address.</p>
        <form onSubmit={sendPasswordReset} style={formStyle}>
          <label style={fieldLabel}>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required style={field}/></label>
          <button type="submit" disabled={busy} style={primary}>{busy?'SENDING…':'SEND RESET LINK'}</button>
        </form>
        <button type="button" onClick={()=>{setForgotMode(false);setError('');setMessage('');}} style={secondary}>BACK TO SIGN IN</button>
      </> : <>
        <p style={copy}>Signing in is optional. Everyone can browse the cookbook and use the guest features. A cook account gives you a personal profile with a changeable username and picture.</p>
        <div style={{display:'flex',gap:8,margin:'18px 0'}}>
          <button type="button" onClick={()=>{setMode('signin');setError('');setMessage('');}} style={mode==='signin'?tabOn:tabOff}>SIGN IN</button>
          <button type="button" onClick={()=>{setMode('signup');setError('');setMessage('');}} style={mode==='signup'?tabOn:tabOff}>CREATE ACCOUNT</button>
        </div>
        <form onSubmit={submit} style={formStyle}>
          {mode==='signup' && <>
            <label style={fieldLabel}>Age check<select value={ageEligibility} onChange={e=>setAgeEligibility(e.target.value)} required style={field}><option value="">Choose your age group</option><option value="under13">Under 13</option><option value="13plus">13 or older</option></select><small style={{color:'#a99598',fontWeight:400}}>Accounts are not available to children under 13. You must also meet any higher minimum age required by the law where you live. This age check does not request your full date of birth.</small></label>
            <label style={fieldLabel}>Display name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} autoComplete="name" maxLength={50} required style={field}/></label>
            <label style={fieldLabel}>Choose a username<input value={username} onChange={e=>setUsername(e.target.value)} minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" autoCapitalize="none" autoCorrect="off" required style={field}/><small style={{color:'#a99598',fontWeight:400}}>3–20 letters, numbers or underscores.</small></label>
            <label style={{display:'flex',alignItems:'flex-start',gap:10,color:'#eadbdd',fontSize:13,lineHeight:1.5}}><input type="checkbox" checked={emailOptIn} onChange={e=>setEmailOptIn(e.target.checked)} style={{width:18,height:18,marginTop:2,accentColor:'#c92e35',flexShrink:0}}/><span><b>Optional email updates</b><small style={{display:'block',color:'#a99598',fontWeight:400}}>Yes, send me occasional welcome notes, important updates, special announcements, birthday greetings and app-milestone thank-yous from Red at Little Red's Big Cookbook And AI Helper. No spam. You can change this anytime.</small></span></label>
{emailOptIn && <div style={{display:'grid',gap:8,padding:'10px 12px',border:'1px solid #4c272d',borderRadius:10,background:'#110b0d'}}>
              <b style={{fontSize:13,color:'#eadbdd'}}>Birthday card (optional)</b>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                <label style={fieldLabel}>Month<select value={birthdayMonth} onChange={e=>{const value=e.target.value;setBirthdayMonth(value);if(!value||(birthdayDay&&Number(birthdayDay)>new Date(2024,Number(value),0).getDate()))setBirthdayDay('');}} style={field}><option value="">Choose month</option>{BIRTHDAY_MONTHS.map(month=><option key={month.value} value={month.value}>{month.label}</option>)}</select></label>
                <label style={fieldLabel}>Day<select value={birthdayDay} onChange={e=>setBirthdayDay(e.target.value)} disabled={!birthdayMonth} style={{...field,opacity:birthdayMonth?1:0.55}}><option value="">Choose day</option>{Array.from({length:birthdayMonth?new Date(2024,Number(birthdayMonth),0).getDate():31},(_,index)=>index+1).map(day=><option key={day} value={String(day)}>{day}</option>)}</select></label>
              </div>
              <small style={{color:'#a99598'}}>Only the month and day are saved. No birth year is collected.</small>
            </div>}
          </>}
          <label style={fieldLabel}>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required style={field}/></label>
          <label style={fieldLabel}>Password
            <span style={{position:'relative',display:'block'}}>
              <input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode==='signup'?8:undefined} required style={{...field,paddingRight:54}}/>
              <button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} style={{position:'absolute',right:6,top:'50%',transform:'translateY(-50%)',border:0,background:'transparent',color:'#f18a91',padding:9,cursor:'pointer',fontSize:18,lineHeight:1}}>◉</button>
            </span>
          </label>
          <button type="submit" disabled={busy} style={{...primary,opacity:busy?0.65:1}}>{busy?'PLEASE WAIT…':mode==='signup'?'CREATE MY ACCOUNT':'SIGN IN SECURELY'}</button>
        </form>
        {mode==='signin' && <button type="button" onClick={()=>{setForgotMode(true);setError('');setMessage('');}} style={textButton}>FORGOT YOUR PASSWORD?</button>}
      </>}
      {message && <p role="status" style={{color:'#a8e2b5',lineHeight:1.5}}>{message}</p>}
      {error && <p role="alert" style={{color:'#ff9da5',lineHeight:1.5,overflowWrap:'anywhere'}}>{error}</p>}
      <button type="button" onClick={onContinue} style={{...secondary,marginTop:12}}>{!user && !recoveryMode ? 'CONTINUE AS GUEST' : 'BACK TO PUBLIC COOKBOOK'}</button>
      {!user && !recoveryMode && !forgotMode && <p style={{fontSize:11,color:'#96878a',lineHeight:1.5,marginTop:18}}>Choose a strong, unique password of at least 8 characters. New and reset passwords are checked against known breaches using a privacy-preserving hash prefix; the password itself is never sent to the check service.</p>}
    </section>
  </main>;
}

const copy: React.CSSProperties = {color:'#c9b9b6',lineHeight:1.6};
const formStyle: React.CSSProperties = {display:'grid',gap:12,margin:'16px 0'};
const primary: React.CSSProperties = {width:'100%',padding:'13px 16px',border:0,borderRadius:9,background:'linear-gradient(110deg,#9f263c,#e0525b)',color:'#fff',fontWeight:800,letterSpacing:1,cursor:'pointer',marginTop:8};
const secondary: React.CSSProperties = {width:'100%',padding:'12px 16px',border:'1px solid #69404a',borderRadius:9,background:'transparent',color:'#f4e8e6',fontWeight:700,cursor:'pointer',marginTop:9};
const tabOn: React.CSSProperties = {flex:1,padding:11,border:'1px solid #c84c5b',borderRadius:8,background:'#55202b',color:'#fff',fontWeight:800};
const tabOff: React.CSSProperties = {flex:1,padding:11,border:'1px solid #49323a',borderRadius:8,background:'transparent',color:'#c9b9b6',fontWeight:700};
const fieldLabel: React.CSSProperties = {display:'grid',gap:6,fontSize:13,fontWeight:700,color:'#e9d9d8'};
const field: React.CSSProperties = {width:'100%',boxSizing:'border-box',padding:13,border:'1px solid #60404a',borderRadius:8,background:'#09090c',color:'#fff',font:'inherit'};
const uploadLabel: React.CSSProperties = {display:'inline-flex',alignItems:'center',justifyContent:'center',padding:'11px 16px',border:'1px solid #a74a59',borderRadius:8,color:'#ffdfe1',fontSize:11,fontWeight:800,letterSpacing:.6,cursor:'pointer'};
const textButton: React.CSSProperties = {border:0,background:'transparent',color:'#f18a91',fontSize:11,fontWeight:800,letterSpacing:.5,padding:9,cursor:'pointer'};
