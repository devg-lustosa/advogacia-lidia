import useRevelar from '../hooks/useRevelar.js'

// Ícones em traço (48x48). pathLength=1 em cada traço deixa o CSS "desenhar" o ícone
// (stroke-dashoffset 1 -> 0) quando o cartão aparece e de novo no hover.
const tracos = { pathLength: 1, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }

function IconeMartelo() {
  return (
    <>
      <g transform="rotate(-38 24 18)">
        <rect x="13" y="9" width="22" height="9" rx="2" {...tracos} />
        <path d="M17.5 9v9M30.5 9v9" {...tracos} />
        <path d="M24 18v17" {...tracos} />
      </g>
      <path d="M8 42h22M11 42v-4h16v4" {...tracos} />
    </>
  )
}

function IconeGuardaChuva() {
  return (
    <>
      <path d="M6 24a18 18 0 0 1 36 0" {...tracos} />
      <path d="M6 24c3-3 6-3 9 0c3-3 6-3 9 0c3-3 6-3 9 0c3-3 6-3 9 0" {...tracos} />
      <path d="M24 6V4M24 24v13a4 4 0 0 1-8 0" {...tracos} />
    </>
  )
}

function IconeMaleta() {
  return (
    <>
      <rect x="6" y="15" width="36" height="25" rx="3" {...tracos} />
      <path d="M18 15v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" {...tracos} />
      <path d="M6 26h15M27 26h15" {...tracos} />
      <rect x="21" y="23" width="6" height="6" rx="1" {...tracos} />
    </>
  )
}

function IconeContrato() {
  return (
    <>
      <path d="M12 6h16l8 8v28H12z" {...tracos} />
      <path d="M28 6v8h8" {...tracos} />
      <path d="M17 21h14M17 26h14M17 31h8" {...tracos} />
      <path d="M17 37c2-2 3-2 4 0s2 2 4-1 3-1 4 1" {...tracos} />
    </>
  )
}

// Prédio público com colunas: licitações e contratos com a administração
function IconePredio() {
  return (
    <>
      <path d="M6 17L24 7l18 10z" {...tracos} />
      <path d="M8 17h32" {...tracos} />
      <path d="M12 21v14M20 21v14M28 21v14M36 21v14" {...tracos} />
      <path d="M8 35h32M6 41h36" {...tracos} />
    </>
  )
}

// Serviços de cada área: CONFIRMAR com a Dra. Lídia antes de publicar
// (exportada: a versão em pastas, SecaoAreasPastas, usa a mesma lista)
export const areas = [
  {
    nome: 'Criminal',
    Icone: IconeMartelo,
    frase: 'Defesa desde o primeiro momento, com presença ao lado de quem foi acusado.',
    itens: [
      'Prisão em flagrante e audiência de custódia',
      'Inquérito policial e ação penal',
      'Tribunal do júri',
      'Violência doméstica',
      'Habeas corpus e recursos',
    ],
  },
  {
    nome: 'Previdenciário',
    Icone: IconeGuardaChuva,
    frase: 'O benefício certo, pedido do jeito certo, e revisto quando o INSS erra.',
    itens: [
      'Aposentadorias e pensão por morte',
      'Salário-maternidade',
      'Auxílio-doença e BPC/LOAS',
      'Benefício negado, cortado ou com valor errado',
    ],
  },
  {
    nome: 'Trabalhista',
    Icone: IconeMaleta,
    frase: 'Para quem saiu do emprego sem receber tudo o que era seu por direito.',
    itens: [
      'Verbas rescisórias e horas extras',
      'Rescisão indireta',
      'Acidente e doença do trabalho',
      'Carteira não assinada e vínculo',
    ],
  },
  {
    nome: 'Civil',
    Icone: IconeContrato,
    frase: 'Contratos, dívidas e danos resolvidos com orientação clara antes de cada passo.',
    itens: [
      'Divórcio, guarda e alimentos',
      'Contratos e cobranças',
      'Indenização por danos morais e materiais',
      'Direito do consumidor',
    ],
  },
  {
    rotulo: 'Assessoria',
    nome: 'Licitatória',
    Icone: IconePredio,
    frase: 'Consultoria e assessoria para quem disputa contratos com o poder público.',
    itens: [
      'Análise e operação de editais',
      'Habilitação e documentação',
      'Impugnações e recursos',
      'Contratos com o poder público',
    ],
  },
]

// Grade: 2 colunas no tablet (o 5º cartão centralizado), 3+2 entre 1024 e 1279,
// e os 5 lado a lado a partir de 1280.
const posicao = [
  '',
  '',
  '',
  'lg:col-start-2 xl:col-start-auto',
  'sm:col-span-2 sm:mx-auto sm:w-[calc(50%-0.625rem)] lg:col-span-2 lg:mx-0 lg:w-auto xl:col-span-1',
]

// Luz dourada que segue o mouse dentro do cartão
function moverLuz(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export default function SecaoAreas() {
  const [ref, visivel] = useRevelar(0.2)

  return (
    <section
      id="areas"
      ref={ref}
      aria-labelledby="areas-titulo"
      className={`revelar relative isolate overflow-hidden bg-ink py-24 sm:py-28 lg:flex lg:py-20 lg:min-h-[100svh] lg:items-center ${visivel ? 'is-visivel' : ''}`}
    >
      {/* Brilho dourado ao fundo e grade de linhas finas que desliza devagar */}
      <div aria-hidden="true" className="areas-fundo pointer-events-none absolute inset-0 -z-10" />

      <div className="wrap">
        <header className="mx-auto max-w-[44rem] text-center">
          <h2 id="areas-titulo" className="font-serif">
            <span className="revelar-item block text-[1.7rem] font-medium text-paper sm:text-[2.2rem]" style={{ '--d': '0ms' }}>
              Onde a Dra. Lídia atua
            </span>
            <span
              className="revelar-item text-gold-metal mt-1 block text-[2.3rem] font-semibold uppercase leading-[1.05] tracking-[0.02em] sm:text-[3.2rem]"
              style={{ '--d': '120ms' }}
            >
              Áreas do Direito
            </span>
          </h2>
          <span aria-hidden="true" className="areas-filete mx-auto mt-6 block h-px w-40" />
          <p className="revelar-item mt-6 text-[15px] leading-relaxed text-paper/70 sm:text-base" style={{ '--d': '240ms' }}>
            Do flagrante à aposentadoria, cada caso com atendimento direto da advogada.
          </p>
        </header>

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-6 lg:gap-6 xl:mt-12 xl:grid-cols-5 xl:gap-5">
          {areas.map(({ rotulo = 'Direito', nome, Icone, frase, itens }, i) => (
            <li
              key={nome}
              className={`area-cartao lg:col-span-2 xl:col-span-1 ${posicao[i]}`}
              style={{ '--i': i }}
              onPointerMove={moverLuz}
            >
              <div className="area-miolo flex h-full flex-col rounded-[17px] px-7 pb-8 pt-8 xl:px-6 xl:pb-7 xl:pt-7">
                <span className="area-icone relative grid h-16 w-16 place-items-center rounded-full border border-gold/30 text-gold-light xl:h-14 xl:w-14">
                  <svg viewBox="0 0 48 48" className="h-9 w-9 xl:h-8 xl:w-8" aria-hidden="true">
                    <Icone />
                  </svg>
                </span>

                <h3 className="mt-6 xl:mt-5">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-paper/55">{rotulo}</span>
                  <span className="text-gold-metal mt-1.5 block font-serif text-[1.9rem] font-medium leading-none xl:text-[1.7rem]">{nome}</span>
                </h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-paper/65">{frase}</p>

                <ul className="mt-5 space-y-2.5 border-t border-gold/15 pt-5">
                  {itens.map((item, j) => (
                    <li key={item} className="area-item flex gap-3 text-[14px] leading-snug text-paper/80" style={{ '--j': j }}>
                      <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
