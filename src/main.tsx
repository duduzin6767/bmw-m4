import {publicAsset} from './publicAsset'
import {useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Header} from './components/Header'
import {PaintProvider} from './components/PaintProvider'
import {PaintStudio} from './sections/PaintStudio'
import {Eyebrow, MMark} from './components/Shared'
import {Hero} from './sections/Hero'
import {Contact, Exterior, Interior, Performance, Technology} from './sections/Editorial'
import {Engineering} from './sections/Engineering'
import {Gallery} from './sections/Gallery'
import {installPageMotion} from './animations/scroll'
import {cslPhotography,links} from './data/vehicle'
import './styles/main.css'
import './styles/edition.css'

function App() {
  useEffect(installPageMotion, [])
  return <PaintProvider>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <Header />
    <main id="conteudo">
      <Hero />
      <PaintStudio />
      <Engineering />
      <Exterior />
      <Performance />
      <Interior />
      <Technology />
      <Gallery />
      <Contact />
    </main>
    <footer className="footer">
      <div className="container">
        <a className="brand" href="#inicio"><MMark /> <span>BMW M4</span></a>
        <Eyebrow>Beyond Performance</Eyebrow>
        <p>Projeto editorial independente. Modelo 3D do M4 Competition por SRT Performance. Fotografias do CSL pelo <a href={cslPhotography}>BMW Group PressClub</a>. Ficha técnica e imagens do M4 Competition por BMW Brasil.</p>
        <div className="footer-links">
          <a className="text-link" href={links.bmw}>BMW Brasil</a>
          <a className="text-link" href={publicAsset("bmw-m4-projeto.zip")} download>Código-fonte e README</a>
        </div>
      </div>
    </footer>
  </PaintProvider>
}

createRoot(document.getElementById('root')!).render(<App />)
