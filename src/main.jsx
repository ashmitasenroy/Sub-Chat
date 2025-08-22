import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { NhostProvider, NhostClient } from '@nhost/react';
import { NhostApolloProvider } from '@nhost/react-apollo';
import { Toaster } from 'react-hot-toast'; // Make sure Toaster is imported here

// CORRECT NHOST CONFIGURATION
const nhost = new NhostClient({
  subdomain: 'fdtwjdijnntncjuamsbh',
  region: 'ap-south-1'
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <NhostProvider nhost={nhost}>
      <NhostApolloProvider nhost={nhost}>
        <Toaster /> {/* Ensure Toaster is inside the providers */}
        <App />
      </NhostApolloProvider>
    </NhostProvider>
  </React.StrictMode>
);