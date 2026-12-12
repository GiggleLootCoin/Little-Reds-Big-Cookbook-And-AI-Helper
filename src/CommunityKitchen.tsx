import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { foodImage } from './food-images';

type Dish = { id:string; author_name:string; title:string; story:string; recipe:any; image_path:string|null; image_url?:string|null; created_at:string; hearts?:number };
type Stats = { visits:number; registered_members:number; guests:number; actions:number; recipes_saved:number; community_hearts:number; dishes_shared:number; show_love:number };
const zero:Stats={visits:0,registered_members:0,guests:0,actions:0,recipes_saved:0,community_hearts:0,dishes_shared:0,show_love:0};
const PUBLIC_LAUNCH_DATE = Date.UTC(2026, 11, 7);
function publicDays(){return Math.max(1,Math.floor((Date.now()-PUBLIC_LAUNCH_DATE)/86400000)+1);}
function visitorId(){
  try { let id=localStorage.getItem('little-red-community-visitor-v1'); if(!id){id='visitor-'+crypto.randomUUID();localStorage.setItem('little-red-community-visitor-v1',id);} return id; }
  catch { return 'visitor-'+Math.random().toString(36).slice(2)+Date.now(); }
}
export function CommunityStatsStrip({onlineNow=0}:{onlineNow?:number}){
 const [stats,setStats]=useState<Stats>(zero);
 const [loved,setLoved]=useState(false);
 const [loveIdentity,setLoveIdentity]=useState('guest-'+visitorId());
 const [saving,setSaving]=useState(false);
 const [days,setDays]=useState(publicDays);
 useEffect(()=>{const timer=window.setInterval(()=>setDays(publicDays()),60*60*1000);return()=>window.clearInterval(timer);},[]);
 useEffect(()=>{
  let alive=true;
  const refresh=async(register=false)=>{
   if(register)await supabase.rpc('cookbook_register_user',{p_visitor_id:visitorId()});
   const [summary,audience]=await Promise.all([supabase.rpc('cookbook_community_stats'),supabase.rpc('cookbook_audience_stats')]);
   if(!alive)return;
   if(!summary.error||!audience.error)setStats(current=>({...current,...(summary.data||{}),...(audience.data||{})}));
  };
  void refresh(true);const timer=window.setInterval(()=>void refresh(false),30000);
  return()=>{alive=false;window.clearInterval(timer);};
 },[]);
 useEffect(()=>{let alive=true;void supabase.auth.getUser().then(({data})=>{if(!alive)return;const identity=data.user?.id?'user-'+data.user.id:'guest-'+visitorId();setLoveIdentity(identity);try{setLoved(localStorage.getItem('little-red-cookbook-loved-v2:'+identity)==='yes');}catch{setLoved(false);}});const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{const identity=session?.user?.id?'user-'+session.user.id:'guest-'+visitorId();setLoveIdentity(identity);try{setLoved(localStorage.getItem('little-red-cookbook-loved-v2:'+identity)==='yes');}catch{setLoved(false);}});return()=>{alive=false;listener.subscription.unsubscribe();};},[]);
 const love=async()=>{
  if(loved||saving)return;
  setSaving(true);
  const storageKey='little-red-cookbook-loved-v2:'+loveIdentity;
  try{localStorage.setItem(storageKey,'yes');}catch{}
  setLoved(true);
  const {data,error}=await supabase.rpc('cookbook_increment_community_counter',{p_key:'show_love'});
  if(error){setLoved(false);try{localStorage.removeItem(storageKey);}catch{}}
  else if(typeof data==='number')setStats(current=>({...current,show_love:Number(data)}));
  else setStats(current=>({...current,show_love:current.show_love+1}));
  setSaving(false);
 };
 return <section className="community-stats-wrap" aria-label="Kitchen community dashboard">
  <div className="community-stats-heading">
   <div><span>THE KITCHEN COMMUNITY</span><small>Growing together, one visit at a time</small></div>
   <span className="community-live-indicator"><i/> LIVE COUNTS</span>
  </div>
  <div className="community-stats-grid community-stats-six">
   <article className="community-stat"><b>REGISTERED COOKS</b><strong>{Number(stats.registered_members||0).toLocaleString()}</strong><small>Accounts created</small></article>
   <article className="community-stat"><b>KITCHEN VISITS</b><strong>{Number(stats.visits||0).toLocaleString()}</strong><small>Total visits to the cookbook</small></article>
   <article className="community-stat"><b>GUESTS VISITING</b><strong>{Number(stats.guests||0).toLocaleString()}</strong><small>Guest browsers counted</small></article>
   <article className="community-stat community-love-stat"><b>LOVE SHARED</b><button type="button" className={loved?'community-love-button is-loved':'community-love-button'} onClick={()=>void love()} disabled={loved||saving} aria-pressed={loved} aria-label={loved?'Thank you for showing love':'Click Here To Show A Little Love'}><span className="community-love-icon" aria-hidden="true">{loved?'♥':'♡'}</span><span className="community-love-label">{loved?'THANK YOU':'SHARE A HEART'}</span></button><strong>{Number(stats.show_love||0).toLocaleString()}</strong><small>{loved?'Thank you for sharing the love.':'One heart per visitor'}</small></article>
   <article className="community-stat"><b>COOKS ONLINE</b><strong>{Number(onlineNow||0).toLocaleString()}</strong><small>Connected browser sessions</small></article>
   <article className="community-stat"><b>RETURNING VISITORS</b><strong>{Number((stats as any).returning_visitors||0).toLocaleString()}</strong><small>Visitors who came back</small></article>
  </div>
  <div className="community-stats-extra" aria-label="More cookbook activity">
   <span><b>{Number(stats.actions||0).toLocaleString()}</b> COOKBOOK ACTIONS</span>
   <span><b>{Number(stats.recipes_saved||0).toLocaleString()}</b> RECIPES SAVED</span>
   <span><b>{Number(stats.dishes_shared||0).toLocaleString()}</b> POSTS SHARED</span>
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
  const [{data:rows},{data:summary}]=await Promise.all([
   supabase.from('community_dishes').select('id,author_name,title,story,recipe,image_path,created_at').eq('moderation_status','approved').order('created_at',{ascending:false}).limit(40),
   supabase.rpc('cookbook_community_stats')
  ]);
  const dishRows=rows||[];
  const {data:counts,error:heartError}=await supabase.rpc('community_dish_heart_counts',{p_dish_ids:dishRows.map((d:any)=>d.id)});
  if(heartError)setNotice('Community heart totals could not be loaded: '+heartError.message);
  const paths=dishRows.map((d:any)=>d.image_path).filter((path:any):path is string=>Boolean(path));let signedData:any[]=[];
  if(paths.length){const signed=await supabase.storage.from('community-dishes').createSignedUrls(paths,3600);if(signed.error)setNotice('Community photos could not be opened: '+signed.error.message);signedData=signed.data||[];}
  const imageUrls:Record<string,string>={};signedData.forEach((x:any)=>{if(x.path&&x.signedUrl)imageUrls[x.path]=x.signedUrl;});
  const heartMap:Record<string,number>={};(counts||[]).forEach((h:any)=>heartMap[h.dish_id]=Number(h.heart_count)||0);
  setDishes(dishRows.map((d:any)=>({...d,image_url:d.image_path?imageUrls[d.image_path]||null:null,hearts:heartMap[d.id]||0})));
  if(summary)setStats({...zero,...summary});
 };
 useEffect(()=>{void load();},[]);
 const share=async(e:any)=>{
  e.preventDefault();if(!title.trim()||!name.trim()){setNotice('Add your name and a post title first.');return;}
  setBusy(true);setNotice('');
  try{
   let image_path:string|null=null;
   if(photo){
    if(!['image/jpeg','image/png','image/webp','image/gif','image/avif'].includes(photo.type)||photo.size>5*1024*1024)throw new Error('Choose a JPG, PNG, WebP, GIF or AVIF image under 5 MB.');
    const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'} as Record<string,string>)[photo.type];
    image_path=visitor+'/'+crypto.randomUUID()+'.'+ext;
    const upload=await supabase.storage.from('community-dishes').upload(image_path,photo,{contentType:photo.type,upsert:false});
    if(upload.error)throw upload.error;
   }
   const result=await supabase.from('community_dishes').insert({author_id:visitor,author_name:name.trim().slice(0,48),title:title.trim().slice(0,100),story:story.trim().slice(0,1200),recipe:{},image_path,moderation_status:'pending'});
   if(result.error)throw result.error;
   await supabase.rpc('cookbook_increment_community_counter',{p_key:'dishes_shared'});
   try{localStorage.setItem('little-red-community-name-v1',name.trim());}catch{}
   setTitle('');setStory('');setPhoto(null);setNotice('Your post has been submitted for review. It will appear in the community only after approval.');await load();
  }catch(err:any){setNotice(err?.message||'Your post could not be shared. Please try again.');}
  finally{setBusy(false);}
 };
 const heart=async(id:string)=>{
  const {error}=await supabase.from('community_dish_hearts').insert({dish_id:id,visitor_id:visitor});
  if(error){setNotice(error.code==='23505'?'You have already sent this dish a heart.':'Could not add your heart just now.');return;}
  await supabase.rpc('cookbook_increment_community_counter',{p_key:'community_hearts'});await load();
 };
 const milestones=[{n:10,kind:'registered_members',label:'First 10 members'},{n:100,label:'First 100 visits'},{n:100,kind:'show_love',label:'100 hearts of support'},{n:100,kind:'dishes_shared',label:'100 posts submitted'},{n:500,kind:'community_hearts',label:'500 community hearts'}];
 return <main className="content community-page">
  <header className="community-hero community-hero-premium"><div className="community-hero-topline"><span className="community-hero-mark">✦ LITTLE RED’S BIG COOKBOOK</span><span className="community-hero-live"><i/> THE COMMUNITY TABLE</span></div><div className="community-hero-copy"><small>CREATIVITY · REAL PEOPLE · SHARED INSPIRATION</small><h1>Made to be shared.<br/><em>A Whole Lot of Heart.</em></h1><p>A welcoming place to share your creativity, interests, photographs, ideas and everyday moments, discover fresh inspiration and celebrate one another.</p><div className="community-hero-actions"><a href="#community-share">SHARE YOUR CREATION <span>↗</span></a><a href="#community-feed">EXPLORE THE TABLE <span>↓</span></a></div></div><div className="community-hero-art"><img src={foodImage("images/food/recipe-roasted-vegetables.jpg")} alt="A beautifully prepared sharing dish, ready for the table" loading="lazy"/><div className="community-art-caption"><span>THE COMMUNITY TABLE</span><strong>There’s always room for one more.</strong><small>SHARE · DISCOVER · CELEBRATE</small></div><div className="community-art-seal" aria-hidden="true">A PLACE<br/>AT THE<br/>TABLE</div></div><div className="community-hero-notes"><span>REAL PEOPLE</span><span>SHARED INSPIRATION</span><span>ROOM FOR EVERYONE</span></div>{freeNote&&<p className="community-hero-note">{freeNote}</p>}</header>
  <CommunityStatsStrip onlineNow={onlineNow}/>
  <section className="community-milestones"><div className="community-section-kicker"><span>03</span><small>OUR STORY, GROWING TOGETHER</small></div><h2>Community milestones</h2><div className="community-milestone-grid">{milestones.map(m=>{const value=m.kind?Number((stats as any)[m.kind]||0):stats.visits;return <article key={m.label}><span>♥</span><b>{m.label}</b><small>{Math.min(100,Math.round(value/m.n*100))}% of the way</small><div><i style={{width:Math.min(100,value/m.n*100)+'%'}}/></div><small>{value.toLocaleString()} / {m.n.toLocaleString()}</small></article>})}</div></section>
  <section className="community-share" id="community-share"><div className="community-section-kicker"><span>01</span><small>YOUR MOMENT AT THE TABLE</small></div><h2>Share something from your world</h2><p>Post a photo and a few words. Please share only pictures you have permission to post, and avoid including private details.</p>
   <div className="community-share-form-wrap"><form onSubmit={share}><label>Your display name<input value={name} maxLength={48} onChange={e=>setName(e.target.value)} required placeholder="What name would you like displayed?"/></label><label>Post title<input value={title} maxLength={100} onChange={e=>setTitle(e.target.value)} required placeholder="What would you like to share?"/></label><label>Your story or tip<textarea value={story} maxLength={1200} onChange={e=>setStory(e.target.value)} rows={3} placeholder="Tell us the story behind your post..."/></label><label className="community-photo-picker">Add an image (optional)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={e=>setPhoto(e.target.files?.[0]||null)}/><small>{photo?photo.name:'JPG, PNG, WebP, GIF or AVIF · up to 5 MB'}</small></label><button className="redbtn" disabled={busy}>{busy?'SHARING…':'SHARE MY POST ♥'}</button>{notice&&<p role="status">{notice}</p>}</form><aside className="community-share-note"><span>♥</span><b>Made with A Whole Lot of Heart.</b><p>Share what you’re proud of. Keep your kitchen private if you prefer; public submissions are reviewed before they appear here.</p></aside></div>
  </section>
  <section className="community-milestones community-creators"><div className="community-section-kicker"><span>04</span><small>MORE VOICES AT THE TABLE</small></div><h2>Creator collections & partnerships</h2><p>Room for specialist collections, guest cooks and food creators to bring their own knowledge to the table. Any sponsored feature will be clearly labelled, and optional paid collections can sit alongside useful free recipes and tools.</p><a href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">Creator enquiries · LittleRedBigSmile ↗</a></section>
  <section className="community-feed" id="community-feed"><div className="community-section-kicker"><span>02</span><small>THE COMMUNITY GALLERY</small></div><div><small>MADE BY THE COMMUNITY</small><h2>From the community</h2></div>{dishes.length?<div className="community-dish-grid">{dishes.map(d=>{const url=d.image_url||'';return <article className="community-dish-card" key={d.id}>{url&&<img src={url} alt={d.title} loading="lazy"/>}<div><small>{new Date(d.created_at).toLocaleDateString()}</small><h3>{d.title}</h3><p>{d.story}</p><span>Shared by {d.author_name}</span><button type="button" onClick={()=>void heart(d.id)}>♥ SEND A HEART · {d.hearts||0}</button></div></article>})}</div>:<p>Be the first to share something with the community.</p>}</section>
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
