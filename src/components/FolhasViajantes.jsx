import { useEffect, useRef } from 'react'
import FolhaDourada from './FolhaDourada.jsx'
import { forca, ligarAnimacao, limita, suaviza } from '../animacao.js'

// Folhas douradas numa camada por cima das seções #prazos e #por-que.
// Com o scroll elas saem da seção que vem primeiro na página e viajam em curva, girando,
// até seus lugares na seguinte (a ordem é lida do DOM, então trocar as seções de lugar
// no App não quebra a viagem). Antes e depois da viagem continuam reagindo ao scroll
// (sobem, giram e balançam com a velocidade). Paradas, dançam no ar em 3D: derivam,
// inclinam e viram de lado como folha caindo, cada uma no seu ritmo (ondas somadas,
// sem repetição visível). Só transform, e as posições são medidas fora do quadro.
//
// a/b: posição em #prazos e em #por-que, em fração da largura (x) e altura (y) da seção; r = giro.
// curva: desvio lateral (px) no meio da viagem; giro: voltas extras (graus) durante a viagem;
// sobe/roda: parallax antes e depois da viagem; balanco: giro conforme a velocidade.
const folhas = [
  {
    tam: 'w-14 sm:w-20',
    a: { x: 0.54, y: 0.05, r: 58 },
    b: { x: 0.58, y: 0.07, r: 35 },
    curva: -140, giro: 200, sobe: -140, roda: 40, balanco: 1.4,
  },
  {
    tam: 'hidden w-16 sm:block lg:w-24',
    a: { x: 0.9, y: 0.08, r: -24 },
    b: { x: 0.86, y: 0.16, r: -70 },
    curva: 120, giro: -260, sobe: -200, roda: -60, balanco: -1.8,
  },
  {
    tam: 'w-14 sm:w-20',
    a: { x: 0.09, y: 0.9, r: -38 },
    b: { x: 0.04, y: 0.64, r: 15 },
    curva: 160, giro: 180, sobe: -90, roda: -40, balanco: 1.1,
  },
  {
    tam: 'hidden w-16 sm:block lg:w-[5.5rem]',
    a: { x: 0.6, y: 0.92, r: 150 },
    b: { x: 0.64, y: 0.94, r: 200 },
    curva: -110, giro: 240, sobe: -240, roda: 80, balanco: -2.2,
  },
]

// Ritmo próprio de cada folha na dança parada (frequências em rad/s e fases)
const ritmos = [
  { w1: 0.9, w2: 1.37, w3: 0.53, fase: 0 },
  { w1: 0.74, w2: 1.21, w3: 0.61, fase: 2.1 },
  { w1: 1.02, w2: 1.49, w3: 0.47, fase: 4.3 },
  { w1: 0.81, w2: 1.13, w3: 0.69, fase: 1.2 },
]

export default function FolhasViajantes() {
  const ref = useRef(null)

  useEffect(() => {
    const camada = ref.current
    const container = camada.parentElement
    const prazos = container.querySelector('#prazos')
    const porQue = container.querySelector('#por-que')
    // s2 = seção de origem (a de cima), s3 = destino; pos() devolve [origem, destino] da folha
    const prazosPrimeiro = Boolean(prazos.compareDocumentPosition(porQue) & Node.DOCUMENT_POSITION_FOLLOWING)
    const [s2, s3] = prazosPrimeiro ? [prazos, porQue] : [porQue, prazos]
    const pos = (f) => (prazosPrimeiro ? [f.a, f.b] : [f.b, f.a])
    const els = [...camada.querySelectorAll('[data-folha]')]
    const danca = els.map((el) => el.firstElementChild)

    // Tudo em posições dentro do container, medidas ao montar e no resize, nunca no quadro
    let tamanhos = []
    let cx2 = 0 // centro vertical da origem
    let cx3 = 0 // centro vertical do destino
    let topoOrigem = 0
    let trajetos = []
    let ultimo = window.scrollY
    let velocidade = 0
    let agitacao = 0
    let visiveis = null

    return ligarAnimacao(container, {
      margem: '200px',
      continua: true, // dança mesmo com a página parada
      medir: () => {
        tamanhos = els.map((el) => [el.offsetWidth, el.offsetHeight])
        const rc = container.getBoundingClientRect()
        const r2 = s2.getBoundingClientRect()
        const r3 = s3.getBoundingClientRect()
        topoOrigem = r2.top - rc.top
        cx2 = topoOrigem + r2.height / 2
        cx3 = r3.top - rc.top + r3.height / 2
        trajetos = folhas.map((f) => {
          const [pa, pb] = pos(f)
          return {
            pa,
            pb,
            ax: r2.left - rc.left + pa.x * r2.width,
            ay: topoOrigem + pa.y * r2.height,
            bx: r3.left - rc.left + pb.x * r3.width,
            by: r3.top - rc.top + pb.y * r3.height,
          }
        })
      },
      passo: (sec, { y, vh, agora }) => {
        // saltos grandes (voltar à seção, link do menu) não contam como velocidade
        const delta = limita(y - ultimo, -200, 200)
        ultimo = y
        velocidade = (velocidade + (delta - velocidade) * 0.06) * 0.96
        const v = limita(velocidade, -40, 40) * forca
        // agitação sobe quando rola e assenta devagar: a dança ganha força depois do scroll
        agitacao += (Math.min(1, Math.abs(velocidade) / 25) - agitacao) * 0.03
        const s = agora / 1000

        const base = sec.topo - y
        // 0 com a seção de origem no centro da tela, 1 com a de destino no centro
        const bruto = (vh / 2 - (base + cx2)) / (cx3 - cx2)
        const t = suaviza(limita(bruto, 0, 1))
        const antes = limita(bruto, -1.2, 0) * forca
        const depois = limita(bruto - 1, 0, 1.2) * forca
        const aparecer = base + topoOrigem < vh * 0.8
        if (aparecer !== visiveis) {
          visiveis = aparecer
          els.forEach((el) => (el.style.opacity = aparecer ? '1' : '0'))
        }

        els.forEach((el, i) => {
          const [w, h] = tamanhos[i]
          if (!w) return // folha escondida neste tamanho de tela
          const f = folhas[i]
          const { pa, pb, ax, ay, bx, by } = trajetos[i]
          const x = ax + (bx - ax) * t + Math.sin(t * Math.PI) * f.curva
          const yy = ay + (by - ay) * t + (antes + depois) * f.sobe
          const rot = pa.r + (pb.r - pa.r) * t + t * f.giro + (antes + depois) * f.roda + v * f.balanco * 0.4
          el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(yy - h / 2).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`

          // dança no lugar: deriva em 8, inclina e vira em 3D (rotateX/Y)
          const r = ritmos[i]
          const a = (1 + agitacao * 0.6) * forca
          const p = s + r.fase
          const dx = (Math.sin(p * r.w1) * 16 + Math.sin(p * r.w2 * 1.9) * 6) * a
          const dy = (Math.sin(p * r.w1 * 2) * 12 + Math.cos(p * r.w3) * 10) * a
          const rz = (Math.sin(p * r.w1 + 0.6) * 14 + Math.sin(p * r.w3 * 2.3) * 6) * a
          const rx = (Math.sin(p * r.w2) * 32 + Math.sin(p * r.w3 * 1.7) * 10) * a
          const ry = (Math.cos(p * r.w1 * 1.3) * 46 + Math.sin(p * r.w2 * 0.7) * 14) * a
          danca[i].style.transform =
            `perspective(600px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) ` +
            `rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
        })
      },
    })
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      {folhas.map((f, i) => (
        <div
          key={i}
          data-folha={i}
          className={`absolute left-0 top-0 opacity-0 transition-opacity duration-[1400ms] will-change-transform ${f.tam}`}
        >
          <div className="will-change-transform [transform-style:preserve-3d]">
            <FolhaDourada className="folha block w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
