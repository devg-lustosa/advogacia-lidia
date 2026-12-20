import { useEffect, useId, useRef, useState } from 'react'
import { IconeWhatsApp } from './Icones.jsx'
import { whatsappLink } from '../data/contato.js'
import { img, VAZIO } from '../data/img.js'
import { forca, ligarAnimacao, limita, nativo, suaviza, topoNaSecao } from '../animacao.js'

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

// Tudo ligado ao scroll (vai e volta com a rolagem), sem nada escondido de vez:
// - [data-anim="kicker"]: acende e as letras se aproximam (no celular só sobe: mexer no espaço
//   entre letras obriga a refazer o texto a cada quadro);
// - [data-anim="linha"]: linha do título sobe de dentro de uma máscara;
// - [data-anim="palavras"]: o parágrafo acende palavra por palavra;
// - [data-anim="pergunta"]: a pergunta desliza da direita e o filete dourado se desenha;
// - [data-anim="sobe"]: sobe e acende;
// - foto de fundo [data-fundo="livros"]: entra com o scroll desinflando do zoom e depois desliza;
// - martelo [data-fundo="martelo"] (só no celular): sobe girando de leve até o lugar.
// Em celular/tablet com suporte, tudo menos as palavras é feito pelo navegador no CSS (nativo()).
function useAnimaDuvidas(secaoRef) {
  useEffect(() => {
    const secao = secaoRef.current
    const itens = [...secao.querySelectorAll('[data-anim]')]
    const livros = secao.querySelector('[data-fundo="livros"]')
    const martelo = secao.querySelector('[data-fundo="martelo"]')
    const palavras = itens.map((el) => (el.dataset.anim === 'palavras' ? [...el.querySelectorAll('span')] : null))

    let topos = []
    let ultimos = []
    const ultPalavras = []
    let opLivros = 0.35
    let opMartelo = 0.4

    return ligarAnimacao(secao, {
      medir: (a, { vh }) => {
        // elementos escondidos no breakpoint atual (offsetParent nulo) ficam com 0
        const brutos = itens.map((el) => (el.offsetParent ? topoNaSecao(el, secao) : 0))
        // Seção de uma tela só (desktop): comprime as posições para tudo terminar de aparecer
        // quando a seção encaixa na tela. No celular a seção é longa: posição real.
        const maior = Math.max(1, ...brutos)
        const escala = a.altura <= vh * 1.15 ? Math.min(1, (vh * 0.5) / maior) : 1
        // o que fica no fim da seção termina de aparecer antes de ela sair da tela
        // (teto = altura da seção menos 45% da tela)
        const teto = a.altura - vh * 0.45
        topos = brutos.map((y) => Math.min(y * escala, teto))
        opLivros = parseFloat(getComputedStyle(livros).getPropertyValue('--op')) || 0.35
        opMartelo = parseFloat(getComputedStyle(martelo).getPropertyValue('--op')) || 0.4
        ultimos = []
      },
      passo: (a, { y, vh, vw }) => {
        const base = a.topo - y
        const peloNavegador = nativo()

        itens.forEach((el, i) => {
          const tipo = el.dataset.anim
          const falta = vh * 0.95 - (base + topos[i])
          if (tipo === 'palavras') {
            // janela mais longa: a leitura acompanha a rolagem; só mexe na palavra que mudou
            const tp = limita(falta / (vh * 0.5), 0, 1)
            const n = palavras[i].length
            palavras[i].forEach((w, k) => {
              const op = (0.15 + limita((tp - (k / n) * 0.6) / 0.4, 0, 1) * 0.85).toFixed(2)
              if (op === ultPalavras[k]) return
              ultPalavras[k] = op
              w.style.opacity = op
            })
            return
          }
          if (peloNavegador) return
          const bruto = limita(falta / (vh * 0.32), 0, 1.25)
          if (bruto === ultimos[i]) return
          ultimos[i] = bruto
          const t = suaviza(limita(bruto, 0, 1))
          if (tipo === 'kicker' && vw >= 1024) {
            el.style.opacity = t.toFixed(3)
            el.style.letterSpacing = `${(0.28 + (1 - t) * 0.4 * forca).toFixed(3)}em`
          } else if (tipo === 'linha') {
            el.style.transform = `translate3d(0, ${((1 - t) * 105 * forca).toFixed(1)}%, 0) rotate(${((1 - t) * 4 * forca).toFixed(2)}deg)`
            el.style.opacity = (0.2 + t * 0.8).toFixed(3)
          } else if (tipo === 'pergunta') {
            el.style.opacity = t.toFixed(3)
            el.style.transform = `translate3d(${((1 - t) * 70 * forca).toFixed(1)}px, 0, 0)`
            el.style.setProperty('--t', limita(bruto - 0.25, 0, 1).toFixed(3))
          } else {
            el.style.opacity = t.toFixed(3)
            el.style.transform = `translate3d(0, ${((1 - t) * 40 * forca).toFixed(1)}px, 0)`
          }
        })
        if (peloNavegador) return

        // Foto: entrada (p de 0 a 1 enquanto a seção sobe até o topo) e depois desliza
        const p = suaviza(limita((vh - base) / (vh * 0.9), 0, 1))
        const depois = Math.min(0, base) // negativo quando a seção já passou do topo
        livros.style.opacity = (opLivros * p).toFixed(3)
        livros.style.transform = `translate3d(0, ${(-depois * 0.18).toFixed(1)}px, 0) scale(${(1 + (1 - p) * 0.18 * forca).toFixed(4)})`
        // no desktop o martelo fica com display:none (lg:hidden); mexer no estilo não custa nada
        martelo.style.opacity = (opMartelo * p).toFixed(3)
        martelo.style.transform = `translate3d(0, ${((1 - p) * 140 * forca + depois * 0.12).toFixed(1)}px, 0) rotate(${((1 - p) * -10 * forca).toFixed(2)}deg)`
      },
    })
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
          Cor, desfoque (desktop) e degradês das bordas (celular) já vêm gravados nos arquivos.
          No desktop o mix-blend lighten some com o fundo escuro no preto da seção; no celular o
          fundo já é o preto da seção. Opacidade final em --op. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <picture className="contents">
          <source media="(min-width: 1024px)" srcSet={VAZIO} />
          <img
            data-fundo="martelo"
            src={img('fundo-martelo.webp')}
            alt=""
            width="360"
            height="484"
            decoding="async"
            fetchpriority="low"
            className="absolute -right-16 top-16 h-auto w-[9.5rem] origin-bottom opacity-0 will-change-transform [--op:0.4] sm:w-[12rem] lg:hidden"
          />
        </picture>
        <picture className="contents">
          <source media="(min-width: 1024px)" type="image/avif" srcSet={img('fundo-livros.avif')} />
          <source media="(min-width: 1024px)" srcSet={img('fundo-livros.webp')} />
          <img
            data-fundo="livros"
            src={img('fundo-livros-celular.webp')}
            alt=""
            width="700"
            height="414"
            decoding="async"
            fetchpriority="low"
            className="fundo-livros absolute -bottom-8 -right-16 h-auto w-[115%] opacity-0 will-change-transform [--op:0.3] sm:w-[80%] lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-[56%] lg:object-cover lg:object-[35%_50%] lg:mix-blend-lighten lg:[--op:0.34]"
          />
        </picture>
      </div>

      <div className="wrap relative z-10 grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:pt-3">
          <p data-anim="kicker" className="font-sans text-[12px] font-semibold uppercase tracking-[0.28em] text-gold">
            Dúvidas frequentes
          </p>
          <h2 id="duvidas-titulo" className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.08] text-paper sm:text-[3rem]">
            {/* cada linha sobe de dentro de uma máscara */}
            <span className="linha-mascara block overflow-hidden pb-[0.12em]">
              <span data-anim="linha" className="block origin-bottom-left">
                Antes de marcar
              </span>
            </span>
            <span className="linha-mascara -mt-[0.12em] block overflow-hidden pb-[0.12em]">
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
