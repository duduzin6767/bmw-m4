import {publicAsset} from '../publicAsset'

export function LargePhoto({src,alt,lazy=true,fetchPriority}:{src:string;alt:string;lazy?:boolean;fetchPriority?:'high'|'auto'}) {
  return <picture>
    <source media="(min-width: 960px), (min-resolution: 2dppx)" srcSet={publicAsset(src.replace('/images/','/images/wide/'))} />
    <img src={publicAsset(src)} alt={alt} loading={lazy?'lazy':undefined} fetchPriority={fetchPriority} />
  </picture>
}
