export function LargePhoto({src,alt,lazy=true,fetchPriority}:{src:string;alt:string;lazy?:boolean;fetchPriority?:'high'|'auto'}) {
  return <picture>
    <source media="(min-width: 960px), (min-resolution: 2dppx)" srcSet={src.replace('/images/','/images/wide/')} />
    <img src={src} alt={alt} loading={lazy?'lazy':undefined} fetchPriority={fetchPriority} />
  </picture>
}
