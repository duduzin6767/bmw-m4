import {CarouselNavigation} from '../components/CarouselControls'
import {PhotoTransition} from '../components/PhotoTransition'
import {stats} from '../data/vehicle'
import {useCarousel} from '../hooks/useCarousel'

const openingViews = [
  {label:'Na pista', src:'/images/csl-pista.webp', alt:'BMW M4 CSL cinza em uma curva do circuito'},
  {label:'Estúdio', src:'/images/csl-frente.webp', alt:'BMW M4 CSL cinza visto de frente em um estúdio'},
  {label:'Traseira', src:'/images/csl-traseira.webp', alt:'BMW M4 CSL cinza visto de três quartos traseiro no estúdio'},
]

export function Hero() {
  const carousel=useCarousel(openingViews.length)
  const {index}=carousel
  const view=openingViews[index]
  return <>
    <section id="inicio" className="csl-hero" aria-labelledby="hero-title">
      <div ref={carousel.viewport} className="hero-frame" id="hero-media">
        <PhotoTransition photo={view} previous={carousel.previous===undefined?undefined:openingViews[carousel.previous]}
          eager priority={index===0?'high':'auto'}/>
        <CarouselNavigation labels={openingViews.map(view=>view.label)} index={index}
          onSelect={carousel.select} onStep={carousel.step} controls="hero-media"/>
      </div>
      <div className="hero-layout">
        <div className="hero-intro">
          <p className="hero-concept">Beyond Performance</p>
          <h1 id="hero-title">BMW M4 CSL</h1>
          <p className="hero-model">Competition Sport Lightweight</p>
          <div className="hero-actions">
            <a className="hero-cta" href="#cores">Configurar M4 Competition</a>
            <a className="hero-motor-link" href="#galeria">Ver fotos</a>
          </div>
        </div>
      </div>
    </section>
    <section className="metrics" aria-labelledby="metrics-title">
      <div className="container metrics-layout">
        <div className="metrics-heading">
          <p>BMW M4 Competition Coupé</p>
          <h2 id="metrics-title">Em números</h2>
        </div>
        <dl className="metrics-grid">
          {stats.map(({value,unit,label})=><div key={label}><dt>{label}</dt><dd>{value}<span>{unit}</span></dd></div>)}
        </dl>
      </div>
    </section>
  </>
}
