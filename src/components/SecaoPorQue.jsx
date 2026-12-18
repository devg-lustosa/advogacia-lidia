import { useEffect, useRef } from 'react'
import useRevelar from '../hooks/useRevelar.js'
import { whatsappLink } from '../data/contato.js'
import { img } from '../data/img.js'
import { IconeWhatsApp } from './Icones.jsx'

// Degradês que apagam as bordas da foto da estátua (esquerda, baixo e topo) e a mesa embaixo
const MASCARA_OBJETO = [
  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.3) 18%, #000 40%)',
  // a mesa ocupa o terço de baixo da foto: some toda; a base da estátua sai do escuro
  'linear-gradient(to top, transparent 0%, transparent 14%, rgba(0,0,0,0.4) 34%, #000 54%)',
  'linear-gradient(to bottom, transparent 0%, #000 14%)',
].join(', ')

// O objeto da borda (estátua da Têmis) sobe devagar e cresce um pouco enquanto a seção atravessa a tela
function useParallaxObjeto(secaoRef, imgRef) {
  useEffect(() => {
    const secao = secaoRef.current
    const img = imgRef.current
    const forca = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.7 : 1
    let quadro = 0
    let ativo = false
    let atual = 0
    // página parada e estátua já assentada: nada a recalcular neste quadro
    let ultY = NaN
    let ultTela = ''
    let alvo = 0

    function passo() {
      const y = window.scrollY
      const tela = `${window.innerHeight}x${window.innerWidth}`
      if (y !== ultY || tela !== ultTela) {
        ultY = y
        ultTela = tela
        const r = secao.getBoundingClientRect()
        alvo = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight))
      } else if (Math.abs(alvo - atual) < 0.0005) {
        if (ativo) quadro = requestAnimationFrame(passo)
        return
      }
      atual += (alvo - atual) * 0.08 // segue o scroll com suavidade
      img.style.transform = `translate3d(0, ${(-atual * 45 * forca).toFixed(1)}px, 0) scale(${(1.04 + atual * 0.03 * forca).toFixed(4)})`
      if (ativo) quadro = requestAnimationFrame(passo)
    }

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !ativo) {
        ativo = true
        quadro = requestAnimationFrame(passo)
      } else if (!e.isIntersecting) {
        ativo = false
        cancelAnimationFrame(quadro)
      }
    })
    io.observe(secao)
    return () => {
      ativo = false
      cancelAnimationFrame(quadro)
      io.disconnect()
    }
  }, [secaoRef, imgRef])
}

// Diferenciais: confirmar com a Dra. Lídia antes de publicar
const motivos = [
  {
    titulo: 'Atendimento direto com a advogada',
    texto: 'Você conversa com quem cuida do seu processo, do primeiro contato até a última audiência.',
  },
  {
    titulo: 'Explicação em linguagem simples',
    texto: 'Cada passo é explicado antes de ser dado, para você decidir sabendo o que está em jogo.',
  },
  {
    titulo: 'Em Redenção ou de qualquer lugar',
    texto: 'Escritório no centro da cidade e atendimento on-line para quem está em outra cidade ou estado.',
  },
]

export default function SecaoPorQue() {
  const [ref, visivel] = useRevelar(0.25)
  const objetoRef = useRef(null)
  useParallaxObjeto(ref, objetoRef)

  return (
    <section
      id="por-que"
      ref={ref}
      aria-labelledby="por-que-titulo"
      className={`revelar relative isolate overflow-hidden bg-ink py-20 sm:py-24 lg:flex lg:min-h-[100svh] lg:items-center lg:py-20 ${visivel ? 'is-visivel' : ''}`}
    >
      {/* Luz dourada atrás das peças */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[45%] bg-[radial-gradient(55%_50%_at_75%_55%,rgba(201,163,91,0.28),transparent_70%)] lg:block"
      />

      {/* Estátua da Têmis (balança e espada) na borda direita (telas a partir de 1400px).
          Foto: Katrin Bolovtsova / Pexels (Licença Pexels), recortada na estátua.
          O fundo escuro some no preto da seção (mix-blend lighten); a mesa embaixo se desfaz
          na máscara e a estátua desliza com o scroll. */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 z-0 hidden w-[24%] min-[1400px]:block">
        <img
          ref={objetoRef}
          src={img('temis-estatua.jpg')}
          alt=""
          width="620"
          height="1060"
          loading="lazy"
          className="objeto-revela absolute bottom-[8%] right-[-16%] h-[80%] w-auto max-w-none mix-blend-lighten will-change-transform"
          style={{
            // contraste alto empurra o fundo da foto pro preto; brilho compensa a estátua
            filter: 'sepia(0.3) saturate(1.25) brightness(1.12) contrast(1.3)',
            // degradê nas quatro bordas: a foto nasce do escuro, sem linha de corte
            WebkitMaskImage: MASCARA_OBJETO,
            WebkitMaskComposite: 'source-in',
            maskImage: MASCARA_OBJETO,
            maskComposite: 'intersect',
          }}
        />
      </div>

      {/* Folga à direita só quando a estátua encosta no conteúdo: diminui conforme a tela
          alarga e zera em monitores largos (antes era % da tela e espremia o texto no ultrawide) */}
      <div className="wrap relative z-10 grid items-center gap-12 lg:grid-cols-[0.95fr_1fr] lg:gap-14 min-[1400px]:pr-[max(2.5rem,calc(38rem_-_26vw))]">
        {/* Foto da advogada inteira, em moldura dourada fina (filete + moldura deslocada atrás) */}
        <div className="foto-revela group relative mx-auto w-full max-w-[21rem] sm:max-w-[23rem] lg:mx-0 lg:ml-auto lg:w-auto lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-3 rounded-[20px] border border-gold/25 transition-transform duration-700 ease-out group-hover:translate-x-4 group-hover:translate-y-4"
          />
          <div className="relative rounded-[20px] border border-gold/55 bg-ink-soft p-[7px] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9),0_0_40px_-10px_rgba(201,163,91,0.25)]">
            <div className="aspect-[9/16] overflow-hidden rounded-[14px] lg:h-[min(76svh,46rem)]">
              <img
                src={img('lidia-delegacia.webp')}
                alt="Dra. Lídia Sousa Pires em frente à Delegacia de Polícia Civil de Redenção"
                width="720"
                height="1280"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                style={{ filter: 'brightness(0.92) contrast(1.05) saturate(0.9) sepia(0.08)' }}
              />
            </div>
          </div>
        </div>

        {/* Texto */}
        <div className="max-w-[34rem] min-[1400px]:max-w-[31rem] 2xl:max-w-[34rem]">
          <h2
            id="por-que-titulo"
            className="revelar-item font-serif text-[2.3rem] font-medium leading-[1.08] text-paper sm:text-[2.8rem] lg:text-[3.1rem]"
            style={{ '--d': '0ms' }}
          >
            Por que escolher
            <span className="text-gold-metal block">a Dra. Lídia Sousa?</span>
          </h2>

          <p
            className="revelar-item mt-6 text-[16px] font-light leading-relaxed text-paper/80 sm:text-[17px]"
            style={{ '--d': '120ms' }}
          >
            Cada caso chega com uma história diferente, e é assim que ele é tratado: sem modelo
            pronto e sem pressa para encaixar você numa fórmula.
          </p>

          <ol className="mt-8 space-y-6">
            {motivos.map((m, i) => (
              <li
                key={m.titulo}
                className="revelar-item flex gap-5 border-t border-gold/20 pt-6"
                style={{ '--d': `${240 + i * 120}ms` }}
              >
                <span className="font-serif text-[1.6rem] font-semibold leading-none text-gold">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-[17px] font-medium text-paper">{m.titulo}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-paper/65">{m.texto}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="revelar-item mt-9" style={{ '--d': '640ms' }}>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-contorno w-full sm:w-auto"
            >
              <IconeWhatsApp className="h-5 w-5" />
              Agendar uma conversa
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
