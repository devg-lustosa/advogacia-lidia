import Lenis from 'lenis'

// Rolagem suave em toda a página: cada giro da rodinha vira um deslize contínuo
// em vez de saltos de 100px. Com isso as animações ligadas ao scroll (ampulheta,
// folhas, estátua) andam quadro a quadro, sem tranco. Toque no celular fica nativo.
export const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true })

function rodar(tempo) {
  lenis.raf(tempo)
  requestAnimationFrame(rodar)
}
requestAnimationFrame(rodar)

// Leva até uma seção do menu com o mesmo deslize suave
export function irPara(id) {
  const alvo = document.getElementById(id)
  if (!alvo) return
  lenis.scrollTo(alvo, { duration: 1.4 })
}
