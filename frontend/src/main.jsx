import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f0f3a',
            color: '#e0e0eb',
            border: '1px solid #2d2d7a',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#b0ff00', secondary: '#030310' } },
          error: { iconTheme: { primary: '#ff6b35', secondary: '#030310' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
