import { currentRoute } from './paths';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/playfair-display/wght.css';
import './styles.css';
import './concept.css';
import { App } from './app';

const route = currentRoute(location.pathname);
const root = document.getElementById('root')!;
const app = <StrictMode><App route={route}/></StrictMode>;

if (root.hasChildNodes() && route !== '/book-a-consultation') hydrateRoot(root, app);
else createRoot(root).render(app);
