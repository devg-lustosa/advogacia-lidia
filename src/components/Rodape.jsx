import useRevelar from '../hooks/useRevelar.js'
import { contato, whatsappLink } from '../data/contato.js'
import { img } from '../data/img.js'
import { IconeEmail, IconeInstagram, IconeLocal, IconeWhatsApp } from './Icones.jsx'

// Rodapé enxuto a pedido: sem horários, sem botão redondo do Instagram, sem menu e sem
// "voltar ao topo" na barra final.
const arroba = '@' + contato.instagram.split('/').filter(Boolean).pop()

// Atraso escalonado da entrada (classes revelar-item do index.css)
const d = (ms) => ({ '--d': `${ms}ms` })

export default function Rodape() {
  const [ref, visivel] = useRevelar(0.12)
  const ano = new Date().getFullYear()

  return (
    <footer
      id="contato"
      ref={ref}
      aria-labelledby="rodape-titulo"
      className={`revelar relative isolate overflow-hidden border-t border-gold/15 bg-ink-soft ${visivel ? 'is-visivel' : ''}`}
    >
      {/* Brilho dourado vindo de baixo e a Têmis em marca d'água à direita */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(60%_80%_at_50%_100%,rgba(201,163,91,0.12),transparent_70%)]"
      />
      <img
        src={img('temis-logo.svg')}
        alt=""
        aria-hidden="true"
        width="156"
        height="205"
        loading="lazy"
        className="pointer-events-none absolute -right-10 top-10 -z-10 hidden w-[22rem] opacity-[0.04] lg:block"
      />

      {/* Chamada final */}
      <div className="wrap pb-14 pt-20 sm:pt-24">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="revelar-item font-sans text-[12px] font-semibold uppercase tracking-[0.28em] text-gold" style={d(0)}>
              Contato
            </p>
            <h2 id="rodape-titulo" className="mt-4 font-serif text-[2.2rem] font-medium leading-[1.08] text-paper sm:text-[2.9rem] lg:text-[3.2rem]">
              <span className="revelar-item block" style={d(100)}>
                Vamos conversar
              </span>
              <span className="revelar-item text-gold-metal block" style={d(200)}>
                sobre o seu caso?
              </span>
            </h2>
          </div>
          <div className="revelar-item flex flex-col gap-3 sm:flex-row" style={d(300)}>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-gold w-full sm:w-auto">
              <IconeWhatsApp className="h-5 w-5" />
              Agendar pelo WhatsApp
            </a>
            <a href={`mailto:${contato.email}`} className="btn-contorno w-full sm:w-auto">
              <IconeEmail className="h-5 w-5" />
              Enviar e-mail
            </a>
          </div>
        </div>
        <div aria-hidden="true" className="rodape-linha mt-12 h-px bg-gradient-to-r from-gold/60 via-gold/25 to-transparent" />
      </div>

      {/* Informações + mapa */}
      {/* Duas colunas da mesma altura: marca + contatos em cartões à esquerda, mapa à direita
          (o mapa estica até o fim da coluna da esquerda, sem espaço vazio embaixo) */}
      <div className="wrap grid gap-12 pb-16 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-9">
        {/* Marca */}
        <div className="revelar-item" style={d(350)}>
          <div className="flex items-center gap-3">
            <img src={img('temis-logo.svg')} alt="" width="156" height="205" loading="lazy" className="h-12 w-auto" />
            <div>
              <p className="font-serif text-[1.35rem] leading-tight text-paper">Dra. Lídia Sousa Pires</p>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-gold/80">{contato.oab}</p>
            </div>
          </div>
          <p className="mt-5 max-w-[30rem] text-[14.5px] leading-relaxed text-paper/60">
            Advocacia criminal, previdenciária, trabalhista e civil, com assessoria em licitações. Escritório em
            Redenção – PA e atendimento on-line em todo o Brasil.
          </p>
        </div>

        {/* Contatos em cartões */}
        <div className="revelar-item" style={d(450)}>
          <h3 className="rodape-titulo">Fale com a Dra. Lídia</h3>
          <ul className="mt-4 grid gap-3">
            {[
              { rotulo: 'WhatsApp', valor: contato.telefone, href: whatsappLink(), Icone: IconeWhatsApp, fora: true },
              { rotulo: 'E-mail', valor: contato.email, href: `mailto:${contato.email}`, Icone: IconeEmail },
              { rotulo: 'Instagram', valor: arroba, href: contato.instagram, Icone: IconeInstagram, fora: true },
            ].map(({ rotulo, valor, href, Icone, fora }) => (
              <li key={rotulo}>
                <a
                  href={href}
                  {...(fora ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="rodape-cartao group"
                >
                  <span className="rodape-cartao-icone">
                    <Icone className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold/70">
                      {rotulo}
                    </span>
                    <span className="block truncate text-[15px] text-paper/90">{valor}</span>
                  </span>
                  <span aria-hidden="true" className="rodape-cartao-seta">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        </div>

        {/* Mapa: estica para acompanhar a altura da coluna da esquerda */}
        <div className="revelar-item flex flex-col" style={d(650)}>
          <h3 className="rodape-titulo">Onde fica o escritório</h3>
          <div className="rodape-mapa group mt-4 lg:min-h-[15rem] lg:flex-1">
            <iframe
              title={`Mapa do escritório: ${contato.endereco}`}
              src={contato.mapaEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
            {/* tom dourado por cima do mapa escurecido */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#c9a35b]/10 mix-blend-color" />
            {/* O mapa embutido não abre o Google Maps sozinho: uma camada-link cobre o mapa
                inteiro e o clique abre o local no Google Maps (substitui os botões que havia embaixo) */}
            <a
              href={contato.mapa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir o endereço do escritório no Google Maps"
              className="rodape-mapa-link"
            >
              <span className="rodape-mapa-selo">
                <IconeLocal className="h-4 w-4" />
                Abrir no Google Maps
              </span>
            </a>
          </div>
          <div className="mt-4 flex items-start gap-3 text-[14.5px]">
            <IconeLocal className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold" />
            <p className="text-paper/70">
              Rua Gerudes, nº 21, Centro, Redenção – PA, CEP {contato.cep}
              <span className="block text-paper/50">Ao lado do Cartório de Notas</span>
            </p>
          </div>
        </div>
      </div>

      {/* Barra final */}
      <div className="border-t border-gold/10">
        <div className="wrap py-7 text-[12.5px] text-paper/45">
          <p className="leading-relaxed sm:text-center">
            © {ano} Dra. Lídia Sousa Pires · {contato.oab} ·{' '}
            <a href="privacidade.html" className="link-soft whitespace-nowrap text-paper/60">
              Aviso de privacidade
            </a>
            <span className="block text-paper/35">
              Conteúdo informativo, conforme o Código de Ética da OAB e o Provimento 205/2021. Fotos de apoio: Pexels.
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
