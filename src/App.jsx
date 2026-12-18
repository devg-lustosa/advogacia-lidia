import Hero from './components/Hero.jsx'
import SecaoSobre from './components/SecaoSobre.jsx'
import SecaoTempo from './components/SecaoTempo.jsx'
import SecaoPorQue from './components/SecaoPorQue.jsx'
import FolhasViajantes from './components/FolhasViajantes.jsx'
// Versão em grid (SecaoAreas.jsx) continua no projeto para voltar, se preferir
import SecaoAreasPastas from './components/SecaoAreasPastas.jsx'
import SecaoDuvidas from './components/SecaoDuvidas.jsx'
import Cabecalho from './components/Cabecalho.jsx'
import WhatsAppFlutuante from './components/WhatsAppFlutuante.jsx'
import Rodape from './components/Rodape.jsx'

export default function App() {
  return (
    <>
      <Cabecalho />
      <WhatsAppFlutuante />
      <main>
        <Hero />
        <SecaoSobre />
        {/* Diferenciais e Prazos dividem a camada das folhas, que viajam de uma para a outra */}
        <div className="relative overflow-x-clip">
          <SecaoPorQue />
          <SecaoTempo />
          <FolhasViajantes />
        </div>
        {/* Fora da camada das folhas: elas param em Prazos.
            Áreas em pastas que sobem com o scroll. Para voltar ao grid de cartões: importar e usar <SecaoAreas /> */}
        <SecaoAreasPastas />
        <SecaoDuvidas />
      </main>
      <Rodape />
    </>
  )
}
