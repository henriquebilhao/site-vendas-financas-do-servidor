import { createRoot } from 'react-dom/client';
import Diagnostico from './Diagnostico';
import '../index.css';
import { iniciarRastreio } from '../landing/rastreio';

iniciarRastreio();
createRoot(document.getElementById('root')!).render(<Diagnostico />);
