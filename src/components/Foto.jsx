import { img } from '../data/img.js'
import { previas } from '../data/previas.js'

// Foto da advogada: AVIF (mais leve) com WebP de reserva, e a prévia borrada por baixo.
// O tratamento de cor (tom quente, contraste) já está gravado no arquivo: como filter no CSS,
// o celular refazia a conta a cada quadro em que a foto se movia.
// Sem loading="lazy": todas começam a baixar com a página aberta (a principal na frente), para
// já estarem prontas quando a seção chegar.
// Trocar uma foto: salvar com OUTRO nome (os aparelhos guardam /img por 30 dias, ver vercel.json)
// e gerar a prévia dela em data/previas.js.
export default function Foto({ nome, alt, largura, altura, principal = false, className = '' }) {
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={img(`${nome}.avif`)} />
      <img
        src={img(`${nome}.webp`)}
        alt={alt}
        width={largura}
        height={altura}
        decoding="async"
        fetchpriority={principal ? 'high' : 'low'}
        className={`bg-cover ${className}`}
        style={{ backgroundImage: `url("${previas[nome]}")` }}
      />
    </picture>
  )
}
