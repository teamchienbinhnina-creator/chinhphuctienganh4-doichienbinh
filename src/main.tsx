import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {initPWAListeners} from './hooks/usePWAInstall';
import './index.css';

// Capture PWA install prompt early and register Service Worker for desktop/mobile app installation
if (typeof window !== 'undefined') {
  initPWAListeners();
  try {
    registerSW({
      immediate: true,
    });
  } catch {
    // Ignore SW registration errors in restricted preview contexts
  }

  // Recover gracefully if a new Netlify deployment replaces hashed JS chunks while a student tab is open
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const key = 'eq4_chunk_reload_at';
      const lastReload = Number(window.sessionStorage.getItem(key) || '0');
      if (Date.now() - lastReload > 30_000) {
        event.preventDefault();
        window.sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions in private browsing
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);

