import React from 'react';
import { createRoot } from 'react-dom/client';
import RootApp from './App'; // Importa RootApp, não App.
import './index.css';

createRoot(document.getElementById('root')!).render(<RootApp />);
