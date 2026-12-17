import React from 'react';
import { createRoot } from 'react-dom/client';
import BriefApp from './components/BriefApp.jsx';
import '../stylesheets/style.css';

const mount = document.getElementById('app');
if (mount) createRoot(mount).render(<BriefApp />);