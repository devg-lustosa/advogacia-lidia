import { useEffect, useRef, useState } from 'react'

// Revela uma seção uma vez quando ela entra na tela (usa as classes .revelar / .is-visivel)
export default function useRevelar(limite = 0.2) {
  const ref = useRef(null)
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisivel(true)
          io.disconnect()
        }
      },
      { threshold: limite },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [limite])
  return [ref, visivel]
}
