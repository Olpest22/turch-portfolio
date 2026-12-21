import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './zhar.css';
import '../../shared/kit/interaction-kit.js';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
