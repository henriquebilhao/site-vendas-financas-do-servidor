import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { iniciarProximaDobra } from './landing/proxima-dobra';
iniciarProximaDobra();
createRoot(document.getElementById('root')!).render(<App />);
