import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import App from './App'
import { wedding as w } from './config/wedding'

document.title = `${w.couple.a} e ${w.couple.b} — Convite de casamento`
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
