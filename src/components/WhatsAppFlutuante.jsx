import { useEffect, useState } from 'react'
import { IconeWhatsApp } from './Icones.jsx'
import { whatsappLink } from '../data/contato.js'

// Botão fixo no canto: aparece quando o botão do topo sai da tela.
// No desktop o rótulo abre ao passar o mouse.
export default function WhatsAppFlutuante() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > window.innerHeight * 0.6)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      tabIndex={visivel ? 0 : -1}
      aria-hidden={!visivel}
      className={`zap-flutuante ${visivel ? 'zap-flutuante--visivel' : ''}`}
    >
      <span className="zap-flutuante-rotulo" aria-hidden="true">
        Conversar no WhatsApp
      </span>
      <span className="zap-flutuante-icone">
        <IconeWhatsApp className="h-7 w-7" />
      </span>
    </a>
  )
}
