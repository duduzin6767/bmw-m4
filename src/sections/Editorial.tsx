import {PhotoCarousel} from '../components/CarouselControls'
import {Eyebrow, Action} from '../components/Shared'
import {DetailExplorer} from '../components/DetailExplorer'
import {cockpit, configuration, exterior, links, technologies} from '../data/vehicle'

const enginePhotos = [
  {src:'/images/engine.webp',alt:'Motor de seis cilindros no cofre do M4 Competition',title:'Motor S58 · M4 Competition'},
  {src:'/images/csl-motor.webp',alt:'Cofre do M4 CSL com as travessas do chassi à vista',title:'Cofre do motor · M4 CSL'},
]
const techPhotos = [
  {src:'/images/steering.webp',alt:'Teclas M1 e M2 no volante do M4 Competition',title:'Volante M'},
  {src:'/images/dash.webp',alt:'Tela curva e painel do M4 Competition',title:'BMW Curved Display'},
  {src:'/images/gearbox.webp',alt:'Alavanca de câmbio e botões do console central do M4 Competition',title:'Console central'},
]
const interiorPhotos = [
  {src:'/images/csl-cockpit.webp',alt:'Bancos concha e cockpit original do BMW M4 CSL',title:'Bancos concha'},
  {src:'/images/csl-painel.webp',alt:'Painel e volante do BMW M4 CSL vistos dos bancos dianteiros',title:'Painel e volante'},
  {src:'/images/csl-bancos.webp',alt:'Bancos de fibra de carbono do BMW M4 CSL vistos de lado',title:'Bancos de fibra de carbono'},
]

export function Exterior() {
  return <section className="section" id="design" aria-labelledby="exterior-title">
    <DetailExplorer items={exterior} coverTitle={
      <div className="photo-cover-title container">
        <h2 id="exterior-title">Exterior</h2>
      </div>
    } />
  </section>
}

export function Performance() {
  return <section className="performance section" id="desempenho">
    <div className="container performance-grid">
      <div className="performance-copy" data-reveal>
        <Eyebrow>Desempenho do M4 Competition</Eyebrow>
        <h2>510 cv no eixo traseiro.</h2>
        <p>O S58 de 2.993 cm³ entrega 510 cv a 6.250 rpm. Os 650 Nm chegam entre 2.750 e 5.500 rpm e seguem para o eixo traseiro pela transmissão M Steptronic de oito marchas.</p>
        <dl className="spec-list">
          <div><dt>Sobrealimentação</dt><dd>M TwinPower Turbo</dd></div>
          <div><dt>Transmissão</dt><dd>M Steptronic · 8 marchas</dd></div>
          <div><dt>Tração</dt><dd>Traseira · diferencial ativo M</dd></div>
          <div><dt>Velocidade máxima</dt><dd>290 km/h¹</dd></div>
        </dl>
        <p className="note">¹ Valor divulgado pela BMW Brasil com o M Driver’s Package.</p>
      </div>
      <PhotoCarousel photos={enginePhotos} className="engine-still" label="Fotos do motor"/>
    </div>
  </section>
}
export function Interior() {
  return <section className="section" id="interior" aria-labelledby="interior-title">
    <PhotoCarousel photos={interiorPhotos} className="csl-interior-gallery" label="Fotos do interior do M4 CSL" coverTitle={
      <div className="photo-cover-title container"><h2 id="interior-title">Interior</h2></div>
    }/>
    <details className="cockpit-reference container">
      <summary>Fotos do interior do M4 Competition</summary>
      <DetailExplorer items={cockpit} />
    </details>
  </section>
}
export function Technology() {
  return <section className="technology section" id="tecnologia">
    <div className="container technology-grid">
      <div className="technology-heading" data-reveal>
        <Eyebrow>Tecnologia do M4 Competition</Eyebrow><h2>Controle ao volante</h2>
        <p>Personalize o comportamento do M4 e consulte os recursos de assistência desta configuração.</p>
      </div>
      <PhotoCarousel photos={techPhotos} className="technology-gallery" label="Fotos dos comandos" large/>
      <div className="accordion">
        {technologies.map(({title, text}, i) => <details key={title} open={i === 0}>
          <summary>{title}<span aria-hidden="true" /></summary>
          <p>{text}</p>
        </details>)}
      </div>
    </div>
  </section>
}
export function Contact() {
  return <section className="section contact" id="contato">
    <div className="container contact-grid">
      <div data-reveal>
        <Eyebrow>Configuração BMW Brasil</Eyebrow>
        <h2>One machine.<br />One experience.</h2>
        <p className="contact-model">BMW M4 Competition Coupé · G82</p>
        <strong className="price">R$ 915.950</strong>
        <p className="note">Preço público sugerido no configurador BMW Brasil, consultado em 27/11/2026. Consulte a disponibilidade na rede autorizada.</p>
        <div className="contact-actions">
          <Action href={links.proposal} primary external>Solicitar proposta</Action>
          <Action href={links.whatsapp} external>WhatsApp BMW</Action>
        </div>
        <a className="text-link" href={links.visit} target="_blank" rel="noreferrer">Falar com uma concessionária para agendar visita</a>
      </div>
      <div className="configuration">
        <h3>M4 Competition Coupé</h3>
        <dl className="spec-list">{configuration.map((item) => <div key={item.code}><dt>{item.name}</dt><dd>{item.value}</dd></div>)}</dl>
        <a className="text-link" href={links.configurator} target="_blank" rel="noreferrer">Ver configuração oficial</a>
      </div>
    </div>
  </section>
}
