import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/800.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/homepage-redesign.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { applyCallDates } from './data/api';

applyCallDates();

const root = document.getElementById('root')!;
root.style.setProperty('--font-heading', 'Manrope, "IBM Plex Sans", system-ui, sans-serif');
root.style.setProperty('--font-body', 'Inter, "IBM Plex Sans", system-ui, sans-serif');
createRoot(root).render(<StrictMode><App /></StrictMode>);
