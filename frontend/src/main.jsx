import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { SecurityProvider } from './context/SecurityContext.jsx'
import { Toaster } from 'react-hot-toast'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SecurityProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0a1a2e',
            color: '#e2e8f0',
            border: '1px solid rgba(0,212,255,0.25)',
            borderRadius: '12px',
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />
    </SecurityProvider>
  </React.StrictMode>
)
