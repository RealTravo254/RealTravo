import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './lib/AuthContext';
import { isConfigured } from './lib/supabase';
import './styles.css';

function Setup() {
  return (
    <div className="authbox" style={{ maxWidth: 560 }}>
      <img src="/logo.png" alt="RealTravo" className="logo" />
      <h2 style={{ marginTop: 18 }}>Almost ready</h2>
      <p>The website cannot find your Supabase settings.</p>
      <p>Create a file named <code>.env</code> next to <code>package.json</code> with your
        <code> VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then restart <code>npm run dev</code>.</p>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isConfigured ? (
      <BrowserRouter>
        <AuthProvider><App /></AuthProvider>
      </BrowserRouter>
    ) : <Setup />}
  </React.StrictMode>
);