import { useEffect, useRef } from 'react'
import { areas } from './SecaoAreas.jsx'

// Versão "pastas de arquivo" da seção de áreas. A seção fica presa na tela e,
// a cada trecho de scroll, a pasta da próxima área sobe e cobre a anterior, que recua
// e deixa só a aba à mostra. As que ainda vão chegar esperam embaixo, só com a aba.
// Para voltar ao grid de cartões: trocar no App.jsx (SecaoAreas no lugar desta).

const n = areas.length
const PASSO = 80 // vh de rolagem por pasta
const TOPO = 16 * (n - 1) + 40 // espaço acima da pasta atual para as abas das anteriores
const ESPERA = 30 // distância entre as abas das pastas que ainda vão subir

const limita = (v, a, b) => Math.min(b, Math.max(a, v))
const suaviza = (t) => t * t * (3 - 2 * t)
const doisDigitos = (v) => String(v).padStart(2, '0')

export default function SecaoAreasPastas() {
  const secaoRef = useRef(null)
  const pilhaRef = useRef(null)
  const pastasRef = useRef([])
  const conteudosRef = useRef([])
  const sombrasRef = useRef([])
  const contadorRef = useRef(null)
  const barraRef = useRef(null)

  useEffect(() => {
    const secao = secaoRef.current
    const pilha = pilhaRef.current
    let altura = 0
    const medir = () => {
      altura = pilha.clientHeight
    }
    medir()
    window.addEventListener('resize', medir)

    let quadro = 0
    let ativo = false
    let ultimoAtual = -1
    // página parada (mesma rolagem e mesmo tamanho de tela): nada a recalcular neste quadro
    let ultY = NaN
    let ultTela = ''

    function passo() {
      const y = window.scrollY
      const tela = `${window.innerHeight}x${window.innerWidth}`
      if (y === ultY && tela === ultTela) {
        if (ativo) quadro = requestAnimationFrame(passo)
        return
      }
      ultY = y
      ultTela = tela
      const r = secao.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const bruto = limita(-r.top / total, 0, 1) * (n - 1)
      // cada pasta descansa um pouco no lugar antes da próxima começar a subir
      const base = Math.floor(bruto)
      const p = Math.min(n - 1, base + suaviza(limita((bruto - base - 0.15) / 0.7, 0, 1)))
      const espia = altura - TOPO - 96 // posição da próxima pasta, só com a aba aparecendo

      pastasRef.current.forEach((el, i) => {
        const d = i - p
        let y
        if (d <= 0) y = d * 16 // já vista: recua pra cima, deixa a aba
        else if (d <= 1) y = d * espia // subindo
        else y = espia + (d - 1) * ESPERA // esperando na fila
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
        sombrasRef.current[i].style.opacity = d < 0 ? Math.min(0.7, -d * 0.35).toFixed(3) : '0'
        const c = conteudosRef.current[i]
        c.style.opacity = limita(1 - Math.abs(d) * 1.6, 0, 1).toFixed(3)
        c.style.transform = `translate3d(0, ${(limita(d, 0, 1) * 40).toFixed(1)}px, 0)`
      })

      const atual = Math.round(p)
      if (atual !== ultimoAtual) {
        ultimoAtual = atual
        contadorRef.current.textContent = `${doisDigitos(atual + 1)} / ${doisDigitos(n)}`
      }
      barraRef.current.style.transform = `scaleX(${((p + 1) / n).toFixed(4)})`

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
    passo()

    return () => {
      ativo = false
      cancelAnimationFrame(quadro)
      io.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])

  return (
    <section
      id="areas"
      ref={secaoRef}
      aria-labelledby="areas-titulo"
      className="relative bg-ink"
      style={{ height: `calc(100svh + ${(n - 1) * PASSO}vh)` }}
    >
      <div className="sticky top-0 isolate flex h-[100svh] flex-col overflow-hidden pb-5 pt-[92px] lg:pb-8 lg:pt-28">
        <div aria-hidden="true" className="areas-fundo pointer-events-none absolute inset-0 -z-10" />

        <div className="wrap flex items-end justify-between gap-8">
          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-paper/60 sm:text-[12px]">
              <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-px rotate-45 bg-gold" />
              Onde a Dra. Lídia atua ·{' '}
              <span ref={contadorRef} className="text-gold-light">
                01 / {doisDigitos(n)}
              </span>
            </p>
            <h2
              id="areas-titulo"
              className="text-gold-metal mt-2 font-serif text-[2rem] font-semibold uppercase leading-none tracking-[0.02em] sm:text-[2.6rem] lg:text-[3rem]"
            >
              Áreas do Direito
            </h2>
          </div>
          <div className="hidden max-w-[21rem] pb-1 md:block">
            <p className="text-[14px] leading-relaxed text-paper/60">
              Do flagrante à aposentadoria, cada caso com atendimento direto da advogada.
            </p>
            <div className="mt-4 h-px w-full bg-gold/15">
              <div ref={barraRef} className="h-px origin-left bg-gold" style={{ transform: `scaleX(${1 / n})` }} />
            </div>
          </div>
        </div>

        <div className="wrap mt-5 min-h-0 flex-1 lg:mt-8">
          <div ref={pilhaRef} className="relative h-full overflow-hidden">
            {areas.map(({ rotulo = 'Direito', nome, Icone, frase, itens }, i) => (
              <article
                key={nome}
                ref={(el) => (pastasRef.current[i] = el)}
                aria-labelledby={`pasta-${i}`}
                className="pasta absolute inset-x-0 will-change-transform"
                style={{ top: TOPO, height: `calc(100% - ${TOPO + 56}px)`, zIndex: i + 1 }}
              >
                <div className="pasta-aba" style={{ left: `${2 + i * (96 / n)}%`, width: `${96 / n - 1.5}%` }}>
                  <span className="text-gold">{doisDigitos(i + 1)}</span>
                  <span className="hidden truncate sm:inline">{rotulo === 'Direito' ? nome : 'Licitações'}</span>
                </div>

                <div
                  ref={(el) => (conteudosRef.current[i] = el)}
                  className="grid h-full grid-cols-1 gap-10 p-6 pb-14 sm:p-9 sm:pb-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:p-10 lg:pb-14"
                >
                  {/* Vitrine do ícone (no lugar da foto da referência) */}
                  <div className="pasta-vitrine relative hidden place-items-center overflow-hidden rounded-[12px] lg:grid">
                    <span className="pasta-numero absolute -bottom-6 right-3 font-serif leading-none">{doisDigitos(i + 1)}</span>
                    <svg viewBox="0 0 48 48" className="relative h-36 w-36 text-gold-light xl:h-44 xl:w-44" aria-hidden="true">
                      <Icone />
                    </svg>
                  </div>

                  <div className="flex min-h-0 min-w-0 flex-col justify-center">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-paper/50">
                      Pasta {doisDigitos(i + 1)} · {rotulo}
                    </p>
                    <h3
                      id={`pasta-${i}`}
                      className="text-gold-metal mt-2 font-serif text-[1.95rem] font-semibold uppercase leading-[0.95] sm:text-[3.4rem] xl:text-[4.2rem]"
                    >
                      {nome}
                    </h3>
                    <p className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-paper/70 sm:text-base">{frase}</p>
                    <ul className="mt-6 grid gap-x-8 gap-y-2.5 border-t border-gold/15 pt-5 sm:grid-cols-2">
                      {itens.map((item) => (
                        <li key={item} className="flex gap-3 text-[14px] leading-snug text-paper/80">
                          <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-gold" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Escurece a pasta quando outra chega por cima */}
                <div
                  ref={(el) => (sombrasRef.current[i] = el)}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[14px] bg-black opacity-0"
                />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
