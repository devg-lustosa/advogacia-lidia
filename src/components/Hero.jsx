import { IconeGlobo, IconeLocal, IconeWhatsApp } from './Icones.jsx'
import { contato, whatsappLink } from '../data/contato.js'
import { img } from '../data/img.js'
import Foto from './Foto.jsx'

const atraso = (ms) => ({ '--d': `${ms}ms` })

export default function Hero() {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-titulo"
      className="relative isolate min-h-[100svh] overflow-hidden bg-ink"
    >
      {/* Foto da advogada: bloco no topo no celular, metade direita no desktop.
          overflow-hidden: o zoom de entrada (scale 1.05) fica dentro do bloco, sob os degradês */}
      <div className="absolute inset-x-0 top-0 -z-10 overflow-hidden h-[60svh] sm:h-[70svh] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[58%]">
        <Foto
          principal
          nome="foto-escritorio"
          alt="Dra. Lídia Sousa Pires em seu escritório"
          largura="720"
          altura="1280"
          className="enter-photo h-full w-full bg-[position:50%_18%] object-cover object-[50%_18%]"
        />
        {/* Fusões com o fundo preto (o tom quente já vem gravado na foto) */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/55 via-30% to-transparent to-60% lg:block" />
        <div className="absolute inset-0 hidden bg-gradient-to-l from-ink/70 to-transparent to-25% lg:block" />
        <div className="absolute inset-x-0 -bottom-1 h-3/4 bg-gradient-to-t from-ink via-ink/70 via-35% to-transparent lg:h-1/2" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/70 to-transparent" />
      </div>

      {/* Luz dourada vinda do alto, como na referência */}
      <div
        aria-hidden="true"
        className="enter-glow pointer-events-none absolute -right-[15%] -top-[25%] -z-10 h-[85vh] w-[75vw] bg-[radial-gradient(closest-side,rgba(236,211,155,0.22),rgba(201,163,91,0.08)_55%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="enter-glow pointer-events-none absolute -left-[20%] bottom-[-30%] -z-10 h-[70vh] w-[60vw] bg-[radial-gradient(closest-side,rgba(201,163,91,0.10),transparent)]"
      />

      <div className="wrap flex min-h-[100svh] flex-col justify-end pb-10 pt-[34svh] sm:pt-[48svh] lg:justify-center lg:py-28">
        <div className="max-w-[35rem] lg:max-w-[40rem]">
          <div className="enter flex items-center gap-4" style={atraso(100)}>
            {/* Têmis do cartão de visita da cliente, vetorizada a partir do recorte da prévia do .cdr
                (o .cdr é do CorelDRAW 2020+, sem leitor fora do Corel). Se a designer exportar o
                original em SVG, trocar por ele mantendo o nome novo de arquivo. */}
            <img
              src={img('temis-logo.svg')}
              alt=""
              width="156"
              height="205"
              className="h-[4.5rem] w-auto shrink-0 drop-shadow-[0_0_18px_rgba(201,163,91,0.25)] lg:h-24"
            />
            <p className="font-sans text-[13px] font-medium uppercase leading-snug tracking-[0.22em] text-gold-light/90">
              Dra. {contato.nome}
              {/* "Advogada" visível perto do nome: o Google lê o texto da página (busca "advogada em Redenção") */}
              <span className="block text-[11px] tracking-[0.28em] text-paper/55">Advogada · {contato.oab}</span>
            </p>
          </div>

          <h1
            id="hero-titulo"
            className="enter mt-6 font-serif text-[2.15rem] font-semibold uppercase leading-[1.04] tracking-[0.01em] text-paper sm:text-[3rem] lg:mt-10 lg:text-[3rem] xl:text-[3.35rem]"
            style={atraso(250)}
          >
            <span className="text-gold-metal block lg:whitespace-nowrap">Consultoria e</span>
            <span className="block lg:whitespace-nowrap">Assessoria Jurídica</span>
          </h1>

          <p
            className="enter mt-5 max-w-[31rem] text-[16px] font-light leading-relaxed text-paper/85 sm:text-lg lg:mt-6"
            style={atraso(400)}
          >
            Direito criminal, previdenciário, trabalhista e civil, além de assessoria em licitações.
            Escritório no centro de Redenção
            e atendimento on-line para todo o Brasil, com a{' '}
            <span className="font-normal text-gold-light">clareza e a segurança</span> que você
            precisa para decidir o próximo passo.
          </p>

          <div className="enter mt-7 lg:mt-9" style={atraso(550)}>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold w-full sm:w-auto"
            >
              <IconeWhatsApp className="h-5 w-5" />
              Entrar em contato
            </a>
          </div>

          <ul
            className="enter mt-7 flex flex-col gap-3 text-[14px] text-paper/70 sm:flex-row sm:flex-wrap sm:gap-x-7"
            style={atraso(700)}
          >
            <li className="flex items-center gap-2">
              <IconeGlobo className="h-[18px] w-[18px] text-gold" />
              On-line em todo o Brasil
            </li>
            <li className="flex items-center gap-2">
              <IconeLocal className="h-[18px] w-[18px] text-gold" />
              Centro, Redenção – PA
            </li>
          </ul>
        </div>
      </div>

      {/* Filete dourado na base, como no banner */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
    </section>
  )
}
