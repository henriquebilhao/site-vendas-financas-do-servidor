import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { iniciarRastreio } from './landing/rastreio';

iniciarRastreio();
createRoot(document.getElementById('root')!).render(<App />);
