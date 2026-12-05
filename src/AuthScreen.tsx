import { useState } from 'react';
import { supabase } from './supabase';

type Props = { user: any; onContinue: () => void };

export default function AuthScreen({ user, onContinue }: Props) {
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function checkPasswordAgainstBreaches(value: string) {
    const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
    const { data, error } = await supabase.functions.invoke('cookbook-ai', {
      body: { route: '/api/check-password', payload: { prefix: hash.slice(0, 5) } },
    });
    if (error || !data?.ok || !Array.isArray(data.rows)) throw new Error(data?.error || 'I could not complete the password safety check. Please try again.');
    const compromised = data.rows.some((row: string) => {
      const [suffix, count] = String(row).split(':');
      return suffix?.toUpperCase() === hash.slice(5) && Number(count) > 0;
    });
    if (compromised) throw new Error('This password appears in known data breaches. Please choose a different password.');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      if (mode === 'signup') {
        if (password.length < 12) throw new Error('Please use a password with at least 12 characters.');
        await checkPasswordAgainstBreaches(password);
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() }, emailRedirectTo: 'https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/' },
        });
        if (error) throw error;
        if (!data.session) setMessage('A warm welcome! I’m so glad you’re here. I created this cookbook myself, and I hope it makes cooking easier, more affordable and more enjoyable. Please check your inbox for the confirmation link, then return here to sign in.');
        else setMessage('Your account is ready.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setMessage('Signed in successfully.');
      }
    } catch (e: any) {
      setError(e?.message || 'I couldn’t complete that request. Please try again.');
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true); setError(''); setMessage('');
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
    setBusy(false);
  }

  return <main style={{minHeight:'100vh',padding:'28px 18px',boxSizing:'border-box',display:'grid',placeItems:'center',background:'radial-gradient(ellipse at 20% 10%,#301219,#08090b 65%)',color:'#f7eee9',fontFamily:'system-ui,sans-serif'}}>
    <section style={{width:'min(100%,440px)',boxSizing:'border-box',padding:26,border:'1px solid #63303b',borderTop:'4px solid #d64b55',borderRadius:18,background:'#151114',boxShadow:'0 22px 70px #0009'}}>
      <p style={{fontSize:11,letterSpacing:3,color:'#f18a91',fontWeight:800}}>LITTLE RED’S BIG COOKBOOK</p>
      <h1 style={{fontFamily:'Georgia,serif',fontWeight:400,fontSize:34,lineHeight:1.08,margin:'10px 0'}}>Your kitchen.<br/><em>Your account.</em></h1>
      {user ? <>
        <p style={{color:'#c9b9b6',lineHeight:1.6}}>You’re signed in as <b style={{color:'#fff',overflowWrap:'anywhere'}}>{user.email}</b>.</p>
        <button type="button" onClick={onContinue} style={primary}>CONTINUE TO THE COOKBOOK</button>
        <button type="button" disabled={busy} onClick={signOut} style={secondary}>{busy?'PLEASE WAIT…':'SIGN OUT'}</button>
      </> : <>
        <p style={{color:'#c9b9b6',lineHeight:1.6}}>Signing in is optional. The cookbook, Red’s AI Helper, hands-free voice and device-local recipe saves are available to guests without an account. Create an account only if you want to sign in; your locally saved items stay on this device.</p>
        <div style={{display:'flex',gap:8,margin:'18px 0'}}>
          <button type="button" onClick={()=>{setMode('signin');setError('');setMessage('');}} style={mode==='signin'?tabOn:tabOff}>SIGN IN</button>
          <button type="button" onClick={()=>{setMode('signup');setError('');setMessage('');}} style={mode==='signup'?tabOn:tabOff}>CREATE ACCOUNT</button>
        </div>
        <form onSubmit={submit} style={{display:'grid',gap:12}}>
          {mode==='signup' && <label style={fieldLabel}>Name<input value={displayName} onChange={e=>setDisplayName(e.target.value)} autoComplete="name" required style={field}/></label>}
          <label style={fieldLabel}>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required style={field}/></label>
          <label style={fieldLabel}>Password
            <span style={{position:'relative',display:'block'}}>
              <input type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode === 'signup' ? 12 : undefined} required style={{...field,paddingRight:54}}/>
              <button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} style={{position:'absolute',right:6,top:'50%',transform:'translateY(-50%)',border:0,background:'transparent',color:'#f18a91',padding:9,cursor:'pointer',fontSize:18,lineHeight:1}}>{showPassword?'◉':'◉'}</button>
            </span>
          </label>
          <button type="submit" disabled={busy} style={{...primary,opacity:busy ? 0.65 : 1}}>{busy?'PLEASE WAIT…':mode==='signup'?'CREATE MY ACCOUNT':'SIGN IN SECURELY'}</button>
        </form>
      </>}
      {message && <p role="status" style={{color:'#a8e2b5',lineHeight:1.5}}>{message}</p>}
      {error && <p role="alert" style={{color:'#ff9da5',lineHeight:1.5}}>{error}</p>}
      <button type="button" onClick={onContinue} style={{...secondary,marginTop:12}}>BACK TO PUBLIC COOKBOOK</button>
      <p style={{fontSize:11,color:'#96878a',lineHeight:1.5,marginTop:18}}>For new accounts, a partial password hash is checked against a public breach list. Your password itself is not sent to that breach-check service or displayed in your cookbook profile.</p>
    </section>
  </main>;
}

const primary: React.CSSProperties = {width:'100%',padding:'13px 16px',border:0,borderRadius:9,background:'linear-gradient(110deg,#9f263c,#e0525b)',color:'#fff',fontWeight:800,letterSpacing:1,cursor:'pointer'};
const secondary: React.CSSProperties = {width:'100%',padding:'12px 16px',border:'1px solid #69404a',borderRadius:9,background:'transparent',color:'#f4e8e6',fontWeight:700,cursor:'pointer'};
const tabOn: React.CSSProperties = {flex:1,padding:11,border:'1px solid #c84c5b',borderRadius:8,background:'#55202b',color:'#fff',fontWeight:800};
const tabOff: React.CSSProperties = {flex:1,padding:11,border:'1px solid #49323a',borderRadius:8,background:'transparent',color:'#c9b9b6',fontWeight:700};
const fieldLabel: React.CSSProperties = {display:'grid',gap:6,fontSize:13,fontWeight:700,color:'#e9d9d8'};
const field: React.CSSProperties = {width:'100%',boxSizing:'border-box',padding:13,border:'1px solid #60404a',borderRadius:8,background:'#09090c',color:'#fff',font:'inherit'};
