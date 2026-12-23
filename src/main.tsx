import { Component, StrictMode } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './premium-finish.css';
import './snowfall.css';
import './snowfall';
import './redesign-2026.css';

class StartupErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Cookbook startup/render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', padding: '32px 22px', background: '#110b0e', color: '#f8eee8', fontFamily: 'Arial, sans-serif' }}>
          <div style={{ maxWidth: 620, margin: '8vh auto', padding: 24, border: '1px solid #8b3b4d', borderRadius: 16, background: '#1b1216' }}>
            <p style={{ color: '#f19ba1', letterSpacing: 2, fontSize: 12 }}>LITTLE RED’S BIG COOKBOOK</p>
            <h1 style={{ fontSize: 27 }}>The app hit a startup error</h1>
            <p style={{ lineHeight: 1.6 }}>The page has caught the problem instead of showing a blank screen. Please send this error message so it can be fixed:</p>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', padding: 14, borderRadius: 8, background: '#100b0e', color: '#ffd0d3', fontSize: 12 }}>{this.state.error.message}</pre>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 8, padding: '12px 18px', background: '#b43149', color: '#fff', fontWeight: 700 }}>Reload app</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

const root = document.getElementById('root');
if (root) {
  // Let the illustrated loading scene play before the app and welcome gate appear.
  window.setTimeout(() => {
    createRoot(root).render(
      <StrictMode><StartupErrorBoundary><App /></StartupErrorBoundary></StrictMode>
    );
  }, 2100);
}
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const registerCookbookServiceWorker = () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshedForThisUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshedForThisUpdate) return;
      refreshedForThisUpdate = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./service-worker.js?release=20261223-offline-knowledge-v190', {
      updateViaCache: 'none',
    }).then(registration => registration.update()).catch(() => {
      // The cookbook remains usable online if offline installation is unavailable.
    });
  };
  // The production bundle may execute after the window load event, so register
  // immediately when the document is already complete instead of missing it.
  if (document.readyState === 'complete') registerCookbookServiceWorker();
  else window.addEventListener('load', registerCookbookServiceWorker, { once: true });
}
