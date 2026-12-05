const STORAGE_KEY = 'little-red-cookbook-snow-v1';

function startSeasonalSnow() {
  if (document.querySelector('[data-red-snow-control]')) return;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let saved = null;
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
    : 'Turn gentle falling snow on or off';
  button.textContent = enabled ? '❄ SNOW ON' : '❄ SNOW OFF';
  if (reducedMotion?.matches) button.disabled = true;

  const layer = document.createElement('div');
  layer.className = 'snowfall-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i += 1) {
    const flake = document.createElement('span');
    flake.style.left = ((i * 37) % 100) + '%';
    flake.style.animationDelay = -((i % 14) * 1.25) + 's';
    flake.style.animationDuration = (10 + (i % 7) * 1.4) + 's';
    layer.appendChild(flake);
  }

  const apply = (next) => {
    enabled = Boolean(next) && !reducedMotion?.matches;
    layer.classList.toggle('is-visible', enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = enabled ? '❄ SNOW ON' : '❄ SNOW OFF';
    try { localStorage.setItem(STORAGE_KEY, String(enabled)); } catch { /* Storage is optional. */ }
  };
  button.addEventListener('click', () => apply(!enabled));
  if (reducedMotion) {
    reducedMotion.addEventListener?.('change', () => {
      if (reducedMotion.matches) apply(false);
      button.disabled = reducedMotion.matches;
    });
  }

  const attach = () => {
    const actions = document.querySelector('.header-actions');
    if (!actions || button.isConnected) return Boolean(actions);
    actions.prepend(button);
    document.body.appendChild(layer);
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
