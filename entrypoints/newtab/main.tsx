import '@/assets/styles/globals.css';

import { Agentation } from 'agentation';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

const AGENTATION_ENDPOINT = 'http://localhost:4747';
const rootElement = document.getElementById('app');

if (!rootElement) {
  throw new Error('App root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <>
      <App />
      {import.meta.env.DEV ? <Agentation endpoint={AGENTATION_ENDPOINT} /> : null}
    </>
  </StrictMode>,
);
