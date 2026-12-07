(() => {
 const ID='nordic-runes-language-options';
 const MAPS={
 elder:{th:'ᚦ',ng:'ᛜ',f:'ᚠ',u:'ᚢ',a:'ᚨ',r:'ᚱ',k:'ᚲ',g:'ᚷ',w:'ᚹ',h:'ᚺ',n:'ᚾ',i:'ᛁ',j:'ᛃ',p:'ᛈ',z:'ᛉ',s:'ᛊ',t:'ᛏ',b:'ᛒ',e:'ᛖ',m:'ᛗ',l:'ᛚ',d:'ᛞ',o:'ᛟ',c:'ᚲ',q:'ᚲ',v:'ᚹ',x:'ᛊ',y:'ᛃ'},
 youngerLong:{th:'ᚦ',ng:'ᚴ',f:'ᚠ',v:'ᚢ',u:'ᚢ',w:'ᚢ',y:'ᚢ',o:'ᚢ',a:'ᚬ',r:'ᚱ',k:'ᚴ',g:'ᚴ',h:'ᚼ',n:'ᚾ',i:'ᛁ',e:'ᛁ',s:'ᛋ',t:'ᛏ',d:'ᛏ',b:'ᛒ',p:'ᛒ',m:'ᛘ',l:'ᛚ',z:'ᛦ',x:'ᛋ',c:'ᚴ',q:'ᚴ',j:'ᛁ'},
 youngerShort:{th:'ᚦ',ng:'ᚴ',f:'ᚠ',v:'ᚢ',u:'ᚢ',w:'ᚢ',y:'ᚢ',o:'ᚢ',a:'ᚭ',r:'ᚱ',k:'ᚴ',g:'ᚴ',h:'ᚽ',n:'ᚾ',i:'ᛁ',e:'ᛁ',s:'ᛌ',t:'ᛐ',d:'ᛐ',b:'ᛓ',p:'ᛓ',m:'ᛘ',l:'ᛚ',z:'ᛧ',x:'ᛌ',c:'ᚴ',q:'ᚴ',j:'ᛁ'},
 futhorc:{th:'ᚦ',ng:'ᛝ',f:'ᚠ',u:'ᚢ',a:'ᚪ',r:'ᚱ',k:'ᚳ',g:'ᚷ',w:'ᚹ',h:'ᚻ',n:'ᚾ',i:'ᛁ',j:'ᛄ',p:'ᛈ',z:'ᛉ',s:'ᛋ',t:'ᛏ',b:'ᛒ',e:'ᛖ',m:'ᛗ',l:'ᛚ',d:'ᛞ',o:'ᚩ',c:'ᚳ',q:'ᛢ',v:'ᚠ',x:'ᛉ',y:'ᚣ'}
 };
 const LANGS={
 oldNorse:{prefix:['is_IS-','is-'],preferred:['is_IS-bui-medium','is_IS-salka-medium','is_IS-steinn-medium','is_IS-ugla-medium']},
 icelandic:{prefix:['is_IS-','is-'],preferred:['is_IS-salka-medium','is_IS-bui-medium','is_IS-ugla-medium','is_IS-steinn-medium']},
 norwegian:{prefix:['no_NO-','no-'],preferred:['no_NO-talesyntese-medium']},
 swedish:{prefix:['sv_SE-','sv-'],preferred:['sv_SE-nst-medium','sv_SE-lisa-medium']}
 };
 const ENGINE='https://esm.sh/@pbji/piper-tts-web@1.0.4?bundle';
 function convert(value,key){const map=MAPS[key],s=value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let out='';for(let i=0;i<s.length;i++){const pair=s.slice(i,i+2);if(map[pair]){out+=map[pair];i++;}else out+=map[s[i]]||s[i];}return out;}
 function mount(){
  // Keep the separate Nordic runic writing/speech tool off the dedicated Live Voice screen.
  // It remains available alongside the page-language tools elsewhere in the cookbook.
  if(document.querySelector('.live-voice-page')){document.getElementById(ID)?.remove();return;}
  const anchor=document.getElementById('google_translate_element');
  if(!anchor||document.getElementById(ID))return;
  const p=document.createElement('section');p.id=ID;p.setAttribute('aria-label','Nordic runic writing and speech');
  p.innerHTML=[
   '<div class="nr-head"><span>ᚠ ᚢ ᚦ</span><div><strong>NORDIC RUNIC WRITING & VOICES</strong><small>Historic scripts with built-in Nordic speech</small></div></div>',
   '<label for="nr-script">Runic writing system</label><select id="nr-script"><option value="elder">Elder Futhark · 24 runes</option><option value="youngerLong">Younger Futhark · Long Branch</option><option value="youngerShort">Younger Futhark · Short Twig</option><option value="futhorc">Anglo-Saxon Futhorc · extended</option></select>',
   '<label for="nr-input">Text to write and speak</label><textarea id="nr-input" rows="2" placeholder="Type or paste a name, phrase, or short passage…"></textarea>',
   '<div class="nr-output"><small>RUNIC VERSION</small><output id="nr-result">Your runes will appear here.</output></div>',
   '<div class="nr-actions"><button id="nr-copy" type="button">COPY RUNES</button><span id="nr-status" role="status"></span></div>',
   '<div class="nr-voice"><label for="nr-language">Spoken language / pronunciation</label><select id="nr-language"><option value="oldNorse">Old Norse-style · Icelandic approximation</option><option value="icelandic">Modern Icelandic</option><option value="norwegian">Modern Norwegian</option><option value="swedish">Modern Swedish</option></select>',
   '<label for="nr-voice">Voice</label><select id="nr-voice"><option value="">Best available voice (automatic)</option></select>',
   '<div class="nr-actions"><button id="nr-speak" type="button">SPEAK</button><button id="nr-pause" type="button">PAUSE / RESUME</button><button id="nr-stop" type="button">STOP</button></div><small id="nr-note">Piper neural voice engine loads automatically. No account or API key required.</small></div>',
   '<p class="nr-foot">Speech reads the original typed text, not rune characters. Old Norse-style uses a modern Icelandic voice as an approximation, not a reconstructed historical recording. The chosen voice model downloads automatically on first use and is cached by the browser for later use. An internet connection is needed for the first engine/model load; cached voices may work offline where browser storage permits. Voice-data credits: Icelandic Talrómur corpus (CC BY 4.0); Norwegian Språkbanken talesyntese and Swedish KBLab NST datasets (CC0).</p>'
  ].join('');
  const css=document.createElement('style');
  css.textContent='#'+ID+'{margin:12px 0;padding:15px;border:1px solid #69413c;border-radius:13px;background:linear-gradient(145deg,#1b1517,#101114);color:#f6eee8;display:grid;gap:9px}#'+ID+' .nr-head{display:flex;align-items:center;gap:12px}#'+ID+' .nr-head>span{font:28px Georgia;color:#ff866d;letter-spacing:3px}#'+ID+' .nr-head strong{display:block;font-size:11px;letter-spacing:1.3px}#'+ID+' small{color:#c8b4aa;font-size:11px;line-height:1.5}#'+ID+' label{font-size:11px;font-weight:700;color:#e7c8bd}#'+ID+' select,#'+ID+' textarea{width:100%;box-sizing:border-box;border:1px solid #574044;border-radius:8px;background:#0b0c0f;color:#fff;padding:10px;font:inherit;font-size:13px}#'+ID+' textarea{resize:vertical;min-height:58px}#'+ID+' .nr-output{border:1px solid #493236;border-radius:8px;background:#0b0c0f;padding:10px}#'+ID+' .nr-output small{display:block;color:#d98d7d;font-weight:800;letter-spacing:1.3px;margin-bottom:7px}#'+ID+' output{display:block;min-height:32px;overflow-wrap:anywhere;font:24px/1.5 Georgia;color:#fff}#'+ID+' .nr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#'+ID+' button{border:0;border-radius:7px;background:#c8493d;color:#fff;font-weight:800;font-size:10px;letter-spacing:1px;padding:10px 13px}#'+ID+' button:disabled{opacity:.55}#'+ID+' .nr-voice{display:grid;gap:8px;border-top:1px solid #493236;padding-top:12px}#'+ID+' .nr-foot{margin:0;color:#bbaea8;font-size:10px;line-height:1.55}';
  document.head.appendChild(css);anchor.insertAdjacentElement('afterend',p);
  const $=id=>p.querySelector('#nr-'+id),input=$('input'),result=$('result'),status=$('status'),lang=$('language'),voice=$('voice'),note=$('note');
  let engine=null,catalog={},audio=null,blobUrl=null,busy=false;
  const update=()=>{result.textContent=input.value.trim()?convert(input.value,$('script').value):'Your runes will appear here.';status.textContent='';};
  $('script').addEventListener('change',update);input.addEventListener('input',update);
  $('copy').addEventListener('click',async()=>{const v=input.value.trim()?convert(input.value,$('script').value):'';if(!v){status.textContent='Enter text first.';return;}try{await navigator.clipboard.writeText(v);status.textContent='Runes copied.';}catch{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();status.textContent=ok?'Runes copied.':'Select the runes above to copy.';}});
  function ids(){return Array.isArray(catalog)?catalog.map(x=>typeof x==='string'?x:(x.key||x.id||x.voiceId)).filter(Boolean):Object.keys(catalog||{});}
  function fillVoices(){const cfg=LANGS[lang.value],all=ids(),matches=all.filter(id=>cfg.prefix.some(pre=>id.startsWith(pre))),ordered=[...cfg.preferred.filter(id=>matches.includes(id)),...matches.filter(id=>!cfg.preferred.includes(id)).sort()];voice.innerHTML='';const auto=document.createElement('option');auto.value='';auto.textContent=ordered.length?'Best available voice (automatic)':'No matching voice listed';voice.appendChild(auto);ordered.forEach(id=>{const o=document.createElement('option');o.value=id;o.textContent=id.replace(/_/g,' ').replace(/-/g,' · ');voice.appendChild(o);});}
  async function load(){if(engine)return engine;note.textContent='Loading speech engine automatically…';const mod=await import(ENGINE);engine=mod;catalog=await engine.voices();fillVoices();return engine;}
  lang.addEventListener('change',fillVoices);
  $('speak').addEventListener('click',async()=>{const text=input.value.trim();if(!text){status.textContent='Enter text to hear it spoken.';return;}if(busy)return;busy=true;$('speak').disabled=true;try{const t=await load(),cfg=LANGS[lang.value],available=ids().filter(id=>cfg.prefix.some(pre=>id.startsWith(pre))),chosen=voice.value||cfg.preferred.find(id=>available.includes(id))||available.find(id=>id.includes('medium'))||available[0];if(!chosen)throw new Error('No Piper voice model is listed for this language.');note.textContent='Preparing '+chosen+'… first use automatically loads and caches this voice.';const wav=await t.predict({text,voiceId:chosen},progress=>{if(progress&&progress.loaded!=null&&progress.total)note.textContent='Loading voice model: '+Math.round(progress.loaded/progress.total*100)+'%';});if(audio)audio.pause();if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(wav);audio=new Audio(blobUrl);audio.onended=()=>status.textContent='Finished speaking.';audio.onerror=()=>status.textContent='Audio playback failed. Try again.';await audio.play();status.textContent='Speaking with '+chosen+(lang.value==='oldNorse'?' · Icelandic approximation':'')+'.';note.textContent='Voice ready. Browser storage will keep this voice for later use.';}catch(e){console.error('Nordic Piper voice error',e);status.textContent='Voice could not load: '+(e&&e.message?e.message:'network or storage issue')+'.';note.textContent='Check connection and browser storage, then try again. No API key or manual voice installation is needed.';}finally{busy=false;$('speak').disabled=false;}});
  $('pause').addEventListener('click',()=>{if(!audio)return;if(audio.paused){audio.play().catch(()=>{});status.textContent='Speech resumed.';}else{audio.pause();status.textContent='Speech paused.';}});
  $('stop').addEventListener('click',()=>{if(audio){audio.pause();audio.currentTime=0;}status.textContent='Speech stopped.';});
  load().catch(e=>{console.warn('Piper will initialise when Speak is pressed',e);note.textContent='Speech engine will initialise automatically when SPEAK is pressed.';});
 }
 const observer=new MutationObserver(mount);
 const start=()=>{mount();observer.observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();