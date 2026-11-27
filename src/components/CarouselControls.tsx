import {publicAsset} from '../publicAsset'
import type {ReactNode} from 'react'
import {useCarousel} from '../hooks/useCarousel'
import {LargePhoto} from './LargePhoto'

export function CarouselNavigation({labels,index,onSelect,onStep,controls}:{
  labels:readonly string[];index:number;onSelect:(index:number)=>void;onStep:(direction:-1|1)=>void;controls?:string
}) {
  if(labels.length<2) return null
  return <div className="carousel-navigation" role="group" aria-label="Navegação das fotos">
    <button className="carousel-arrow carousel-back" type="button" aria-label="Foto anterior" aria-controls={controls} onClick={()=>onStep(-1)} />
    {labels.map((label,i)=><button className="carousel-mark" key={i} type="button"
      aria-label={'Ver foto '+(i+1)+' · '+label} aria-current={i===index?'true':undefined}
      aria-controls={controls} onClick={()=>onSelect(i)} />)}
    <button className="carousel-arrow carousel-forward" type="button" aria-label="Próxima foto" aria-controls={controls} onClick={()=>onStep(1)} />
  </div>
}

export function PhotoCarousel({photos,className,label,coverTitle,large=false}:{
  photos:readonly {src:string;alt:string;title:string}[];className:string;label:string;coverTitle?:ReactNode;large?:boolean
}) {
  const carousel=useCarousel(photos.length)
  const photo=photos[carousel.index]
  return <figure className={className} aria-label={label}>
    <div className={'photo-carousel-frame'+(coverTitle?' photo-cover':'')} ref={carousel.viewport}>
      {coverTitle}
      {coverTitle||large?<LargePhoto key={photo.src} src={photo.src} alt={photo.alt}/>:
        <img key={photo.src} src={publicAsset(photo.src)} alt={photo.alt} loading="lazy" />}
      <CarouselNavigation labels={photos.map(photo=>photo.title)} index={carousel.index}
        onSelect={carousel.select} onStep={carousel.step}/>
    </div>
    <figcaption className={'photo-carousel-controls'+(coverTitle?' container':'')}>
      <span>{photo.title}</span>
    </figcaption>
  </figure>
}
