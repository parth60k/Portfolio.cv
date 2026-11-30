import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/globals.css';
import { NotFoundSection } from './sections/NotFoundSection';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root mount element "#root" was not found in 404.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <NotFoundSection />
  </StrictMode>
);
