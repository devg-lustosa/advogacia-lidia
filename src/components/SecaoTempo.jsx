import { Suspense, lazy, useEffect } from 'react'
import useRevelar from '../hooks/useRevelar.js'

// Three.js só carrega quando a seção existe na página, sem pesar o hero
const Ampulheta3D = lazy(() => import('./Ampulheta3D.jsx'))

const prazos = [
  { valor: '24h', texto: 'para a audiência de custódia depois de uma prisão' },
  { valor: '2 anos', texto: 'para entrar com ação trabalhista após sair do emprego' },
  { valor: '10 anos', texto: 'para pedir a revisão de um benefício do INSS' },
]

// Liga a tipografia gigante ao scroll: as duas linhas deslizam em sentidos opostos pela
// posição da seção, com um empurrão da velocidade (com inércia). Só roda com a seção na tela.
// As folhas ficam em FolhasViajantes, numa camada que cobre as seções 2 e 3.
function useMovimentoScroll(ref) {
  useEffect(() => {
    const secao = ref.current
    // Com "reduzir movimento" ligado no sistema, o movimento fica mais suave, mas não para
    const forca = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.7 : 1
    const elsTipo = [...secao.querySelectorAll('[data-desliza]')]

    let quadro = 0
    let ativo = false
    let ultimo = window.scrollY
    let velocidade = 0

    let parado = false
    function passo() {
      const y = window.scrollY
      // página parada e o embalo do texto já acabou: nada a recalcular neste quadro
      if (y === ultimo && Math.abs(velocidade) < 0.01) {
        if (parado) {
          if (ativo) quadro = requestAnimationFrame(passo)
          return
        }
        parado = true // ainda desenha este quadro, para assentar no lugar exato
        velocidade = 0
      } else {
        parado = false
      }
      velocidade += (y - ultimo - velocidade) * 0.06
      velocidade *= 0.96
      ultimo = y

      const r = secao.getBoundingClientRect()
      // -1 quando a seção está entrando por baixo, 0 no centro, 1 saindo por cima
      const p = Math.max(-1.3, Math.min(1.3, (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight)) * forca
      const v = Math.max(-40, Math.min(40, velocidade)) * forca

      elsTipo.forEach((el) => {
        const dir = Number(el.dataset.desliza)
        el.style.transform = `translate3d(${(p * 70 * dir + v * 0.25 * dir).toFixed(1)}px, 0, 0)`
      })

      if (ativo) quadro = requestAnimationFrame(passo)
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !ativo) {
          ativo = true
          ultimo = window.scrollY
          quadro = requestAnimationFrame(passo)
        } else if (!e.isIntersecting) {
          ativo = false
          cancelAnimationFrame(quadro)
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(secao)
    return () => {
      ativo = false
      cancelAnimationFrame(quadro)
      io.disconnect()
    }
  }, [ref])
}

export default function SecaoTempo() {
  const [ref, visivel] = useRevelar()
  useMovimentoScroll(ref)

  return (
    <section
      id="prazos"
      ref={ref}
      aria-labelledby="prazos-titulo"
      className={`revelar relative isolate overflow-hidden bg-ink py-24 sm:py-28 lg:py-[4.5rem] ${visivel ? 'is-visivel' : ''}`}
    >
      {/* Fundo: brilhos dourados difusos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_75%_45%,rgba(201,163,91,0.16),transparent_70%),radial-gradient(40%_40%_at_10%_80%,rgba(201,163,91,0.08),transparent_70%)]"
      />

      <div className="wrap">
        <div className="relative">
          <div className="cartao relative grid overflow-hidden rounded-[22px] bg-[linear-gradient(120deg,#f4efe4_0%,#ece3d1_55%,#e4d6bb_100%)] text-ink shadow-[0_40px_120px_-40px_rgba(201,163,91,0.45)] ring-1 ring-gold/30 lg:grid-cols-[1fr_1.1fr] lg:overflow-visible">
            {/* Texto */}
            <div className="relative z-10 px-7 pb-4 pt-12 sm:px-12 sm:pt-16 lg:py-16 lg:pl-16 lg:pr-6">
              <p className="revelar-item text-[12px] font-semibold uppercase tracking-[0.28em] text-gold-deep" style={{ '--d': '0ms' }}>
                Prazos e direitos
              </p>
              <h2
                id="prazos-titulo"
                className="revelar-item mt-4 font-serif text-[2.2rem] font-medium leading-[1.08] text-ink sm:text-[2.7rem] lg:text-[3rem]"
                style={{ '--d': '120ms' }}
              >
                No Direito, o tempo
                <span className="block text-[#7a5a2c]">também é parte da defesa</span>
              </h2>
              <div className="revelar-item mt-6 space-y-4 text-[16px] leading-relaxed text-ink/80 sm:text-[17px]" style={{ '--d': '240ms' }}>
                <p>
                  Uma prisão em flagrante, um benefício negado pelo INSS, uma demissão ou um contrato
                  descumprido: cada situação tem prazos próprios, e perder um deles pode fechar portas
                  que estavam abertas.
                </p>
                <p>
                  Por isso o atendimento começa ouvindo a sua história com calma e organizando
                  documentos e datas. Você sai da primeira conversa sabendo onde está e quais
                  caminhos existem.
                </p>
              </div>

              <dl className="revelar-item mt-9 grid grid-cols-3 gap-4 border-t border-gold-deep/25 pt-6 sm:gap-6" style={{ '--d': '360ms' }}>
                {prazos.map((p) => (
                  <div key={p.valor}>
                    <dt className="font-serif text-[1.7rem] font-semibold leading-none text-gold-deep sm:text-[2.1rem]">
                      {p.valor}
                    </dt>
                    <dd className="mt-2 text-[12.5px] leading-snug text-ink/65 sm:text-[13.5px]">{p.texto}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Visual: tipografia gigante atrás + ampulheta 3D na frente */}
            <div className="relative h-[460px] sm:h-[540px] lg:h-auto lg:min-h-[600px]">
              <p
                aria-hidden="true"
                className="tipo-gigante pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 select-none text-center font-serif font-bold uppercase leading-[0.86] lg:-right-24 lg:left-auto lg:text-right"
              >
                <span data-desliza="-1" className="block will-change-transform">
                  <span className="tipo-linha inline-block">Tempo &amp;</span>
                </span>
                <span data-desliza="1" className="block will-change-transform">
                  <span className="tipo-linha inline-block" style={{ '--d': '140ms' }}>
                    Direito
                  </span>
                </span>
              </p>
              <div aria-hidden="true" className="absolute bottom-[14%] left-1/2 lg:bottom-[9%] z-0 h-10 w-[46%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(60,40,10,0.35),transparent)] blur-md" />
              <Suspense fallback={null}>
                <Ampulheta3D className="absolute inset-0 z-10" />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
