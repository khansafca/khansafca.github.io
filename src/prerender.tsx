import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Home } from './pages/Home';
import { ListView } from './pages/ListView';

export const pages = {
  'index.html': () => renderToString(<StrictMode><Home /></StrictMode>),
  'list/index.html': () => renderToString(<StrictMode><ListView /></StrictMode>),
};
