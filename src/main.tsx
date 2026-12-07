import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { iniciarRastreio } from './landing/rastreio';
import { iniciarProximaDobra } from './landing/proxima-dobra';

iniciarRastreio();
iniciarProximaDobra();
createRoot(document.getElementById('root')!).render(<App />);
