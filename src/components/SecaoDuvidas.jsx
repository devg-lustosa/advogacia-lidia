import { useId, useState } from 'react'
import useRevelar from '../hooks/useRevelar.js'
import { IconeWhatsApp } from './Icones.jsx'
import { whatsappLink } from '../data/contato.js'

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

export default function SecaoDuvidas() {
  const [ref, visivel] = useRevelar(0.2)
  // Só uma aberta por vez; clicar na aberta fecha
  const [aberta, setAberta] = useState(0)
  const base = useId()

  return (
    <section
      id="duvidas"
      ref={ref}
      aria-labelledby="duvidas-titulo"
      className={`revelar relative isolate overflow-hidden bg-ink py-24 sm:py-28 lg:flex lg:min-h-[100svh] lg:items-center lg:py-24 ${visivel ? 'is-visivel' : ''}`}
    >
      {/* Filete dourado separando das áreas e um brilho baixo à esquerda */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[15%] top-[20%] -z-10 h-[70vh] w-[55vw] bg-[radial-gradient(closest-side,rgba(201,163,91,0.12),transparent)]"
      />

      <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:pt-3">
          <p
            className="revelar-item font-sans text-[12px] font-semibold uppercase tracking-[0.28em] text-gold"
            style={{ '--d': '0ms' }}
          >
            Dúvidas frequentes
          </p>
          <h2 id="duvidas-titulo" className="mt-4 font-serif text-[2.3rem] font-medium leading-[1.08] text-paper sm:text-[3rem]">
            <span className="revelar-item block" style={{ '--d': '100ms' }}>
              Antes de marcar
            </span>
            <span className="revelar-item text-gold-metal block" style={{ '--d': '200ms' }}>
              o seu atendimento
            </span>
          </h2>
          <p className="revelar-item mt-6 max-w-[26rem] text-[15px] leading-relaxed text-paper/65 sm:text-base" style={{ '--d': '300ms' }}>
            As perguntas que mais chegam pelo WhatsApp, respondidas aqui para você chegar à conversa já sabendo como funciona.
          </p>

          <div className="revelar-item mt-10 hidden lg:block" style={{ '--d': '400ms' }}>
            <p className="font-serif text-[1.35rem] text-paper">Ficou outra dúvida?</p>
            <a
              href={whatsappLink('Olá, Dra. Lídia Sousa! Vim pelo site e tenho uma dúvida.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-contorno mt-4"
            >
              <IconeWhatsApp className="h-5 w-5" />
              Perguntar no WhatsApp
            </a>
          </div>
        </div>

        <ul className="border-t border-gold/15">
          {perguntas.map(({ p, r }, i) => {
            const aberto = aberta === i
            const idBotao = `${base}-p${i}`
            const idPainel = `${base}-r${i}`
            return (
              <li
                key={p}
                className={`duvida revelar-item ${aberto ? 'duvida--aberta' : ''}`}
                style={{ '--d': `${200 + i * 110}ms` }}
              >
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
        <div className="revelar-item lg:hidden" style={{ '--d': '700ms' }}>
          <p className="font-serif text-[1.35rem] text-paper">Ficou outra dúvida?</p>
          <a
            href={whatsappLink('Olá, Dra. Lídia Sousa! Vim pelo site e tenho uma dúvida.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-contorno mt-4 w-full sm:w-auto"
          >
            <IconeWhatsApp className="h-5 w-5" />
            Perguntar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
