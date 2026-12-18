import { useEffect, useId, useRef, useState } from 'react'
import { IconeWhatsApp } from './Icones.jsx'
import { whatsappLink } from '../data/contato.js'
import { img } from '../data/img.js'

// RASCUNHO: respostas montadas só com o que já se sabe (on-line em todo o Brasil,
// escritório no centro, ao lado do Cartório de Notas). CONFIRMAR cada uma com a Dra. Lídia.
// Valores nunca aparecem na página (regra de publicidade da OAB).
const perguntas = [
  {
    p: 'Atende on-line?',
    r: 'Sim, para todo o Brasil. A conversa começa pelo WhatsApp e os documentos podem ser enviados por foto ou PDF, sem precisar ir ao escritório.',
  },
  {
    p: 'Quanto custa a consulta?',
    r: 'O valor depende do tipo de caso e segue a tabela de honorários da OAB/PA. Ele é informado antes de qualquer compromisso, para você decidir com tudo às claras.',
  },
  {
    p: 'Que documentos levo?',
    r: 'Documento com foto, CPF e comprovante de residência, mais o que tiver sobre o caso: contratos, mensagens, carta do INSS, carteira de trabalho ou boletim de ocorrência. Na dúvida, pergunte pelo WhatsApp o que separar.',
  },
  {
    p: 'Atende fora de Redenção?',
    r: 'Sim. Quem mora em outra cidade ou estado é atendido on-line. Para quem prefere ir pessoalmente, o escritório fica no centro de Redenção, ao lado do Cartório de Notas.',
  },
]

const INTRO =
  'As perguntas que mais chegam pelo WhatsApp, respondidas aqui para você chegar à conversa já sabendo como funciona.'
const MSG_DUVIDA = 'Olá, Dra. Lídia Sousa! Vim pelo site e tenho uma dúvida.'

const limita = (v, a, b) => Math.min(b, Math.max(a, v))
const suaviza = (t) => t * t * (3 - 2 * t)

// Distância do elemento até o topo da seção, sem contar transform
function topoNaSecao(el, secao) {
  let y = 0
  let n = el
  while (n && n !== secao) {
    y += n.offsetTop
    n = n.offsetParent
  }
  return y
}

// Tudo ligado ao scroll (vai e volta com a rolagem), sem nada escondido de vez:
// - [data-anim="kicker"]: acende e as letras se aproximam;
// - [data-anim="linha"]: linha do título sobe de dentro de uma máscara;
// - [data-anim="palavras"]: o parágrafo acende palavra por palavra;
// - [data-anim="pergunta"]: a pergunta desliza da direita e o filete dourado se desenha;
// - [data-anim="sobe"]: sobe e acende;
// - foto de fundo [data-fundo="livros"]: entra com o scroll desinflando do zoom e depois desliza;
// - martelo [data-fundo="martelo"] (só no celular): sobe girando de leve até o lugar.
function useAnimaDuvidas(secaoRef) {
  useEffect(() => {
    const secao = secaoRef.current
    const itens = [...secao.querySelectorAll('[data-anim]')]
    const livros = secao.querySelector('[data-fundo="livros"]')
    const martelo = secao.querySelector('[data-fundo="martelo"]')
    const palavras = itens.map((el) => (el.dataset.anim === 'palavras' ? [...el.querySelectorAll('span')] : null))
    const forca = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.7 : 1

    let topos = []
    let opLivros = 0.35
    let opMartelo = 0.4
    const medir = () => {
      const vh = window.innerHeight
      // elementos escondidos no breakpoint atual (offsetParent nulo) ficam com 0
      const brutos = itens.map((el) => (el.offsetParent ? topoNaSecao(el, secao) : 0))
      // Seção de uma tela só (desktop): comprime as posições para tudo terminar de aparecer
      // quando a seção encaixa na tela. No celular a seção é longa: posição real.
      const maior = Math.max(1, ...brutos)
      const escala = secao.offsetHeight <= vh * 1.15 ? Math.min(1, (vh * 0.5) / maior) : 1
      // Dúvidas é a última seção: o que fica no fim dela precisa terminar de aparecer antes
      // de a página acabar (teto = altura da seção menos 45% da tela)
      const teto = secao.offsetHeight - vh * 0.45
      topos = brutos.map((y) => Math.min(y * escala, teto))
      opLivros = parseFloat(getComputedStyle(livros).getPropertyValue('--op')) || 0.35
      opMartelo = parseFloat(getComputedStyle(martelo).getPropertyValue('--op')) || 0.4
    }
    medir()
    window.addEventListener('resize', medir)

    let quadro = 0
    let ativo = false
    // página parada (mesma rolagem e mesmo tamanho de tela): nada a recalcular neste quadro
    let ultY = NaN
    let ultTela = ''
    function passo() {
      const vh = window.innerHeight
      const y = window.scrollY
      const tela = `${vh}x${window.innerWidth}`
      if (y === ultY && tela === ultTela) {
        if (ativo) quadro = requestAnimationFrame(passo)
        return
      }
      ultY = y
      ultTela = tela
      const base = secao.getBoundingClientRect().top

      itens.forEach((el, i) => {
        const bruto = (vh * 0.95 - (base + topos[i])) / (vh * 0.32)
        const t = suaviza(limita(bruto, 0, 1))
        const tipo = el.dataset.anim
        if (tipo === 'kicker') {
          el.style.opacity = t.toFixed(3)
          el.style.letterSpacing = `${(0.28 + (1 - t) * 0.4 * forca).toFixed(3)}em`
        } else if (tipo === 'linha') {
          el.style.transform = `translate3d(0, ${((1 - t) * 105 * forca).toFixed(1)}%, 0) rotate(${((1 - t) * 4 * forca).toFixed(2)}deg)`
          el.style.opacity = (0.2 + t * 0.8).toFixed(3)
        } else if (tipo === 'palavras') {
          // janela mais longa: a leitura acompanha a rolagem
          const tp = limita(((vh * 0.95 - (base + topos[i])) / (vh * 0.5)) * 1.0, 0, 1)
          const lista = palavras[i]
          const n = lista.length
          lista.forEach((w, k) => {
            const wt = limita((tp - (k / n) * 0.6) / 0.4, 0, 1)
            w.style.opacity = (0.15 + wt * 0.85).toFixed(3)
          })
        } else if (tipo === 'pergunta') {
          el.style.opacity = t.toFixed(3)
          el.style.transform = `translate3d(${((1 - t) * 70 * forca).toFixed(1)}px, 0, 0)`
          el.style.setProperty('--t', limita(bruto - 0.25, 0, 1).toFixed(3))
        } else {
          el.style.opacity = t.toFixed(3)
          el.style.transform = `translate3d(0, ${((1 - t) * 40 * forca).toFixed(1)}px, 0)`
        }
      })

      // Foto: entrada (p de 0 a 1 enquanto a seção sobe até o topo) e depois desliza
      const p = suaviza(limita((vh - base) / (vh * 0.9), 0, 1))
      const depois = Math.min(0, base) // negativo quando a seção já passou do topo
      livros.style.opacity = (opLivros * p).toFixed(3)
      livros.style.transform = `translate3d(0, ${(-depois * 0.18).toFixed(1)}px, 0) scale(${(1 + (1 - p) * 0.18 * forca).toFixed(4)})`
      // no desktop o martelo fica com display:none (lg:hidden); mexer no estilo não custa nada
      martelo.style.opacity = (opMartelo * p).toFixed(3)
      martelo.style.transform = `translate3d(0, ${((1 - p) * 140 * forca + depois * 0.12).toFixed(1)}px, 0) rotate(${((1 - p) * -10 * forca).toFixed(2)}deg)`
      if (ativo) quadro = requestAnimationFrame(passo)
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !ativo) {
          ativo = true
          medir()
          ultY = NaN
          quadro = requestAnimationFrame(passo)
        } else if (!e.isIntersecting) {
          ativo = false
          cancelAnimationFrame(quadro)
        }
      },
      { rootMargin: '100px' },
    )
    io.observe(secao)
    passo()

    return () => {
      ativo = false
      cancelAnimationFrame(quadro)
      io.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [secaoRef])
}

function ConviteWhatsApp({ className }) {
  return (
    <div data-anim="sobe" className={className}>
      <p className="font-serif text-[1.35rem] text-paper">Ficou outra dúvida?</p>
      <a
        href={whatsappLink(MSG_DUVIDA)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-contorno mt-4 w-full sm:w-auto"
      >
        <IconeWhatsApp className="h-5 w-5" />
        Perguntar no WhatsApp
      </a>
    </div>
  )
}

export default function SecaoDuvidas() {
  const ref = useRef(null)
  useAnimaDuvidas(ref)
  // Só uma aberta por vez; clicar na aberta fecha
  const [aberta, setAberta] = useState(0)
  const base = useId()

  return (
    <section
      id="duvidas"
      ref={ref}
      aria-labelledby="duvidas-titulo"
      className="relative isolate overflow-hidden bg-ink py-24 sm:py-28 lg:flex lg:min-h-[100svh] lg:items-center lg:py-24"
    >
      {/* Filete dourado separando das áreas e um brilho baixo à esquerda */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[15%] top-[20%] -z-10 h-[70vh] w-[55vw] bg-[radial-gradient(closest-side,rgba(201,163,91,0.12),transparent)]"
      />

      {/* Foto de fundo: livros de Direito (Pixabay / Pexels, Licença Pexels). Desktop: cobre a
          metade esquerda atrás do título. Celular: embaixo.
          Martelo (Ekaterina Bolovtsova / Pexels): só no celular, no alto à direita; no desktop
          foi retirado a pedido.
          Sem z-index/opacity no invólucro, para o mix-blend lighten sumir o fundo escuro da
          foto no preto da seção. Opacidade final em --op (lida pelo script). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          data-fundo="martelo"
          src={img('martelo-juiz.webp')}
          alt=""
          width="700"
          height="940"
          loading="lazy"
          className="fundo-martelo absolute -right-16 top-16 h-auto w-[9.5rem] origin-bottom opacity-0 mix-blend-lighten will-change-transform [--op:0.4] sm:w-[12rem] lg:hidden"
        />
        <img
          data-fundo="livros"
          src={img('livros-direito.webp')}
          alt=""
          width="1400"
          height="828"
          loading="lazy"
          className="fundo-livros absolute -bottom-8 -right-16 h-auto w-[115%] opacity-0 mix-blend-lighten will-change-transform [--op:0.3] sm:w-[80%] lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-[56%] lg:object-cover lg:object-[35%_50%] lg:[--op:0.34]"
        />
      </div>

      <div className="wrap relative z-10 grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:pt-3">
          <p data-anim="kicker" className="font-sans text-[12px] font-semibold uppercase tracking-[0.28em] text-gold">
            Dúvidas frequentes
          </p>
          <h2 id="duvidas-titulo" className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.08] text-paper sm:text-[3rem]">
            {/* cada linha sobe de dentro de uma máscara */}
            <span className="block overflow-hidden pb-[0.12em]">
              <span data-anim="linha" className="block origin-bottom-left">
                Antes de marcar
              </span>
            </span>
            <span className="-mt-[0.12em] block overflow-hidden pb-[0.12em]">
              <span data-anim="linha" className="text-gold-metal block origin-bottom-left">
                o seu atendimento
              </span>
            </span>
          </h2>
          <p
            data-anim="palavras"
            className="mt-6 max-w-[26rem] text-[15px] leading-relaxed text-paper/75 sm:text-base"
          >
            {INTRO.split(' ').map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </p>

          <ConviteWhatsApp className="mt-10 hidden lg:block" />
        </div>

        <ul className="border-t border-gold/15">
          {perguntas.map(({ p, r }, i) => {
            const aberto = aberta === i
            const idBotao = `${base}-p${i}`
            const idPainel = `${base}-r${i}`
            return (
              <li key={p} data-anim="pergunta" className={`duvida ${aberto ? 'duvida--aberta' : ''}`}>
                <span aria-hidden="true" className="duvida-traco" />
                <h3>
                  <button
                    id={idBotao}
                    type="button"
                    aria-expanded={aberto}
                    aria-controls={idPainel}
                    onClick={() => setAberta(aberto ? -1 : i)}
                    className="duvida-botao"
                  >
                    <span className="w-8 shrink-0 font-sans text-[12px] font-semibold tracking-[0.2em] text-gold/70">
                      0{i + 1}
                    </span>
                    <span className="flex-1 text-left font-serif text-[1.35rem] font-medium leading-snug sm:text-[1.6rem]">
                      {p}
                    </span>
                    <span aria-hidden="true" className="duvida-sinal" />
                  </button>
                </h3>
                <div id={idPainel} role="region" aria-labelledby={idBotao} className="duvida-painel">
                  <div className="overflow-hidden">
                    <p className="duvida-resposta pb-7 pl-16 pr-6 sm:pr-14 text-[15px] leading-relaxed text-paper/70 sm:text-base">
                      {r}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        {/* No celular o convite vem depois das perguntas */}
        <ConviteWhatsApp className="lg:hidden" />
      </div>
    </section>
  )
}
