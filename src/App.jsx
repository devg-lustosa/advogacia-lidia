import Hero from './components/Hero.jsx'
import SecaoTempo from './components/SecaoTempo.jsx'
import SecaoPorQue from './components/SecaoPorQue.jsx'
import FolhasViajantes from './components/FolhasViajantes.jsx'

export default function App() {
  return (
    <main>
      <Hero />
      {/* Seções 2 e 3 dividem a camada das folhas, que viajam de uma para a outra */}
      <div className="relative overflow-x-clip">
        <SecaoTempo />
        <SecaoPorQue />
        <FolhasViajantes />
      </div>
    </main>
  )
}
