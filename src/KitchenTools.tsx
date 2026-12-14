import { useEffect, useMemo, useState } from 'react';

const LIST_KEY = 'little-red-kitchen-shopping-list-v1';

function readList(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(LIST_KEY) || '[]');
    return Array.isArray(value) ? value.filter(item => typeof item === 'string').slice(0, 100) : [];
  } catch { return []; }
}

export default function KitchenTools() {
  const [items, setItems] = useState<string[]>(readList);
  const [draft, setDraft] = useState('');
  const [minutes, setMinutes] = useState('5');
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(LIST_KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  useEffect(() => {
    if (!running) return;
    const endAt = Date.now() + remaining * 1000;
    const tick = () => {
      const next = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(next);
      if (next <= 0) {
        setRunning(false);
        setFinished(true);
        try { if ('vibrate' in navigator) navigator.vibrate([250, 120, 250]); } catch {}
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const context = new AudioContextClass();
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.frequency.value = 880;
            gain.gain.value = 0.08;
            oscillator.connect(gain);
            gain.connect(context.destination);
            oscillator.start();
            oscillator.stop(context.currentTime + 0.35);
            oscillator.onended = () => { void context.close(); };
          }
        } catch {}
      }
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [running]);

  const displayTime = useMemo(() => {
    const mm = Math.floor(remaining / 60);
    const ss = remaining % 60;
    return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }, [remaining]);

  function startTimer() {
    if (running) return;
    if (remaining <= 0 || finished) {
      const parsed = Math.max(1, Math.min(1440, Number(minutes) || 1));
      setRemaining(parsed * 60);
      setFinished(false);
    }
    setRunning(true);
  }
  function resetTimer() {
    setRunning(false);
    setFinished(false);
    setRemaining(Math.max(1, Math.min(1440, Number(minutes) || 1)) * 60);
  }
  function addItem(event: React.FormEvent) {
    event.preventDefault();
    const value = draft.trim().slice(0, 100);
    if (!value || items.length >= 100) return;
    if (!items.some(item => item.toLowerCase() === value.toLowerCase())) setItems(current => [...current, value]);
    setDraft('');
  }

  return <section aria-label="Kitchen tools" style={{margin:'18px 0',padding:14,border:'1px solid #59383c',borderRadius:12,background:'#111114',display:'grid',gap:16}}>
    <div>
      <h4 style={{margin:'0 0 8px'}}>KITCHEN TIMER</h4>
      <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
        <strong aria-live="polite" style={{fontSize:30,fontVariantNumeric:'tabular-nums',letterSpacing:2,color:finished?'#ffb3a7':'#fff'}}>{displayTime}</strong>
        <label style={{fontSize:11,color:'#c6b9b0'}}>Minutes <input aria-label="Timer minutes" type="number" min="1" max="1440" value={minutes} disabled={running} onChange={event => {setMinutes(event.target.value);setRemaining(Math.max(1,Math.min(1440,Number(event.target.value)||1))*60);setFinished(false);}} style={{width:70,marginLeft:6,padding:7,borderRadius:7,background:'#090a0c',color:'#fff',border:'1px solid #493337'}}/></label>
      </div>
      {finished && <p role="status" style={{color:'#ffb3a7',fontSize:12,margin:'6px 0'}}>Timer finished. Your kitchen is calling.</p>}
      <div style={{display:'flex',gap:8,marginTop:9}}>
        <button type="button" onClick={startTimer} disabled={running} className="voice-toggle-action">{finished || remaining===0 ? 'START AGAIN' : 'START'}</button>
        <button type="button" onClick={()=>setRunning(false)} disabled={!running} className="voice-toggle-action">PAUSE</button>
        <button type="button" onClick={resetTimer} className="voice-toggle-action">RESET</button>
      </div>
      <small style={{display:'block',marginTop:7,color:'#a99790',lineHeight:1.5}}>Keep this page open for the timer alert. Android or browser battery settings may delay alerts when the page is in the background.</small>
    </div>
    <div style={{borderTop:'1px solid #382c30',paddingTop:14}}>
      <h4 style={{margin:'0 0 8px'}}>YOUR SHOPPING LIST</h4>
      <form onSubmit={addItem} style={{display:'flex',gap:7}}>
        <input aria-label="Add shopping item" value={draft} onChange={event=>setDraft(event.target.value)} maxLength={100} placeholder="Add an ingredient…" style={{flex:1,minWidth:0,padding:10,borderRadius:8,background:'#090a0c',color:'#fff',border:'1px solid #493337'}}/>
        <button type="submit" disabled={!draft.trim() || items.length>=100} className="voice-toggle-action">ADD</button>
      </form>
      <div style={{display:'grid',gap:6,marginTop:10}}>
        {items.map((item,index)=><div key={item+'-'+index} style={{display:'flex',alignItems:'center',gap:8,padding:'7px 8px',borderRadius:7,background:'#1b171a'}}>
          <span style={{flex:1,fontSize:12,color:'#eee0d8'}}>{item}</span>
          <button type="button" onClick={()=>setItems(current=>current.filter((_,i)=>i!==index))} aria-label={'Remove '+item} style={{border:0,background:'transparent',color:'#ff9b87',fontSize:11}}>REMOVE</button>
        </div>)}
        {!items.length && <small style={{color:'#a99790'}}>Your list is empty. Add ingredients as you think of them.</small>}
      </div>
      {!!items.length && <div style={{display:'flex',gap:8,marginTop:9,flexWrap:'wrap'}}>
        <button type="button" onClick={()=>navigator.clipboard?.writeText(items.join('\n')).catch(()=>{})} className="voice-toggle-action">COPY LIST</button>
        <button type="button" onClick={()=>setItems([])} className="voice-toggle-action">CLEAR LIST</button>
      </div>}
      <small style={{display:'block',marginTop:7,color:'#a99790'}}>Saved on this device in this browser. It is not sent to an AI provider.</small>
    </div>
  </section>;
}
