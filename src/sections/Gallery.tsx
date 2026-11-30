import {useEffect, useRef, useState} from 'react'
import {CarouselNavigation} from '../components/CarouselControls'
import {LargePhoto} from '../components/LargePhoto'
import {PhotoTransition} from '../components/PhotoTransition'
import {useCarousel} from '../hooks/useCarousel'
import {gallery} from '../data/vehicle'

export function Gallery() {
  const [expanded,setExpanded]=useState(false)
  const carousel=useCarousel(gallery.length,!expanded)
  const {index:selected,step}=carousel
  const dialog = useRef<HTMLDialogElement>(null)
  const slide = gallery[selected]
  const labels=gallery.map(photo=>photo.title)
  const toPhoto=({image,alt}:typeof slide)=>({src:'/images/'+image+'.webp',alt})
  const keys = (event: React.KeyboardEvent) => {
    if (event.defaultPrevented||(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')) return
    event.preventDefault()
    step(event.key==='ArrowRight'?1:-1)
  }
  useEffect(() => () => dialog.current?.close(), [])
  return <section className="section" id="galeria" onKeyDown={keys} aria-labelledby="gallery-title">
    <div className="gallery-stage photo-cover" id="gallery-media" ref={carousel.viewport}>
      <div className="photo-cover-title">
        <h2 id="gallery-title">BMW M4 CSL em fotos</h2>
      </div>
      <button className="gallery-expand" type="button" onClick={() => {dialog.current?.showModal();setExpanded(true)}} aria-label={'Ampliar '+slide.title}>
        <PhotoTransition photo={toPhoto(slide)} previous={carousel.previous===undefined?undefined:toPhoto(gallery[carousel.previous])}/>
        <span aria-hidden="true">+</span>
      </button>
      <CarouselNavigation labels={labels} index={selected} onSelect={carousel.select} onStep={step} controls="gallery-media"/>
    </div>
    <dialog ref={dialog} onClose={()=>setExpanded(false)} className="lightbox" aria-label="Imagem ampliada"
      onClick={(event) => {if (event.target === dialog.current) dialog.current?.close()}}>
      <button className="lightbox-close" type="button" onClick={() => dialog.current?.close()} autoFocus>Fechar <span aria-hidden="true">×</span></button>
      <div className="lightbox-photo">
        <LargePhoto src={'/images/'+slide.image+'.webp'} alt={slide.alt}/>
        <CarouselNavigation labels={labels} index={selected} onSelect={carousel.select} onStep={step}/>
      </div>
      <span className="sr-only" aria-live="polite">{slide.title}</span>
    </dialog>
  </section>
}
