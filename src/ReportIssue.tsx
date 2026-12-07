import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { supabase } from './supabase';
export default function ReportIssue(){
 const [topic,setTopic]=useState('Website issue'),[name,setName]=useState(''),[message,setMessage]=useState(''),[reply,setReply]=useState('');
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(message.trim().length<8)return;setBusy(true);setNotice('');
  const {error}=await supabase.from('developer_messages').insert({sender_name:name.trim().slice(0,80)||'Community member',reply_email:reply.trim().slice(0,254),topic,message:message.trim().slice(0,5000)});
  if(error)setNotice('Your message could not be delivered just now. Please try again. '+error.message);
  else{setMessage('');setName('');setReply('');setNotice('Your private message has been delivered to the Developer. Thank you.');}
  setBusy(false);
 };
 const field:React.CSSProperties={width:'100%',boxSizing:'border-box',padding:14,borderRadius:12,border:'1px solid #57383a',background:'#171113',color:'#fff',font:'inherit'};
 return <main style={{maxWidth:760,margin:'0 auto',padding:'36px 18px 70px',color:'#f8eeee'}}>
  <header style={{textAlign:'center',marginBottom:28}}><Mail size={38} color="#e7a6a0"/><small style={{display:'block',letterSpacing:3,color:'#e7a6a0',fontWeight:800,marginTop:12}}>A DIRECT LINE TO THE DEVELOPER</small><h1 style={{fontSize:'clamp(2.3rem,7vw,4rem)',margin:'10px 0'}}>Report an Issue</h1><p style={{color:'#cdbfc0',lineHeight:1.7}}>Found a problem, have an idea, need to raise a concern, or simply want to get in touch? Send a private message directly to the Developer. Every message is considered individually, and the Developer personally decides how to handle it.</p></header>
  <form onSubmit={submit} style={{display:'grid',gap:15,padding:22,border:'1px solid #57383a',borderRadius:20,background:'linear-gradient(145deg,#241719,#120f11)'}}>
   <label style={{display:'grid',gap:7}}>What is this about?<select value={topic} onChange={e=>setTopic(e.target.value)} style={field}><option>Website issue</option><option>Recipe or cooking content</option><option>Community concern</option><option>Report a post or member</option><option>Suggestion or idea</option><option>Accessibility issue</option><option>Other message</option></select></label>
   <label style={{display:'grid',gap:7}}>Your message<textarea required minLength={8} maxLength={5000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Tell the Developer what happened or what you'd like to share…" style={{...field,minHeight:180,resize:'vertical'}}/></label>
   <label style={{display:'grid',gap:7}}>Your name or nickname (optional)<input value={name} maxLength={80} onChange={e=>setName(e.target.value)} placeholder="How should the Developer address you?" style={field}/></label>
   <label style={{display:'grid',gap:7}}>Your email (optional, if you'd like a reply)<input type="email" value={reply} onChange={e=>setReply(e.target.value)} placeholder="you@example.com" style={field}/></label>
   <button type="submit" disabled={busy||message.trim().length<8} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:9,border:0,borderRadius:999,padding:'14px 22px',fontWeight:900,cursor:'pointer',background:'#b52d3a',color:'#fff'}}><Send size={17}/>{busy?'SENDING…':'SEND PRIVATE MESSAGE'}</button>
   {notice&&<p role="status" style={{padding:12,borderRadius:10,background:'#211719',color:'#f4c8b7'}}>{notice}</p>}
   <p style={{fontSize:12,color:'#cdbfc0',lineHeight:1.6,margin:0}}>Your message is sent privately to the Developer's in-app moderation inbox. It is not published on the community wall. Please do not include passwords or sensitive personal information.</p>
  </form>
 </main>;
}
