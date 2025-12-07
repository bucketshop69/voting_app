import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import {
  autoDiscover, backpack,
  createClient, phantom, solflare
} from '@solana/client';

import { SolanaProvider } from '@solana/react-hooks';

const walletConnectors = [...phantom(), ...solflare(), ...backpack(), ...autoDiscover()];
const client = createClient({
  cluster: 'localhost',
  walletConnectors,
  endpoint: "http://127.0.0.1:8899"
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SolanaProvider client={client} query={{ suspense: true }}>
      <App />
    </SolanaProvider>
  </StrictMode>,
)
