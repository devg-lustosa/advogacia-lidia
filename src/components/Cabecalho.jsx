import { useEffect, useRef, useState } from 'react'
import { IconeWhatsApp } from './Icones.jsx'
import { contato, whatsappLink } from '../data/contato.js'
import { img } from '../data/img.js'
import { lenis, irPara } from '../rolagem.js'

// Itens do menu: id da seção de destino. "Prazos" saiu do menu (a seção continua na página)
// para o menu caber em telas de 1024px.
const itens = [
  { id: 'inicio', rotulo: 'Início' },
  { id: 'sobre', rotulo: 'Sobre' },
  { id: 'por-que', rotulo: 'Diferenciais' },
  { id: 'areas', rotulo: 'Áreas de atuação' },
  { id: 'duvidas', rotulo: 'Dúvidas' },
]

// Seção que ocupa o meio da tela: o link dela fica marcado no menu
function useSecaoAtiva() {
  const [ativa, setAtiva] = useState('inicio')
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => e.isIntersecting && setAtiva(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    // o rodapé (#contato) também é observado: nele nenhum link do menu fica marcado
    ;[...itens.map((i) => i.id), 'contato'].forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  return ativa
}

export default function Cabecalho() {
  const [rolou, setRolou] = useState(false)
  const [aberto, setAberto] = useState(false)
  const ativa = useSecaoAtiva()
  const botaoRef = useRef(null)
  const painelRef = useRef(null)

  // Fundo escuro com desfoque assim que a página sai do topo
  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  // Menu do celular aberto: trava a rolagem, Esc fecha, foco vai pro primeiro link
  useEffect(() => {
    if (!aberto) return
    lenis.stop()
    document.documentElement.style.overflow = 'hidden'
    painelRef.current?.querySelector('a')?.focus()
    const aoTeclar = (e) => {
      if (e.key === 'Escape') {
        setAberto(false)
        botaoRef.current?.focus()
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => {
      lenis.start()
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto])

  // Fecha o menu desktop/celular sozinho ao passar para a largura grande
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const aoMudar = () => mq.matches && setAberto(false)
    mq.addEventListener('change', aoMudar)
    return () => mq.removeEventListener('change', aoMudar)
  }, [])

  const navegar = (e, id) => {
    e.preventDefault()
    setAberto(false)
    // espera o painel fechar e a rolagem destravar antes de deslizar
    requestAnimationFrame(() => irPara(id))
  }

  return (
    <>
    <header
      className={`cabecalho fixed inset-x-0 top-0 z-50 ${rolou && !aberto ? 'cabecalho--rolou' : ''}`}
    >
      <div className="wrap flex h-[72px] items-center justify-between gap-6 lg:h-20">
        <a
          href="#inicio"
          onClick={(e) => navegar(e, 'inicio')}
          className="cabecalho-marca group flex items-center gap-3 rounded-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
        >
          <img src={img('temis-logo.png')} alt="" width="156" height="205" className="h-10 w-auto lg:h-11" />
          <span className="whitespace-nowrap font-sans text-[12px] font-semibold uppercase leading-tight tracking-[0.2em] text-gold-light">
            Dra. Lídia Sousa
            <span className="block text-[10px] font-medium tracking-[0.26em] text-paper/55">{contato.oab}</span>
          </span>
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {itens.map(({ id, rotulo }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => navegar(e, id)}
                  aria-current={ativa === id ? 'true' : undefined}
                  className="menu-link"
                >
                  {rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold hidden min-h-[46px] whitespace-nowrap px-5 text-[13px] lg:inline-flex"
          >
            <IconeWhatsApp className="h-[18px] w-[18px]" />
            {/* até 1280px só "Agendar", para o menu caber sem quebrar linha */}
            Agendar<span className="hidden xl:inline">&nbsp;atendimento</span>
          </a>

          <button
            ref={botaoRef}
            type="button"
            onClick={() => setAberto((v) => !v)}
            aria-expanded={aberto}
            aria-controls="menu-celular"
            aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            className={`menu-botao lg:hidden ${aberto ? 'menu-botao--aberto' : ''}`}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>

      {/* Menu do celular: tela cheia, links grandes em serifa entrando um a um.
          Fica fora do <header>: o desfoque do cabeçalho prenderia um filho "fixed" dentro dele. */}
      <div
        id="menu-celular"
        ref={painelRef}
        className={`menu-painel lg:hidden ${aberto ? 'menu-painel--aberto' : ''}`}
        aria-hidden={!aberto}
      >
        <nav aria-label="Principal no celular" className="wrap flex min-h-full flex-col pb-10 pt-28">
          <ul className="space-y-1">
            {itens.map(({ id, rotulo }, i) => (
              <li key={id} className="menu-painel-item" style={{ '--i': i }}>
                <a
                  href={`#${id}`}
                  onClick={(e) => navegar(e, id)}
                  aria-current={ativa === id ? 'true' : undefined}
                  className="menu-painel-link"
                >
                  <span className="font-sans text-[12px] tracking-[0.2em] text-gold/70">0{i + 1}</span>
                  {rotulo}
                </a>
              </li>
            ))}
          </ul>

          <div className="menu-painel-item mt-auto pt-10" style={{ '--i': itens.length }}>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-gold w-full">
              <IconeWhatsApp className="h-5 w-5" />
              Agendar atendimento
            </a>
            <p className="mt-5 text-center text-[13px] text-paper/55">
              {contato.telefone} · Centro, Redenção – PA
            </p>
          </div>
        </nav>
      </div>
    </>
  )
}
