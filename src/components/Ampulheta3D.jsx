import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Ampulheta 3D: gira devagar, a areia escorre e, quando o bulbo de cima esvazia,
// ela vira sozinha. Segue o mouse com uma leve inclinação e ganha giro extra e
// balanço quando a página rola. Para de desenhar fora da tela.

const ALTURA_VIDRO = 1.45 // metade da altura do vidro
const DURACAO_AREIA = 9 // segundos para esvaziar
const DURACAO_VIRADA = 1.6
const DURACAO_ASSENTAR = 0.9 // areia escorregando até o gargalo depois de virar
const MONTE_MAX = 0.95 // altura do monte de baixo quando toda a areia caiu

// Raio do vidro na altura y (perfil de dois bulbos com gargalo no meio)
function raioVidro(y) {
  const u = Math.min(Math.abs(y) / ALTURA_VIDRO, 1)
  return 0.055 + 0.7 * Math.pow(Math.sin(u * Math.PI * 0.88), 0.85)
}

function perfilVidro() {
  const pts = []
  for (let i = 0; i <= 80; i++) {
    const y = -ALTURA_VIDRO + (i / 80) * ALTURA_VIDRO * 2
    pts.push(new THREE.Vector2(raioVidro(y), y))
  }
  return pts
}

// Base ornamentada: perfil de molduras girado em torno do eixo
function perfilBase() {
  return [
    [0.001, 0],
    [1.32, 0],
    [1.34, 0.05],
    [1.3, 0.1],
    [1.22, 0.12],
    [1.26, 0.17],
    [1.24, 0.22],
    [1.12, 0.25],
    [1.14, 0.3],
    [1.06, 0.34],
    [0.98, 0.36],
    [0.5, 0.38],
    [0.42, 0.44],
    [0.001, 0.44],
  ].map(([x, y]) => new THREE.Vector2(x, y))
}

// Coluna torneada com anéis e bulbos
function perfilColuna(altura) {
  const pts = []
  const n = 90
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const y = t * altura
    const g = (c, w, a) => Math.exp(-Math.pow((t - c) / w, 2)) * a
    // fuste fino, bulbo central, anéis perto das pontas e pés largos
    const r =
      0.05 +
      g(0.5, 0.07, 0.065) +
      g(0.38, 0.012, 0.03) + g(0.62, 0.012, 0.03) +
      g(0.13, 0.018, 0.04) + g(0.87, 0.018, 0.04) +
      g(0, 0.06, 0.07) + g(1, 0.06, 0.07)
    pts.push(new THREE.Vector2(r, y))
  }
  pts.unshift(new THREE.Vector2(0.001, 0))
  pts.push(new THREE.Vector2(0.001, altura))
  return pts
}

// Areia do bulbo de cima, numa forma só que cobre dois casos:
//  - parada no gargalo, com funil em cima (base 0.03, cone 0, funil > 0)
//  - logo após virar: o monte de baixo de cabeça para baixo, encostado no topo do vidro
//    (topo no fim do vidro, cone apontando para o gargalo, funil 0)
// base: onde a areia toca a parede embaixo; cone: quanto o centro desce abaixo da base;
// topo: nível na parede; funil1/funil2: quanto a superfície de cima afunda no meio.
function perfilAreiaCima({ base, cone, topo, funil1, funil2 }) {
  const pts = [
    new THREE.Vector2(0.001, base - cone),
    new THREE.Vector2(raioVidro(base) * 0.45, base - cone * (0.3 / 0.45)),
  ]
  const passos = 24
  for (let i = 0; i <= passos; i++) {
    const y = base + (i / passos) * (topo - base)
    pts.push(new THREE.Vector2(raioVidro(y) * 0.93, y))
  }
  pts.push(new THREE.Vector2(raioVidro(topo) * 0.5, topo - funil1))
  pts.push(new THREE.Vector2(0.001, topo - funil2))
  return pts
}

// Areia de cima em repouso, escorrendo pelo gargalo
const areiaCimaEscorrendo = (nivel) => ({
  base: 0.03,
  cone: 0,
  topo: nivel,
  funil1: 0.04,
  funil2: Math.min(0.14, nivel * 0.5),
})

// O monte de baixo (altura h) visto de cabeça para baixo, no bulbo de cima
const areiaCimaVirada = (h) => ({
  base: ALTURA_VIDRO - 0.04 - h * 0.55,
  cone: h * 0.45,
  topo: ALTURA_VIDRO - 0.04,
  funil1: 0,
  funil2: 0,
})

const misturar = (a, b, t) => {
  const r = {}
  for (const k in a) r[k] = a[k] + (b[k] - a[k]) * t
  return r
}

// Areia de baixo: monte em cone que cresce a partir do fundo
function perfilAreiaBaixo(altura) {
  const fundo = -ALTURA_VIDRO + 0.04
  const borda = fundo + altura * 0.55
  const pts = [new THREE.Vector2(0.001, fundo)]
  const passos = 24
  for (let i = 0; i <= passos; i++) {
    const y = fundo + (i / passos) * (borda - fundo)
    pts.push(new THREE.Vector2(raioVidro(y) * 0.93, y))
  }
  pts.push(new THREE.Vector2(raioVidro(borda) * 0.45, fundo + altura * 0.85))
  pts.push(new THREE.Vector2(0.001, fundo + altura))
  return pts
}

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function Ampulheta3D({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const box = ref.current
    // Com "reduzir movimento" ligado no sistema, tudo continua, só que mais devagar e suave
    const forca = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.7 : 1

    // Celular e tablet: menos pontos desenhados e areia refeita menos vezes. Em tela de celular
    // a diferença não aparece, e sobra folga para a rolagem.
    const toque = window.matchMedia('(hover: none)').matches
    const areiaPorSegundo = toque ? 20 : 30
    const lados = toque ? 32 : 48

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, toque ? 1.5 : 2))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    box.appendChild(renderer.domElement)
    renderer.domElement.setAttribute('aria-hidden', 'true')

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = ambiente

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
    camera.position.set(0, 0.9, 11)
    camera.lookAt(0, 0, 0)

    // Luz quente principal e contraluz dourada
    const luz = new THREE.DirectionalLight(0xffe2b0, 2.2)
    luz.position.set(4, 6, 5)
    scene.add(luz)
    const contra = new THREE.DirectionalLight(0xffb85c, 1.4)
    contra.position.set(-5, 2, -4)
    scene.add(contra)
    scene.add(new THREE.AmbientLight(0xfff1dc, 0.25))

    const ouro = new THREE.MeshStandardMaterial({ color: 0xd9a54e, metalness: 1, roughness: 0.26 })
    const ouroEscuro = new THREE.MeshStandardMaterial({ color: 0xb07a32, metalness: 1, roughness: 0.38 })
    const vidro = new THREE.MeshPhysicalMaterial({
      color: 0xfff4e0,
      metalness: 0.1,
      roughness: 0.03,
      transparent: true,
      opacity: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 3.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const areia = new THREE.MeshStandardMaterial({ color: 0x9c6524, roughness: 1, metalness: 0, envMapIntensity: 0.45 })

    // Montagem
    const ampulheta = new THREE.Group()
    const giro = new THREE.Group() // rotação contínua em Y
    const virada = new THREE.Group() // rotação de 180° quando esvazia
    giro.add(virada)
    virada.add(ampulheta)
    scene.add(giro)

    const vidroMesh = new THREE.Mesh(new THREE.LatheGeometry(perfilVidro(), 72), vidro)
    vidroMesh.renderOrder = 2
    ampulheta.add(vidroMesh)

    const baseGeo = new THREE.LatheGeometry(perfilBase(), 72)
    const baseBaixo = new THREE.Mesh(baseGeo, ouro)
    baseBaixo.position.y = -ALTURA_VIDRO - 0.44
    ampulheta.add(baseBaixo)
    const baseCima = new THREE.Mesh(baseGeo, ouro)
    baseCima.rotation.x = Math.PI
    baseCima.position.y = ALTURA_VIDRO + 0.44
    ampulheta.add(baseCima)

    // Golas que prendem o vidro nas bases
    const golaGeo = new THREE.TorusGeometry(0.36, 0.05, 16, 48)
    for (const s of [1, -1]) {
      const gola = new THREE.Mesh(golaGeo, ouroEscuro)
      gola.rotation.x = Math.PI / 2
      gola.position.y = s * (ALTURA_VIDRO - 0.02)
      ampulheta.add(gola)
    }

    const alturaColuna = ALTURA_VIDRO * 2
    const colunaGeo = new THREE.LatheGeometry(perfilColuna(alturaColuna), 24)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      const coluna = new THREE.Mesh(colunaGeo, ouro)
      coluna.position.set(Math.cos(a) * 0.98, -ALTURA_VIDRO, Math.sin(a) * 0.98)
      ampulheta.add(coluna)
    }

    const areiaCima = new THREE.Mesh(new THREE.BufferGeometry(), areia)
    const areiaBaixo = new THREE.Mesh(new THREE.BufferGeometry(), areia)
    ampulheta.add(areiaCima, areiaBaixo)

    const filete = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 1, 8, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf0c87a, roughness: 0.6, emissive: 0x6b4a14, emissiveIntensity: 0.4 }),
    )
    ampulheta.add(filete)

    // Atualiza areia conforme o progresso (0 = cheio em cima, 1 = tudo embaixo).
    // assentar (0→1): logo após virar, a areia sai do formato "monte de cabeça para baixo"
    // e escorrega até o gargalo, sem salto; só depois volta a escorrer.
    function areiaEm(valor, assentar = null) {
      const p = THREE.MathUtils.clamp(valor, 0, 1)
      const nivel = THREE.MathUtils.lerp(1.0, 0.04, p)
      const monte = THREE.MathUtils.lerp(0.02, MONTE_MAX, Math.pow(p, 0.85))
      areiaCima.geometry.dispose()
      areiaBaixo.geometry.dispose()

      if (assentar !== null) {
        const forma = misturar(areiaCimaVirada(MONTE_MAX), areiaCimaEscorrendo(1.0), suave(assentar))
        areiaCima.visible = true
        areiaCima.geometry = new THREE.LatheGeometry(perfilAreiaCima(forma), lados)
        areiaBaixo.visible = false
        areiaBaixo.geometry = new THREE.BufferGeometry()
        filete.visible = false
        return
      }

      areiaCima.visible = p < 0.985
      areiaCima.geometry = new THREE.LatheGeometry(perfilAreiaCima(areiaCimaEscorrendo(Math.max(nivel, 0.06))), lados)
      areiaBaixo.visible = true
      areiaBaixo.geometry = new THREE.LatheGeometry(perfilAreiaBaixo(monte), lados)
      const topoMonte = -ALTURA_VIDRO + 0.04 + monte
      const comprimento = Math.max(0.001, 0.02 - topoMonte)
      filete.scale.y = comprimento
      filete.position.y = 0.02 - comprimento / 2
      filete.visible = p > 0.002 && p < 0.985
    }

    // Tamanho
    function ajustar() {
      const w = box.clientWidth
      const h = box.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = w / h
      // Afasta a câmera em telas estreitas para a ampulheta caber inteira
      camera.position.z = w / h < 0.8 ? 12.8 : 12
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(ajustar)
    ro.observe(box)
    ajustar()

    // Inclinação seguindo o mouse
    const alvo = { x: 0, y: 0 }
    const atual = { x: 0, y: 0 }
    function mover(e) {
      if (e.pointerType !== 'mouse') return // o dedo rolando a página não inclina a ampulheta
      const r = box.getBoundingClientRect()
      alvo.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      alvo.y = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    function sair() {
      alvo.x = 0
      alvo.y = 0
    }
    box.addEventListener('pointermove', mover)
    box.addEventListener('pointerleave', sair)

    // Ciclo: escorrer → pausa → virar → assentar → recomeçar
    let progresso = 0
    let fase = 'escorrendo'
    let tempoFase = 0
    let anterior = performance.now()
    let visivel = false
    let quadro = 0
    let ultimoScroll = window.scrollY
    let impulso = 0
    let inclinacaoScroll = 0
    // Desempenho (iPhone com tela de 120 Hz):
    // - a areia só é refeita quando muda de "degrau" (~30 vezes por segundo, 20 no celular). Antes eram duas
    //   geometrias novas por quadro, e o lixo de memória causava pequenos trancos na página;
    // - o desenho na tela fica limitado a ~60 quadros por segundo.
    let chaveAreia = ''
    let ultimoDesenho = 0

    function desenhar(agora) {
      // O primeiro carimbo do rAF pode ser anterior a performance.now(): nunca deixar dt negativo
      const dt = THREE.MathUtils.clamp((agora - anterior) / 1000, 0, 0.05)
      anterior = agora

      if (fase === 'escorrendo') {
        progresso = Math.min(1, progresso + dt / DURACAO_AREIA)
        if (progresso >= 1) {
          fase = 'pausa'
          tempoFase = 0
        }
      } else if (fase === 'pausa') {
        tempoFase += dt
        if (tempoFase > 0.7) {
          fase = 'virando'
          tempoFase = 0
        }
      } else if (fase === 'virando') {
        tempoFase += dt
        const t = Math.min(tempoFase / DURACAO_VIRADA, 1)
        virada.rotation.z = suave(t) * Math.PI
        if (t >= 1) {
          // Volta a rotação a zero (a armação é simétrica) e passa a areia para o bulbo
          // de cima exatamente no formato em que ela ficou depois de virar
          virada.rotation.z = 0
          progresso = 0
          fase = 'assentando'
          tempoFase = 0
        }
      } else if (fase === 'assentando') {
        tempoFase += dt
        if (tempoFase >= DURACAO_ASSENTAR) {
          fase = 'escorrendo'
        }
      }
      // pausa e virada: a areia não muda de forma (só gira junto com o vidro)
      if (fase === 'assentando') {
        const a = Math.min(tempoFase / DURACAO_ASSENTAR, 1)
        const chave = `a${Math.round(a * areiaPorSegundo)}`
        if (chave !== chaveAreia) {
          chaveAreia = chave
          areiaEm(0, a)
        }
      } else if (fase === 'escorrendo') {
        const chave = `e${Math.round(progresso * DURACAO_AREIA * areiaPorSegundo)}`
        if (chave !== chaveAreia) {
          chaveAreia = chave
          areiaEm(progresso)
        }
      }

      // Scroll: cada pixel rolado vira giro extra, com inércia que desacelera aos poucos
      const y = window.scrollY
      const deltaScroll = y - ultimoScroll
      ultimoScroll = y
      // ~15° de giro extra por "clique" da rodinha (100px), espalhado em ~1s de inércia
      impulso += deltaScroll * 0.0002 * forca
      impulso = THREE.MathUtils.clamp(impulso, -0.03, 0.03)
      impulso *= 0.95
      inclinacaoScroll += (THREE.MathUtils.clamp(deltaScroll * 0.004 * forca, -0.18, 0.18) - inclinacaoScroll) * 0.04

      giro.rotation.y += dt * 0.25 * forca + impulso
      atual.x += (alvo.x - atual.x) * 0.06
      atual.y += (alvo.y - atual.y) * 0.06
      giro.rotation.x = atual.y * 0.18 + inclinacaoScroll
      giro.rotation.z = -atual.x * 0.1 - inclinacaoScroll * 0.4
      giro.position.y = Math.sin(agora / 1400) * 0.06

      if (agora - ultimoDesenho >= 15) {
        ultimoDesenho = agora
        renderer.render(scene, camera)
      }
      if (visivel) quadro = requestAnimationFrame(desenhar)
    }

    // Primeiro desenho já aqui, fora da tela: prepara a placa de vídeo agora, e não com a
    // pessoa rolando para dentro da seção
    areiaEm(0)
    renderer.render(scene, camera)

    const io = new IntersectionObserver(
      ([entrada]) => {
        const estava = visivel
        visivel = entrada.isIntersecting
        if (visivel && !estava) {
          anterior = performance.now()
          ultimoScroll = window.scrollY
          quadro = requestAnimationFrame(desenhar)
        } else if (!visivel) {
          cancelAnimationFrame(quadro)
        }
      },
      { rootMargin: '120px' },
    )
    io.observe(box)

    return () => {
      cancelAnimationFrame(quadro)
      io.disconnect()
      ro.disconnect()
      box.removeEventListener('pointermove', mover)
      box.removeEventListener('pointerleave', sair)
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
      })
      ;[ouro, ouroEscuro, vidro, areia, filete.material].forEach((m) => m.dispose())
      ambiente.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={ref} className={className} />
}
