import { useEffect, useRef } from 'react'
import { forca, ligarAnimacao, limita, nativo, suaviza, topoNaSecao } from '../animacao.js'
import Foto from './Foto.jsx'

// Fatos enviados pela própria Dra. Lídia. Ela preferiu não citar o ano de inscrição
// na OAB nem a instituição da pós-graduação: não acrescentar.
const fatos = [
  { rotulo: 'Formação', texto: 'Direito pela Faculdade Afya (FESAR), em Redenção – PA' },
  { rotulo: 'Pós-graduação', texto: 'Direito Civil, Criminal e Previdenciário' },
  { rotulo: 'Origem', texto: 'Natural de Pau D’Arco – PA' },
]

// Tudo ligado ao scroll (vai e volta junto com a rolagem):
// - foto: sobe numa "cortina" de baixo para cima, desinchando do zoom, e o filete dourado se abre;
// - textos [data-surge]: cada um sobe e acende conforme passa pela parte de baixo da tela.
// A cortina são duas caixas que andam em sentidos opostos (a janela desce, o conteúdo sobe o
// mesmo tanto). Só transform: o celular move as camadas prontas, sem redesenhar a foto.
// Em celular/tablet com suporte, o navegador faz tudo isto pelo CSS (nativo()).
function useSurgeComScroll(secaoRef) {
  useEffect(() => {
    const secao = secaoRef.current
    const itens = [...secao.querySelectorAll('[data-surge]')]
    const foto = secao.querySelector('[data-foto]')
    const janela = secao.querySelector('[data-janela]')
    const conteudo = secao.querySelector('[data-conteudo]')
    const fotoImg = foto.querySelector('img')
    const arco = secao.querySelector('[data-arco]')

    let topos = []
    let topoFoto = 0
    let altFoto = 0
    let ultimos = []
    let ultFoto = -1

    return ligarAnimacao(secao, {
      medir: (a, { vh }) => {
        // data-surge = atraso extra, em fração da altura da tela
        const brutos = itens.map((el) => topoNaSecao(el, secao))
        // Seção de uma tela só (desktop): comprime as posições para o último texto terminar de
        // aparecer quando a seção encaixa na tela. No celular a seção é longa: posição real.
        const maior = Math.max(...brutos)
        const escala = a.altura <= vh * 1.15 ? Math.min(1, (vh * 0.52) / maior) : 1
        topos = brutos.map((y, i) => y * escala + (parseFloat(itens[i].dataset.surge) || 0) * vh)
        topoFoto = topoNaSecao(foto, secao)
        altFoto = foto.offsetHeight
        ultimos = []
        ultFoto = -1
      },
      passo: (a, { y, vh }) => {
        if (nativo()) return
        const base = a.topo - y

        itens.forEach((el, i) => {
          // 0 quando o elemento está em 95% da altura da tela, 1 quando chega a 65%
          const t = suaviza(limita((vh * 0.95 - (base + topos[i])) / (vh * 0.3), 0, 1))
          if (t === ultimos[i]) return
          ultimos[i] = t
          el.style.opacity = t.toFixed(3)
          el.style.transform = `translate3d(0, ${((1 - t) * 56 * forca).toFixed(1)}px, 0)`
          if (el.classList.contains('sobre-citacao')) el.style.setProperty('--t', t.toFixed(3))
        })

        // Foto: do momento em que o topo dela entra até o meio dela chegar ao centro da tela
        const tf = suaviza(limita((vh - base - topoFoto) / (vh * 0.5 + altFoto * 0.5), 0, 1))
        if (tf === ultFoto) return
        ultFoto = tf
        const k = ((1 - tf) * 100).toFixed(2)
        janela.style.transform = `translate3d(0, ${k}%, 0)`
        conteudo.style.transform = `translate3d(0, -${k}%, 0)`
        fotoImg.style.transform = `translate3d(0, ${((1 - tf) * -60 * forca).toFixed(1)}px, 0) scale(${(1 + (1 - tf) * 0.22 * forca).toFixed(4)})`
        arco.style.opacity = tf.toFixed(3)
        arco.style.transform = `scale(${(0.92 + tf * 0.08).toFixed(4)})`
      },
    })
  }, [secaoRef])
}

export default function SecaoSobre() {
  const ref = useRef(null)
  useSurgeComScroll(ref)

  return (
    <section
      id="sobre"
      ref={ref}
      aria-labelledby="sobre-titulo"
      className="relative isolate overflow-hidden bg-ink py-20 sm:py-24 lg:flex lg:min-h-[100svh] lg:items-center lg:py-20"
    >
      {/* Brilho dourado atrás da foto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-1/2 bg-[radial-gradient(50%_45%_at_60%_50%,rgba(201,163,91,0.18),transparent_70%)] lg:block"
      />

      <div className="wrap grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Texto */}
        <div className="order-2 lg:order-1">
          <p data-surge="0" className="font-sans text-[12px] font-semibold uppercase tracking-[0.28em] text-gold">
            Sobre a Dra. Lídia
          </p>
          <h2
            id="sobre-titulo"
            className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.08] text-paper sm:text-[2.8rem] lg:text-[3.1rem]"
          >
            <span data-surge="0" className="block">
              Um sonho que nasceu
            </span>
            <span data-surge="0.04" style={{ '--at': 0.04 }} className="text-gold-metal block">
              desde a infância
            </span>
          </h2>

          <p
            data-surge="0"
            className="mt-6 max-w-[34rem] text-[16px] font-light leading-relaxed text-paper/80 sm:text-[17px]"
          >
            Natural de Pau D’Arco – PA, a Dra. Lídia Sousa Pires saiu do ensino médio aos 17 anos já
            decidida pelo Direito. Formou-se pela Faculdade Afya (FESAR), em Redenção, e é pós-graduada
            em Direito Civil, Criminal e Previdenciário.
          </p>

          {/* Palavras dela */}
          <figure data-surge="0" className="sobre-citacao mt-9 max-w-[34rem]">
            <span aria-hidden="true" className="sobre-aspas font-serif leading-none">
              “
            </span>
            <blockquote className="font-serif text-[1.35rem] italic leading-snug text-paper sm:text-[1.55rem]">
              Escolhi a advocacia porque sempre enxerguei nela muito mais do que uma profissão: uma missão
              que exige dedicação, coragem, responsabilidade e compromisso com aqueles que confiam em
              nosso trabalho.
            </blockquote>
            <figcaption className="mt-4 font-sans text-[12px] font-semibold uppercase tracking-[0.24em] text-gold-light/80">
              Dra. Lídia Sousa Pires
            </figcaption>
          </figure>

          <dl className="mt-10 grid gap-5 border-t border-gold/20 pt-7 sm:grid-cols-3 sm:gap-6">
            {fatos.map((f, i) => (
              // no desktop os três ficam lado a lado: o atraso escalona a subida
              <div key={f.rotulo} data-surge={(i * 0.05).toFixed(2)} style={{ '--at': (i * 0.05).toFixed(2) }}>
                <dt className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">{f.rotulo}</dt>
                <dd className="mt-2 text-[14.5px] leading-snug text-paper/75">{f.texto}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Foto no Salão do Júri, centralizada e sem o vaso (foto-juri, editada a partir de
            lidia-juri.webp). Moldura com filete dourado em volta, centralizado (em Diferenciais
            o filete fica deslocado). Arco no topo foi descartado: cortava a placa do Salão do Júri. */}
        <div className="sobre-foto group relative order-1 mx-auto w-full max-w-[20rem] sm:max-w-[22rem] lg:order-2 lg:mr-0 lg:max-w-[25rem]">
          <div
            data-arco
            aria-hidden="true"
            className="absolute -inset-3 rounded-[32px] border border-gold/30 will-change-transform"
          />
          <div data-foto className="relative">
            <div data-janela className="overflow-hidden will-change-transform">
              <div
                data-conteudo
                className="relative overflow-hidden rounded-[24px] border border-gold/55 will-change-transform"
              >
                <div className="aspect-[5/8] transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                  <Foto
                    nome="foto-juri"
                    alt="Dra. Lídia Sousa Pires de beca, em frente ao Salão do Júri"
                    largura="800"
                    altura="1280"
                    className="h-full w-full bg-top object-cover object-top will-change-transform"
                  />
                </div>
                {/* Base escurecida para a parede clara se fundir ao preto */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
