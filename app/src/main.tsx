import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './styles/app.css';
import { App } from './App';
import { PwaStatus } from './components/PwaStatus';
import { initUserStore } from './lib/storage/userStore';
import { captureInstallPrompt } from './lib/install';

captureInstallPrompt();

// Load local user data first (fast, IndexedDB). Content is bundled, so the UI renders immediately after.
initUserStore().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
        <App />
        <PwaStatus />
      </BrowserRouter>
    </StrictMode>
  );
});

// Ask the browser to keep our storage (reduces eviction of offline data / profiles).
navigator.storage?.persist?.().catch(() => {});
