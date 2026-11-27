import type {PaintId} from './paints'

export const upholstery = {
  laranja: {name:'Laranja Kyalami', swatch:'#b86535', color:[.49,.145,.045]},
  preto: {name:'Preto', swatch:'#282c32', color:[.031,.035,.040]},
  bege: {name:'Bege claro', swatch:'#d8c3a0', color:[.63,.50,.36]},
} as const
export const rims = {
  grafite: {name:'Grafite', swatch:'#535b64', color:[.066,.070,.075]},
  prata: {name:'Prata', swatch:'#bfc6cc', color:[.51,.53,.55]},
  bronze: {name:'Bronze', swatch:'#ad7d51', color:[.31,.16,.065]},
} as const
export type UpholsteryId = keyof typeof upholstery
export type RimId = keyof typeof rims
export type Appearance = {paint:PaintId; interior:UpholsteryId; wheel:RimId}
export type FinishGroup = 'interior'|'rodas'
