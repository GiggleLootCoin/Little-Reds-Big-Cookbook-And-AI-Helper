import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';

type Dish = { id:string; author_name:string; title:string; story:string; recipe:any; image_path:string|null; created_at:string; hearts?:number };
type Stats = { visits:number; users:number; actions:number; recipes_saved:number; community_hearts:number; dishes_shared:number };
const zero:Stats={visits:0,users:0,actions:0,recipes_saved:0,community_hearts:0,dishes_shared:0};
function visitorId(){
  try { let id=localStorage.getItem('little-red-community-visitor-v1'); if(!id){id='visitor-'+crypto.randomUUID();localStorage.setItem('little-red-community-visitor-v1',id);} return id; }
  catch { return 'visitor-'+Math.random().toString(36).slice(2)+Date.now(); }
}
export function CommunityStatsStrip({onlineNow=0}:{onlineNow?:number}){
 const [stats,setStats]=useState<Stats>(zero);
 const [loved,setLoved]=useState(()=>{try{return localStorage.getItem('little-red-cookbook-loved-v1')==='yes';}catch{return false;}});
 const [saving,setSaving]=useState(false);
 useEffect(()=>{let alive=true;const refresh=()=>{Promise.all([supabase.rpc('cookbook_community_stats'),supabase.rpc('cookbook_register_user',{p_visitor_id:visitorId()})]).then(([summary,registered])=>{if(!alive)return;if(!summary.error)setStats(current=>({...current,...summary.data}));if(!registered.error)setStats(current=>({...current,users:Number(registered.data)||0}));});};void refresh();const timer=window.setInterval(refresh,30000);return()=>{alive=false;window.clearInterval(timer);};},[]);
 const love=async()=>{
  if(loved||saving)return;
  setLoved(true);setSaving(true);
  try{localStorage.setItem('little-red-cookbook-loved-v1','yes');}catch{}
  setStats(current=>({...current,community_hearts:current.community_hearts+1}));
  const {error}=await supabase.rpc('cookbook_increment_community_counter',{p_key:'community_hearts'});
  if(error){setStats(current=>({...current,community_hearts:Math.max(0,current.community_hearts-1)}));setLoved(false);try{localStorage.removeItem('little-red-cookbook-loved-v1');}catch{}}
  setSaving(false);
 };
 return <section className="community-stats-wrap" aria-label="Cookbook views and love">
  <div className="community-stats-heading"><span>A LITTLE KITCHEN, A LOT OF LOVE</span></div>
  <div className="community-stats-grid community-stats-three">
   <article className="community-stat community-cooks-stat">
    <div className="community-cooks-lineart" aria-hidden="true">
     <svg viewBox="0 0 104 54" role="img">
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
       <path d="M8 19c-5-1-5-8 1-9 0-7 11-9 14-2 5-4 12 0 11 6 5 3 3 10-3 10H10c-4 0-5-3-2-5Z M10 24l2 11q10 7 20 0l2-11 M13 39q8-4 16 0l5 12H8Z"/>
       <path d="M16 27q4 3 8 0 M17.5 31a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M23.5 31a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M18 35q4 3 8 0 M13 39l-3 12 M29 39l4 12"/>
       <path d="M59 19c-5-1-5-8 1-9 0-7 11-9 14-2 5-4 12 0 11 6 5 3 3 10-3 10H61c-4 0-5-3-2-5Z M61 24l2 11q10 7 20 0l2-11 M64 39q8-4 16 0l5 12H59Z"/>
       <path d="M64 27q5 4 10 0 M65.5 31a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M72.5 31a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M67 35q4 3 8 0 M63 39l-4 12 M81 39l4 12"/>
       <path d="M62 26q-7 3-7 13 M82 26q7 3 7 13"/>
      </g>
     </svg>
    </div>
    <b>COOKS IN THIS KITCHEN</b><strong>{Number(stats.users||0).toLocaleString()}</strong><small>A growing kitchen community</small>
   </article>
   <article className="community-stat"><b>VISITORS</b><strong>{Number(stats.visits||0).toLocaleString()}</strong><small>Visits to the cookbook</small></article>
   <article className="community-stat community-love-stat"><b>LOVE SHARED</b><button type="button" className={loved?'community-love-button is-loved':'community-love-button'} onClick={()=>void love()} disabled={loved||saving} aria-pressed={loved} aria-label={loved?'You have shared love':'Share some love'}>{loved?'♥':'♡'}</button><strong>{Number(stats.community_hearts||0).toLocaleString()}</strong><small>{loved?'Thanks for sharing the love!':'Tap the heart to share some love'}</small></article>
  </div>
 </section>;
}
export function CommunityHub({onlineNow=0,freeNote=''}:{onlineNow?:number;freeNote?:string}){
 const [dishes,setDishes]=useState<Dish[]>([]);
 const [name,setName]=useState(()=>{try{return localStorage.getItem('little-red-community-name-v1')||'';}catch{return '';}});
 const [title,setTitle]=useState(''); const [story,setStory]=useState(''); const [photo,setPhoto]=useState<File|null>(null);
 const [busy,setBusy]=useState(false); const [notice,setNotice]=useState(''); const [stats,setStats]=useState<Stats>(zero);
 const [visitor]=useState(visitorId);
 const load=async()=>{
  const [{data:rows},{data:counts},{data:summary}]=await Promise.all([
   supabase.from('community_dishes').select('id,author_name,title,story,recipe,image_path,created_at').order('created_at',{ascending:false}).limit(40),
   supabase.from('community_dish_hearts').select('dish_id'),
   supabase.rpc('cookbook_community_stats')
  ]);
  const heartMap:Record<string,number>={};(counts||[]).forEach((h:any)=>heartMap[h.dish_id]=(heartMap[h.dish_id]||0)+1);
  setDishes((rows||[]).map((d:any)=>({...d,hearts:heartMap[d.id]||0})));
  if(summary)setStats({...zero,...summary});
 };
 useEffect(()=>{void load();},[]);
 const share=async(e:any)=>{
  e.preventDefault();if(!title.trim()||!name.trim()){setNotice('Add your name and a dish title first.');return;}
  setBusy(true);setNotice('');
  try{
   let image_path:string|null=null;
   if(photo){
    if(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024)throw new Error('Choose a JPG, PNG or WebP photo under 5 MB.');
    const ext=photo.type==='image/png'?'png':photo.type==='image/webp'?'webp':'jpg';
    image_path=visitor+'/'+crypto.randomUUID()+'.'+ext;
    const upload=await supabase.storage.from('community-dishes').upload(image_path,photo,{contentType:photo.type,upsert:false});
    if(upload.error)throw upload.error;
   }
   const result=await supabase.from('community_dishes').insert({author_id:visitor,author_name:name.trim().slice(0,48),title:title.trim().slice(0,100),story:story.trim().slice(0,1200),recipe:{},image_path});
   if(result.error)throw result.error;
   await supabase.rpc('cookbook_increment_community_counter',{p_key:'dishes_shared'});
   try{localStorage.setItem('little-red-community-name-v1',name.trim());}catch{}
   setTitle('');setStory('');setPhoto(null);setNotice('Your dish has been shared with the community.');await load();
  }catch(err:any){setNotice(err?.message||'Your dish could not be shared. Please try again.');}
  finally{setBusy(false);}
 };
 const heart=async(id:string)=>{
  const {error}=await supabase.from('community_dish_hearts').insert({dish_id:id,visitor_id:visitor});
  if(error){setNotice(error.code==='23505'?'You have already sent this dish a heart.':'Could not add your heart just now.');return;}
  await supabase.rpc('cookbook_increment_community_counter',{p_key:'community_hearts'});await load();
 };
 const milestones=[{n:100,label:'First 100 visits'},{n:500,label:'500 visits'},{n:1000,label:'1,000 visits'},{n:100,kind:'dishes_shared',label:'100 dishes shared'},{n:500,kind:'community_hearts',label:'500 community hearts'}];
 return <main className="content community-page">
  <header className="community-hero"><small>FROM YOUR KITCHEN TO THE COMMUNITY</small><h1>A community with<br/><em>a little heart.</em></h1><p>Share what you have cooked, celebrate other people’s creations and help this welcoming kitchen grow.</p>{freeNote&&<p>{freeNote}</p>}</header>
  <CommunityStatsStrip onlineNow={onlineNow}/>
  <section className="community-milestones"><small>EVERY LITTLE MILESTONE MATTERS</small><h2>Community milestones</h2><div className="community-milestone-grid">{milestones.map(m=>{const value=m.kind?Number((stats as any)[m.kind]||0):stats.visits;return <article key={m.label}><span>♥</span><b>{m.label}</b><small>{Math.min(100,Math.round(value/m.n*100))}% of the way</small><div><i style={{width:Math.min(100,value/m.n*100)+'%'}}/></div><small>{value.toLocaleString()} / {m.n.toLocaleString()}</small></article>})}</div></section>
  <section className="community-share"><small>SHARE WHAT’S COOKING</small><h2>Share a dish from your kitchen</h2><p>Post a photo and a few words. Please share only pictures you have permission to post, and avoid including private details.</p>
   <form onSubmit={share}><label>Your display name<input value={name} maxLength={48} onChange={e=>setName(e.target.value)} required placeholder="What name would you like displayed?"/></label><label>Dish name<input value={title} maxLength={100} onChange={e=>setTitle(e.target.value)} required placeholder="What did you make?"/></label><label>Your story or tip<textarea value={story} maxLength={1200} onChange={e=>setStory(e.target.value)} rows={3} placeholder="Share what you changed, loved or learned..."/></label><label className="community-photo-picker">Add a dish photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)}/><small>{photo?photo.name:'JPG, PNG or WebP · up to 5 MB'}</small></label><button className="redbtn" disabled={busy}>{busy?'SHARING…':'SHARE MY DISH ♥'}</button>{notice&&<p role="status">{notice}</p>}</form>
  </section>
  <section className="community-milestones community-creators"><small>GROWING THE TABLE</small><h2>Creator collections & partnerships</h2><p>Room for specialist collections, guest cooks and food creators to bring their own knowledge to the table. Any sponsored feature will be clearly labelled, and optional paid collections can sit alongside useful free recipes and tools.</p><a href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">Creator enquiries · LittleRedBigSmile ↗</a></section>
  <section className="community-feed"><div><small>MADE BY THE COMMUNITY</small><h2>From your kitchens</h2></div>{dishes.length?<div className="community-dish-grid">{dishes.map(d=>{const url=d.image_path?supabase.storage.from('community-dishes').getPublicUrl(d.image_path).data.publicUrl:'';return <article className="community-dish-card" key={d.id}>{url&&<img src={url} alt={d.title} loading="lazy"/>}<div><small>{new Date(d.created_at).toLocaleDateString()}</small><h3>{d.title}</h3><p>{d.story}</p><span>Shared by {d.author_name}</span><button type="button" onClick={()=>void heart(d.id)}>♥ SEND A HEART · {d.hearts||0}</button></div></article>})}</div>:<p>Be the first to share something from your kitchen.</p>}</section>
 </main>;
}
export function KitchenStudio({recipes,onOpenRecipe,onAsk}:{recipes:any[];onOpenRecipe:(r:any)=>void;onAsk:(q:string)=>void}){
 const [items,setItems]=useState('');const [servings,setServings]=useState(4);const [base,setBase]=useState(4);const [shopping,setShopping]=useState<string[]>([]);const [manual,setManual]=useState('');const [timerMinutes,setTimerMinutes]=useState(10);const [remaining,setRemaining]=useState(0);const [timerRunning,setTimerRunning]=useState(false);
 useEffect(()=>{if(!timerRunning)return;const id=window.setInterval(()=>setRemaining(v=>{if(v<=1){window.clearInterval(id);setTimerRunning(false);try{navigator.vibrate?.([250,100,250]);}catch{}return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[timerRunning]);
 const substitutions=[['No lemon','A little vinegar or lime juice'],['No cream','Milk with a little butter, or plain yoghurt where suitable'],['No egg for binding','Mashed potato, mashed beans or a suitable commercial egg replacer'],['No breadcrumbs','Crushed oats or finely crushed crackers'],['No fresh garlic','A smaller amount of garlic granules'],['No fresh herbs','Dried herbs; start with about one-third as much']];
 const scaled=useMemo(()=>Math.max(0.25,servings/base),[servings,base]);
 const matches=useMemo(()=>{const terms=items.toLowerCase().split(/[,\n]+/).map(x=>x.trim()).filter(Boolean);if(!terms.length)return[];return recipes.map(r=>({...r,matchCount:(r.tags||[]).concat((r.ingredients||[]).join(' ').toLowerCase().split(/[^a-z]+/)).filter((tag:string)=>terms.some(t=>tag.includes(t)||t.includes(tag))).length})).filter(r=>r.matchCount>0).sort((a,b)=>b.matchCount-a.matchCount).slice(0,8);},[items,recipes]);
 const timerLabel=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 return <main className="content kitchen-studio-page"><small>THE LITTLE RED KITCHEN INTELLIGENCE DESK</small><h1>Start with what<br/><em>you already have.</em></h1><p className="about-intro">A practical set of tools for making ingredients work harder. No rigid meal plan, no judgement and no need for a perfect pantry.</p>
 <section className="kitchen-tool-panel"><small>01 · WHAT’S IN YOUR KITCHEN?</small><h2>Find dishes from your ingredients</h2><textarea rows={3} value={items} onChange={e=>setItems(e.target.value)} placeholder="Potatoes, onions, eggs, spinach, chickpeas..."/>{matches.length>0&&<div className="kitchen-match-list">{matches.map(r=><article key={r.id} className="kitchen-match-row"><button type="button" onClick={()=>onOpenRecipe(r)}><b>{r.name}</b><span>{r.matchCount} ingredient matches · {r.time} min</span></button><button type="button" onClick={()=>setShopping(v=>Array.from(new Set([...v,...(r.ingredients||[])])))}>ADD INGREDIENTS TO LIST +</button></article>)}</div>}{items.trim()&&matches.length===0&&<p>No close match in the current recipe collection. Ask the AI Helper for fresh ideas.</p>}<button className="redbtn" type="button" onClick={()=>onAsk('Suggest several realistic meals using these ingredients: '+items+'. Include quantities, substitutions and clear steps.')}>ASK THE AI HELPER FOR MORE IDEAS</button></section>
 <section className="kitchen-tool-panel"><small>02 · SMART SUBSTITUTIONS</small><h2>Missing an ingredient?</h2><p>Match the job the ingredient does, then adjust to taste. These are starting points, not guaranteed one-for-one swaps.</p><div className="substitution-grid">{substitutions.map(([a,b])=><article key={a}><b>{a}</b><span>{b}</span></article>)}</div><button className="redbtn" type="button" onClick={()=>onAsk('Help me substitute an ingredient in a recipe. Ask me which ingredient is missing and what the recipe is, then suggest suitable alternatives and amounts.')}>ASK FOR A PERSONAL SUBSTITUTION</button></section>
 <section className="kitchen-tool-panel"><small>03 · QUANTITY CALCULATOR</small><h2>Scale a recipe</h2><div className="kitchen-calculator"><label>Original servings<input type="number" min="1" max="100" value={base} onChange={e=>setBase(Math.max(1,Number(e.target.value)||1))}/></label><label>New servings<input type="number" min="1" max="100" value={servings} onChange={e=>setServings(Math.max(1,Number(e.target.value)||1))}/></label><strong>Multiply quantities by {scaled.toFixed(2)}×</strong></div><p>Open any recipe and use its serving controls to see the ingredient quantities scaled individually.</p></section>
 <section className="kitchen-tool-panel"><small>04 · COOKING TIMER</small><h2>Keep an eye on the pan</h2><div className="kitchen-calculator"><label>Minutes<input type="number" min="1" max="240" value={timerMinutes} onChange={e=>setTimerMinutes(Math.max(1,Math.min(240,Number(e.target.value)||1)))}/></label><strong className="kitchen-timer-readout">{timerLabel}</strong></div><div className="kitchen-timer-actions"><button type="button" className="redbtn" onClick={()=>{if(!timerRunning){if(remaining===0)setRemaining(timerMinutes*60);setTimerRunning(true);}else setTimerRunning(false);}}>{timerRunning?"PAUSE TIMER":remaining>0?"RESUME TIMER":"START TIMER"}</button><button type="button" onClick={()=>{setTimerRunning(false);setRemaining(0);}}>RESET</button></div><p role="status">{remaining===0?timerMinutes+" minute timer ready. Keep this page open while it runs.":"Timer running. Keep this page open."}</p></section>
 <section className="kitchen-tool-panel"><small>05 · SMART SHOPPING LIST</small><h2>Build your shopping list</h2><form onSubmit={e=>{e.preventDefault();if(manual.trim())setShopping(v=>[...v,manual.trim()]);setManual('');}}><input value={manual} onChange={e=>setManual(e.target.value)} placeholder="Add an ingredient or item"/><button className="redbtn">ADD ITEM</button></form><div className="shopping-list">{shopping.map((item,i)=><label key={i}><input type="checkbox"/>{item}<button type="button" onClick={()=>setShopping(v=>v.filter((_,n)=>n!==i))}>REMOVE</button></label>)}</div><button type="button" onClick={()=>navigator.clipboard?.writeText(shopping.join('\n'))} disabled={!shopping.length}>COPY SHOPPING LIST</button></section>
 </main>;
}
