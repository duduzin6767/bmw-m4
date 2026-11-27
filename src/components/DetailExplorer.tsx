import {useEffect,useId,type ReactNode} from 'react'
import {useCarousel} from '../hooks/useCarousel'
import {CarouselNavigation} from './CarouselControls'
import {PhotoTransition} from './PhotoTransition'

type Perspective = {title:string;label:string;text:string;image:string;alt:string}
export function DetailExplorer({items,coverTitle}:{items:Perspective[];coverTitle?:ReactNode}) {
  const carousel=useCarousel(items.length)
  const {index,select}=carousel
  const id=useId()
  const current=items[index]
  const toPhoto=({image,alt}:Perspective)=>({src:'/images/'+image+'.webp',alt})
  const wheelIndex=items.findIndex(item=>item.image==='csl-roda')
  useEffect(()=>{
    if(wheelIndex<0) return
    const reveal=()=>{if(location.hash==='#rodas')select(wheelIndex)}
    reveal()
    window.addEventListener('hashchange',reveal)
    return ()=>window.removeEventListener('hashchange',reveal)
  },[select,wheelIndex])

  return <div className="detail-explorer" id={wheelIndex>=0?'rodas':undefined}>
    <div className={'detail-media'+(coverTitle?' photo-cover':'')} id={id} ref={carousel.viewport}>
      {coverTitle}
      <PhotoTransition photo={toPhoto(current)} previous={carousel.previous===undefined?undefined:toPhoto(items[carousel.previous])}
        large={Boolean(coverTitle)} eager/>
      <CarouselNavigation labels={items.map(item=>item.title)} index={index} onSelect={select}
        onStep={carousel.step} controls={id}/>
    </div>
    <div className={'detail-body'+(coverTitle?' container':'')}>
      <h3>{current.label}</h3>
      <p>{current.text}</p>
    </div>
  </div>
}
