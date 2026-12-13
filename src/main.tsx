import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Recover gracefully if a new Netlify deployment replaces hashed JS chunks while a student tab is open
if (typeof window !== 'undefined') {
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

