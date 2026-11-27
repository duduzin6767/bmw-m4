import {publicAsset} from '../publicAsset'
import {LargePhoto} from './LargePhoto'

type Photo={src:string;alt:string}

export function PhotoTransition({photo,previous,large=true,eager=false,priority}:{photo:Photo;previous?:Photo;large?:boolean;eager?:boolean;priority?:'high'|'auto'}) {
  return <div className="photo-transition">
    {previous&&<div className="photo-layer" aria-hidden="true">
      {large?<LargePhoto src={previous.src} alt=""/>:<img src={publicAsset(previous.src)} alt=""/>}
    </div>}
    <div key={photo.src} className="photo-layer photo-layer-current">
      {large?<LargePhoto src={photo.src} alt={photo.alt} lazy={!eager} fetchPriority={priority}/>:
        <img src={publicAsset(photo.src)} alt={photo.alt} loading={eager?undefined:'lazy'}/>}
    </div>
  </div>
}
