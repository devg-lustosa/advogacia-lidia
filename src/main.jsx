import React from 'react'
import ReactDOM from 'react-dom/client'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import App from './App.jsx'
import './index.css'

// Rolagem suave em toda a página: cada giro da rodinha vira um deslize contínuo
// em vez de saltos de 100px. Com isso as animações ligadas ao scroll (ampulheta,
// folhas, estátua) andam quadro a quadro, sem tranco. Toque no celular fica nativo.
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true })
function rodar(tempo) {
  lenis.raf(tempo)
  requestAnimationFrame(rodar)
}
requestAnimationFrame(rodar)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
