import { Suspense, lazy, useEffect, useState } from 'react'
import useRevelar from '../hooks/useRevelar.js'
import { forca, ligarAnimacao, limita } from '../animacao.js'

// Three.js fica num arquivo separado, fora do carregamento inicial
const carregarAmpulheta = () => import('./Ampulheta3D.jsx')
const Ampulheta3D = lazy(carregarAmpulheta)

// Quando montar a ampulheta. O arquivo baixa depois que a página abriu (as fotos têm a vez).
// Montar a cena trava a tela por um instante, então espera a rolagem parar; se a pessoa chegar
// perto da seção antes disso, monta na hora.
function useHoraDaAmpulheta(ref) {
  const [hora, setHora] = useState(false)
  useEffect(() => {
    if (hora) return
    let espera = 0
    let baixou = false
    const tentar = () => {
      clearTimeout(espera)
      if (baixou) espera = setTimeout(() => setHora(true), 500)
    }
    const baixar = () => {
      espera = setTimeout(() => {
        carregarAmpulheta().then(
          () => {
            baixou = true
            tentar()
          },
          () => {}, // sem rede agora: o observador abaixo tenta de novo quando chegar perto
        )
      }, 600)
    }
    if (document.readyState === 'complete') baixar()
    else window.addEventListener('load', baixar, { once: true })
    window.addEventListener('scroll', tentar, { passive: true })
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setHora(true), { rootMargin: '100% 0px' })
    io.observe(ref.current)
    return () => {
      clearTimeout(espera)
      window.removeEventListener('load', baixar)
      window.removeEventListener('scroll', tentar)
      io.disconnect()
    }
  }, [ref, hora])
  return hora
}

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
    const elsTipo = [...ref.current.querySelectorAll('[data-desliza]')]
    let ultimo = window.scrollY
    let velocidade = 0
    return ligarAnimacao(ref.current, {
      margem: '200px',
      passo: (a, { y, vh }) => {
        // saltos grandes (voltar à seção, link do menu) não contam como velocidade
        const delta = limita(y - ultimo, -200, 200)
        ultimo = y
        velocidade = (velocidade + (delta - velocidade) * 0.06) * 0.96
        if (Math.abs(velocidade) < 0.01) velocidade = 0

        // -1 quando a seção está entrando por baixo, 0 no centro, 1 saindo por cima
        const p = limita((vh / 2 - (a.topo - y + a.altura / 2)) / vh, -1.3, 1.3) * forca
        const v = limita(velocidade, -40, 40) * forca
        elsTipo.forEach((el) => {
          const dir = Number(el.dataset.desliza)
          el.style.transform = `translate3d(${(p * 70 * dir + v * 0.25 * dir).toFixed(1)}px, 0, 0)`
        })
        return velocidade !== 0 // o embalo ainda não acabou: pede mais um quadro
      },
    })
  }, [ref])
}

export default function SecaoTempo() {
  const [ref, visivel] = useRevelar()
  useMovimentoScroll(ref)
  const montarAmpulheta = useHoraDaAmpulheta(ref)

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
                {montarAmpulheta && <Ampulheta3D className="absolute inset-0 z-10" />}
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
