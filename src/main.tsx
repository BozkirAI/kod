import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './fonts.css';
import './styles.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// Dismiss zero-flash boot curtain smoothly after mount
const curtain = document.getElementById('boot-curtain');
if (curtain) {
  curtain.remove();
}

// Register offline-first Service Worker in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore registration failure in restricted environments
    });
  });
}
