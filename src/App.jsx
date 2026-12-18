import Hero from './components/Hero.jsx'
import SecaoTempo from './components/SecaoTempo.jsx'
import SecaoPorQue from './components/SecaoPorQue.jsx'
import FolhasViajantes from './components/FolhasViajantes.jsx'
import SecaoAreas from './components/SecaoAreas.jsx'
import SecaoDuvidas from './components/SecaoDuvidas.jsx'
import Cabecalho from './components/Cabecalho.jsx'
import WhatsAppFlutuante from './components/WhatsAppFlutuante.jsx'

export default function App() {
  return (
    <>
      <Cabecalho />
      <WhatsAppFlutuante />
      <main>
        <Hero />
        {/* Diferenciais e Prazos dividem a camada das folhas, que viajam de uma para a outra */}
        <div className="relative overflow-x-clip">
          <SecaoPorQue />
          <SecaoTempo />
          <FolhasViajantes />
        </div>
        {/* Fora da camada das folhas: elas param em Prazos */}
        <SecaoAreas />
        <SecaoDuvidas />
      </main>
    </>
  )
}
