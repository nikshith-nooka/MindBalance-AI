import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { PrefsProvider } from './hooks/usePrefs';
import { SafetyProvider } from './components/ui/Safety';
import { ToastProvider } from './components/ui/Toast';
import { OfflineBanner } from './components/ui/Offline';
import UpdatePrompt from './components/ui/UpdatePrompt';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <PrefsProvider>
      <ToastProvider>
        <SafetyProvider>
          <OfflineBanner />
          <App />
          <UpdatePrompt />
        </SafetyProvider>
      </ToastProvider>
    </PrefsProvider>
  </React.StrictMode>
);
