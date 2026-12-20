// Motor único das animações ligadas à rolagem.
// Antes cada seção tinha o próprio laço e media a página a cada quadro; uma escrevia, a outra
// media, e o navegador refazia o layout várias vezes por quadro. Aqui:
// - há um laço só, que lê a rolagem uma vez por quadro;
// - as posições são medidas fora do laço (ao montar, ao mudar a tela ou a altura da página);
// - com a página parada, só roda quem pediu (continua: true, ou passo() devolvendo true).

const toque = window.matchMedia('(hover: none)')
const estreita = window.matchMedia('(max-width: 1023px)')
const temLinhaDoTempo = Boolean(window.CSS?.supports?.('animation-timeline: view()'))

// "Reduzir movimento" ligado no sistema: movimento mais suave, mas não para
export const forca = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.7 : 1

// Celular e tablet com suporte (iOS 26, Chrome): as entradas de texto e da foto são animadas
// pelo próprio navegador (ver "Entradas nativas" no index.css), fora do JavaScript.
export const nativo = () => temLinhaDoTempo && estreita.matches

export const limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const suaviza = (t) => t * t * (3 - 2 * t)

// Distância do elemento até o topo da seção, sem contar transform (offsetTop ignora transform)
export function topoNaSecao(el, secao) {
  let y = 0
  let n = el
  while (n && n !== secao) {
    y += n.offsetTop
    n = n.offsetParent
  }
  return y
}

const tela = { y: window.scrollY, vh: window.innerHeight, vw: window.innerWidth, agora: 0 }
const todas = new Set()
const ativas = new Set()
let quadro = 0
let ultY = NaN

function medirUma(a) {
  const r = a.secao.getBoundingClientRect()
  a.topo = r.top + window.scrollY
  a.altura = r.height
  if (a.medir) a.medir(a, tela)
  a.acordada = true
}

function tique(agora) {
  const y = window.scrollY
  const mudou = y !== ultY
  ultY = y
  tela.y = y
  tela.agora = agora
  for (const a of ativas) {
    if (mudou || a.acordada || a.continua) a.acordada = a.passo(a, tela) === true
  }
  quadro = ativas.size ? requestAnimationFrame(tique) : 0
}

window.addEventListener('resize', () => {
  const w = window.innerWidth
  const h = window.innerHeight
  // No celular a barra de endereço some e volta durante a rolagem e muda a altura da tela.
  // Ignorar essa mudança evita remedir tudo (e um salto nas animações) no meio do gesto.
  if (w === tela.vw && toque.matches && Math.abs(h - tela.vh) < tela.vh * 0.25) return
  tela.vw = w
  tela.vh = h
  todas.forEach(medirUma)
})

// A altura da página mudou (fonte carregou, pergunta abriu): as posições guardadas venceram
let espera = 0
new ResizeObserver(() => {
  clearTimeout(espera)
  espera = setTimeout(() => todas.forEach(medirUma), 150)
}).observe(document.body)

// Liga uma animação a uma seção; só roda com a seção perto da tela. Devolve a função de desligar.
// passo(a, tela): a.topo e a.altura da seção na página; tela.y (rolagem), tela.vh, tela.vw, tela.agora.
export function ligarAnimacao(secao, { medir, passo, margem = '100px', continua = false }) {
  const a = { secao, medir, passo, continua, topo: 0, altura: 0, acordada: true }
  todas.add(a)
  tela.y = window.scrollY
  medirUma(a)
  a.passo(a, tela)

  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        a.acordada = true
        ativas.add(a)
        if (!quadro) quadro = requestAnimationFrame(tique)
      } else {
        ativas.delete(a)
      }
    },
    { rootMargin: margem },
  )
  io.observe(secao)
  return () => {
    io.disconnect()
    ativas.delete(a)
    todas.delete(a)
  }
}
