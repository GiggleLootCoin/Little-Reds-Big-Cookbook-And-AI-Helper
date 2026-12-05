const STORAGE_KEY = 'little-red-cookbook-snow-v2';

type Flake = {
  x:number; y:number; radius:number; speed:number; sway:number;
  phase:number; phaseSpeed:number; opacity:number; blur:number; crystal:boolean;
};

function startSeasonalSnow() {
  if (document.querySelector('[data-red-snow-control]')) return;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let saved: string | null = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* Storage is optional. */ }
  let enabled = saved === null ? new Date().getMonth() === 11 : saved === 'true';
  if (reducedMotion?.matches) enabled = false;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'snow-toggle';
  button.dataset.redSnowControl = 'true';
  button.setAttribute('aria-pressed', String(enabled));
  button.title = reducedMotion?.matches
    ? 'Snow animation is off because reduced motion is enabled on this device'
    : 'Turn the natural drifting snowfall on or off';
  button.textContent = enabled ? '❄ SNOW ON' : '❄ SNOW OFF';
  if (reducedMotion?.matches) button.disabled = true;

  const canvas = document.createElement('canvas');
  canvas.className = 'snowfall-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0, height = 0, dpr = 1, flakes: Flake[] = [];
  let frame = 0, previous = 0, elapsed = 0;

  const makeFlake = (randomY = false): Flake => ({
    x: Math.random() * Math.max(width, 1),
    y: randomY ? Math.random() * Math.max(height, 1) : -12 - Math.random() * 24,
    radius: .65 + Math.random() * 2.65,
    speed: 18 + Math.random() * 48,
    sway: 7 + Math.random() * 23,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: .45 + Math.random() * 1.15,
    opacity: .24 + Math.random() * .62,
    blur: Math.random() * 3.2,
    crystal: Math.random() > .83
  });

  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(112, Math.max(42, Math.round(width * .13)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  };

  const drawFlake = (flake: Flake, wind: number, dt: number) => {
    if (!ctx) return;
    flake.phase += flake.phaseSpeed * dt;
    flake.x += (wind + Math.sin(flake.phase) * flake.sway) * dt;
    flake.y += flake.speed * dt;
    if (flake.y > height + 14) {
      flake.y = -12 - Math.random() * 18;
      flake.x = Math.random() * width;
    }
    if (flake.x < -18) flake.x = width + 12;
    if (flake.x > width + 18) flake.x = -12;

    ctx.save();
    ctx.globalAlpha = flake.opacity;
    ctx.shadowColor = 'rgba(231,242,255,.82)';
    ctx.shadowBlur = flake.blur;
    ctx.fillStyle = flake.radius > 2.25 ? '#fffdf8' : '#e8f1fa';
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    ctx.fill();
    if (flake.crystal && flake.radius > 1.7) {
      ctx.translate(flake.x, flake.y);
      ctx.rotate(flake.phase * .55);
      ctx.strokeStyle = 'rgba(255,255,255,.78)';
      ctx.lineWidth = .65;
      ctx.beginPath();
      for (let arm = 0; arm < 6; arm += 1) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -flake.radius * 2.5);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  const animate = (now: number) => {
    if (!enabled || document.hidden || !ctx) { frame = 0; return; }
    const dt = Math.min(.045, Math.max(0, (now - (previous || now)) / 1000));
    previous = now;
    elapsed += dt;
    ctx.clearRect(0, 0, width, height);
    const wind = Math.sin(elapsed * .19) * 9 + Math.sin(elapsed * .071) * 5;
    for (const flake of flakes) drawFlake(flake, wind, dt);
    frame = window.requestAnimationFrame(animate);
  };

  const start = () => {
    if (!enabled || document.hidden || frame || !ctx) return;
    previous = 0;
    frame = window.requestAnimationFrame(animate);
  };
  const stop = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    ctx?.clearRect(0, 0, width, height);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  const apply = (next: boolean) => {
    enabled = Boolean(next) && !reducedMotion?.matches;
    canvas.classList.toggle('is-visible', enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = enabled ? '❄ SNOW ON' : '❄ SNOW OFF';
    try { localStorage.setItem(STORAGE_KEY, String(enabled)); } catch { /* Storage is optional. */ }
    if (enabled) start(); else stop();
  };
  button.addEventListener('click', () => apply(!enabled));
  reducedMotion?.addEventListener?.('change', () => {
    if (reducedMotion.matches) apply(false);
    button.disabled = Boolean(reducedMotion.matches);
  });

  const attach = () => {
    const actions = document.querySelector('.header-actions');
    if (!actions || button.isConnected) return Boolean(actions);
    actions.prepend(button);
    document.body.appendChild(canvas);
    apply(enabled);
    return true;
  };
  if (attach()) return;
  const observer = new MutationObserver(() => {
    if (attach()) observer.disconnect();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startSeasonalSnow, { once: true });
} else {
  startSeasonalSnow();
}
