export const paints = {
  cinza: {factory:true, name:'Cinza Frozen Brooklyn', swatch:'#929ba4', color:[.125,.145,.165], metalness:.48, roughness:.42, clearcoat:.17},
  branco: {factory:true, name:'Branco Alpino', swatch:'#eeede7', color:[.80,.79,.74], metalness:.10, roughness:.27, clearcoat:.31},
  preto: {factory:true, name:'Preto Safira', swatch:'#272c36', color:[.032,.039,.053], metalness:.63, roughness:.24, clearcoat:.40},
  azul: {factory:false, name:'Azul Cobalto', swatch:'#2357bc', color:[.013,.074,.30], metalness:.50, roughness:.30, clearcoat:.36},
  verde: {factory:false, name:'Verde Esmeralda', swatch:'#20886b', color:[.011,.24,.145], metalness:.47, roughness:.30, clearcoat:.34},
  vermelho: {factory:false, name:'Vermelho Carmim', swatch:'#bf394a', color:[.51,.019,.037], metalness:.37, roughness:.31, clearcoat:.36},
} as const
export type PaintId = keyof typeof paints
export const paintIds = Object.keys(paints) as PaintId[]
export const defaultPaint: PaintId = 'azul'
