import { useEffect, useState } from 'react'
import { IconeWhatsApp } from './Icones.jsx'
import { whatsappLink } from '../data/contato.js'

// Botão fixo no canto: aparece quando o botão do topo sai da tela e some no rodapé
// (lá já há o botão de WhatsApp, e o flutuante cobriria o "Voltar ao topo").
// No desktop o rótulo abre ao passar o mouse.
export default function WhatsAppFlutuante() {
  const [rolou, setRolou] = useState(false)
  const [noRodape, setNoRodape] = useState(false)
  const visivel = rolou && !noRodape

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > window.innerHeight * 0.6)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })

    const rodape = document.getElementById('contato')
    // considera "no rodapé" quando a chamada dele já passou do terço de baixo da tela
    const io = rodape && new IntersectionObserver(([e]) => setNoRodape(e.isIntersecting), { rootMargin: '0px 0px -35% 0px' })
    if (io) io.observe(rodape)
    return () => {
      window.removeEventListener('scroll', aoRolar)
      if (io) io.disconnect()
    }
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
