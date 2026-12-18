import React from 'react'
import ReactDOM from 'react-dom/client'
import 'lenis/dist/lenis.css'
// Liga a rolagem suave (Lenis) da página inteira; o menu usa o mesmo módulo
import './rolagem.js'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
