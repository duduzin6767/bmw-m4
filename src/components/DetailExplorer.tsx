import {publicAsset} from '../publicAsset'
import {useEffect,useId,type ReactNode} from 'react'
import {useCarousel} from '../hooks/useCarousel'
import {CarouselNavigation} from './CarouselControls'
import {LargePhoto} from './LargePhoto'

type Perspective = {title:string;label:string;text:string;image:string;alt:string}
export function DetailExplorer({items,coverTitle}:{items:Perspective[];coverTitle?:ReactNode}) {
  const carousel=useCarousel(items.length)
  const {index,select}=carousel
  const id=useId()
  const current=items[index]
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
      {coverTitle?<LargePhoto key={current.image} src={'/images/'+current.image+'.webp'} alt={current.alt} lazy={false}/>:
        <img key={current.image} src={publicAsset('/images/'+current.image+'.webp')} alt={current.alt} />}
      <CarouselNavigation labels={items.map(item=>item.title)} index={index} onSelect={select}
        onStep={carousel.step} controls={id}/>
    </div>
    <div className={'detail-body'+(coverTitle?' container':'')}>
      <h3>{current.label}</h3>
      <p>{current.text}</p>
    </div>
  </div>
}
