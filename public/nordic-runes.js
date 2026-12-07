(() => {
  const ROOT_ID = 'nordic-runes-language-options';
  const SCRIPT_TABLES = {
    elder: {
      label: 'Elder Futhark · 24 runes',
      map: { th:'ᚦ', ng:'ᛜ', f:'ᚠ',u:'ᚢ',a:'ᚨ',r:'ᚱ',k:'ᚲ',g:'ᚷ',w:'ᚹ',h:'ᚺ',n:'ᚾ',i:'ᛁ',j:'ᛃ',p:'ᛈ',z:'ᛉ',s:'ᛊ',t:'ᛏ',b:'ᛒ',e:'ᛖ',m:'ᛗ',l:'ᛚ',d:'ᛞ',o:'ᛟ',c:'ᚲ',q:'ᚲ',v:'ᚹ',x:'ᛊ',y:'ᛃ' }
    },
    youngerLong: {
      label: 'Younger Futhark · Long Branch',
      map: { th:'ᚦ',ng:'ᚴ',f:'ᚠ',v:'ᚢ',u:'ᚢ',w:'ᚢ',y:'ᚢ',o:'ᚢ',a:'ᚬ',r:'ᚱ',k:'ᚴ',g:'ᚴ',h:'ᚼ',n:'ᚾ',i:'ᛁ',e:'ᛁ',s:'ᛋ',t:'ᛏ',d:'ᛏ',b:'ᛒ',p:'ᛒ',m:'ᛘ',l:'ᛚ',z:'ᛦ',x:'ᛋ',c:'ᚴ',q:'ᚴ',j:'ᛁ' }
    },
    youngerShort: {
      label: 'Younger Futhark · Short Twig',
      map: { th:'ᚦ',ng:'ᚴ',f:'ᚠ',v:'ᚢ',u:'ᚢ',w:'ᚢ',y:'ᚢ',o:'ᚢ',a:'ᚭ',r:'ᚱ',k:'ᚴ',g:'ᚴ',h:'ᚽ',n:'ᚾ',i:'ᛁ',e:'ᛁ',s:'ᛌ',t:'ᛐ',d:'ᛐ',b:'ᛓ',p:'ᛓ',m:'ᛘ',l:'ᛚ',z:'ᛧ',x:'ᛌ',c:'ᚴ',q:'ᚴ',j:'ᛁ' }
    },
    futhorc: {
      label: 'Anglo-Saxon Futhorc · extended',
      map: { th:'ᚦ',ng:'ᛝ',f:'ᚠ',u:'ᚢ',a:'ᚪ',r:'ᚱ',k:'ᚳ',g:'ᚷ',w:'ᚹ',h:'ᚻ',n:'ᚾ',i:'ᛁ',j:'ᛄ',p:'ᛈ',z:'ᛉ',s:'ᛋ',t:'ᛏ',b:'ᛒ',e:'ᛖ',m:'ᛗ',l:'ᛚ',d:'ᛞ',o:'ᚩ',c:'ᚳ',q:'ᛢ',v:'ᚠ',x:'ᛉ',y:'ᚣ' }
    }
  };

  function transliterate(input, key) {
    const map = SCRIPT_TABLES[key].map;
    const text = input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const pair = text.slice(i, i + 2);
      if (map[pair]) { result += map[pair]; i++; continue; }
      result += map[text[i]] || text[i];
    }
    return result;
  }

  function mount() {
    const toolbar = document.querySelector('.translate-toolbar');
    const anchor = document.getElementById('google_translate_element');
    if (!toolbar || !anchor || document.getElementById(ROOT_ID)) return;
    const panel = document.createElement('section');
    panel.id = ROOT_ID;
    panel.setAttribute('aria-label', 'Nordic runic writing options');
    panel.innerHTML = `
      <div class="nro-heading"><span aria-hidden="true">ᚠ ᚢ ᚦ</span><div><strong>NORDIC RUNIC WRITING</strong><small>Explore historic Futhark and Futhorc scripts</small></div></div>
      <label class="nro-label" for="nro-script">Choose a runic writing system</label>
      <select id="nro-script">
        <option value="elder">Elder Futhark · 24 runes</option>
        <option value="youngerLong">Younger Futhark · Long Branch</option>
        <option value="youngerShort">Younger Futhark · Short Twig</option>
        <option value="futhorc">Anglo-Saxon Futhorc · extended</option>
      </select>
      <label class="nro-label" for="nro-input">Text to write in runes</label>
      <textarea id="nro-input" rows="2" placeholder="Type or paste a name, phrase, or short passage…"></textarea>
      <div class="nro-output-wrap"><span>RUNIC VERSION</span><output id="nro-output" aria-live="polite">Your runes will appear here.</output></div>
      <div class="nro-actions"><button type="button" id="nro-copy">COPY RUNES</button><span id="nro-status" role="status"></span></div>
      <p class="nro-note">These are writing systems, not modern spoken languages. This tool gives an approximate letter-and-sound transliteration; it does not translate English into Old Norse or reconstruct historically exact spelling. Runes are shown as text and are not available for spoken voice playback.</p>
    `;
    panel.innerHTML += '<div class="nro-voice"><label class="nro-label" for="nro-voice-style">Choose a spoken voice</label><select id="nro-voice-style"><option value="oldNorse">Old Norse-style · Icelandic approximation</option><option value="icelandic">Modern Icelandic</option><option value="norwegian">Modern Norwegian</option><option value="swedish">Modern Swedish</option></select><label class="nro-label" for="nro-voice-device">Available voice on this device</label><select id="nro-voice-device"><option value="">Use the device matching voice</option></select><div class="nro-actions"><button type="button" id="nro-speak">SPEAK</button><button type="button" id="nro-pause">PAUSE / RESUME</button><button type="button" id="nro-stop">STOP</button></div><small id="nro-voice-note">Uses speech voices supplied by your Android device or browser.</small></div>';
    const style = document.createElement('style');
    style.textContent = `
      #${ROOT_ID}{margin:12px 0 2px;padding:15px;border:1px solid #69413c;border-radius:13px;background:linear-gradient(145deg,#1b1517,#101114);color:#f6eee8;display:grid;gap:9px}
      #${ROOT_ID} .nro-heading{display:flex;align-items:center;gap:12px}
      #${ROOT_ID} .nro-heading>span{font:28px Georgia,serif;color:#ff866d;letter-spacing:3px}
      #${ROOT_ID} .nro-heading strong{display:block;font-size:11px;letter-spacing:1.5px}
      #${ROOT_ID} .nro-heading small{display:block;color:#c0aaa2;font-size:11px;margin-top:3px}
      #${ROOT_ID} .nro-label{font-size:11px;font-weight:700;color:#e7c8bd}
      #${ROOT_ID} select,#${ROOT_ID} textarea{width:100%;box-sizing:border-box;border:1px solid #574044;border-radius:8px;background:#0b0c0f;color:#fff;padding:10px;font:inherit;font-size:13px}
      #${ROOT_ID} textarea{resize:vertical;min-height:58px}
      #${ROOT_ID} .nro-output-wrap{border:1px solid #493236;border-radius:8px;background:#0b0c0f;padding:10px}
      #${ROOT_ID} .nro-output-wrap>span{display:block;font-size:9px;letter-spacing:1.4px;color:#d98d7d;font-weight:800;margin-bottom:7px}
      #${ROOT_ID} output{display:block;min-height:32px;overflow-wrap:anywhere;font:24px/1.5 Georgia,serif;color:#fff}
      #${ROOT_ID} .nro-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      #${ROOT_ID} button{border:0;border-radius:7px;background:#c8493d;color:white;font-weight:800;font-size:10px;letter-spacing:1px;padding:10px 13px}
      #${ROOT_ID} #nro-status{font-size:11px;color:#c8b4aa}
      #${ROOT_ID} .nro-voice{display:grid;gap:8px;border-top:1px solid #493236;padding-top:12px}
      #${ROOT_ID} #nro-voice-note{font-size:11px;color:#c8b4aa;line-height:1.5}
      #${ROOT_ID} .nro-note{margin:0;color:#bbaea8;font-size:10px;line-height:1.55}
    `;
    document.head.appendChild(style);
    anchor.insertAdjacentElement('afterend', panel);
    const selector = panel.querySelector('#nro-script');
    const input = panel.querySelector('#nro-input');
    const output = panel.querySelector('#nro-output');
    const status = panel.querySelector('#nro-status');
    const update = () => { output.textContent = input.value.trim() ? transliterate(input.value, selector.value) : 'Your runes will appear here.'; status.textContent = ''; };
    selector.addEventListener('change', update);
    input.addEventListener('input', update);
    panel.querySelector('#nro-copy').addEventListener('click', async () => {
      const value = input.value.trim() ? transliterate(input.value, selector.value) : '';
      if (!value) { status.textContent = 'Enter some text first.'; return; }
      try {
        await navigator.clipboard.writeText(value);
        status.textContent = 'Runes copied.';
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value; document.body.appendChild(temp); temp.select();
        const copied = document.execCommand('copy'); temp.remove();
        status.textContent = copied ? 'Runes copied.' : 'Select the runes above to copy them.';
      }
    });
  }


    const styleSelect = panel.querySelector('#nro-voice-style');
    const deviceSelect = panel.querySelector('#nro-voice-device');
    const voiceNote = panel.querySelector('#nro-voice-note');
    const synth = window.speechSynthesis;
    const voiceLanguages = { oldNorse:'is-IS', icelandic:'is-IS', norwegian:'nb-NO', swedish:'sv-SE' };
    let matchingVoices = [];
    function refreshVoices() {
      if (!synth) return;
      const lang = voiceLanguages[styleSelect.value].toLowerCase();
      const prior = deviceSelect.value;
      matchingVoices = synth.getVoices().filter(v => v.lang && (v.lang.toLowerCase() === lang || v.lang.toLowerCase().startsWith(lang.split('-')[0] + '-')));
      deviceSelect.innerHTML = '<option value="">Use the device matching voice</option>';
      matchingVoices.forEach((v, i) => {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = v.name + ' · ' + v.lang + (v.default ? ' · default' : '');
        deviceSelect.appendChild(option);
      });
      if (prior && Number(prior) < matchingVoices.length) deviceSelect.value = prior;
      voiceNote.textContent = matchingVoices.length
        ? matchingVoices.length + ' matching voice(s) found. Offline playback depends on your Android text-to-speech engine.'
        : 'No matching voice installed. Add this language in Android text-to-speech settings, then reopen this panel. Internet may be required.';
    }
    if (synth) {
      refreshVoices();
      if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refreshVoices);
      else synth.onvoiceschanged = refreshVoices;
    } else {
      voiceNote.textContent = 'Speech is not supported here. Try opening the cookbook in Chrome on Android.';
      panel.querySelector('#nro-speak').disabled = true;
    }
    styleSelect.addEventListener('change', refreshVoices);
    panel.querySelector('#nro-speak').addEventListener('click', () => {
      const textToSpeak = input.value.trim();
      if (!textToSpeak) { status.textContent = 'Enter text first.'; return; }
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { status.textContent = 'Speech is not supported in this browser.'; return; }
      const lang = voiceLanguages[styleSelect.value];
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = lang;
      const voice = deviceSelect.value !== '' ? matchingVoices[Number(deviceSelect.value)] : matchingVoices.find(v => v.default) || matchingVoices[0];
      if (voice) utterance.voice = voice;
      utterance.rate = 0.88;
      utterance.onstart = () => { status.textContent = 'Speaking with ' + (voice ? voice.name : lang) + '.'; };
      utterance.onend = () => { status.textContent = 'Finished speaking.'; };
      utterance.onerror = e => { status.textContent = 'Voice playback unavailable: ' + (e.error || 'try another voice'); };
      synth.cancel();
      synth.speak(utterance);
      if (styleSelect.value === 'oldNorse') status.textContent = 'Old Norse-style approximation using a modern Icelandic voice.';
    });
    panel.querySelector('#nro-pause').addEventListener('click', () => {
      if (!synth) return;
      if (synth.paused) { synth.resume(); status.textContent = 'Speech resumed.'; }
      else if (synth.speaking) { synth.pause(); status.textContent = 'Speech paused.'; }
    });
    panel.querySelector('#nro-stop').addEventListener('click', () => {
      if (synth) synth.cancel();
      status.textContent = 'Speech stopped.';
    });
  const observer = new MutationObserver(mount);
  const start = () => { mount(); observer.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();