// DEV-ONLY: Polyfill Web Crypto getRandomValues for non-secure HTTP contexts (LAN IP)
// This allows Keycloak to work when accessing via http://<LAN_IP>:<port>/ in development.
// Do NOT rely on this in production; use HTTPS instead.
import './polyfills/crypto'

import React from 'react'
import { createRoot } from 'react-dom/client'
// Typography Guide Implementation
import '@fontsource/inter/400.css' // Form fields, body text
import '@fontsource/inter/500.css' // Navbar, ritual cards  
import '@fontsource/inter/600.css' // Modal form fields, bold text
import '@fontsource/inter/700.css' // Button text, emphasis
import '@fontsource/merriweather/400.css' // Display text
import '@fontsource/merriweather/700.css' // Hero titles
import '@fontsource/roboto-mono/400.css' // Ritual IDs, metadata
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
