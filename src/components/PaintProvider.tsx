import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import {defaultPaint,paintIds,type PaintId} from '../data/paints'
import {rims,upholstery,type Appearance,type RimId,type UpholsteryId} from '../data/finishes'

type StudioStyle = Appearance & {
  setPaint:(paint:PaintId)=>void
  setInterior:(interior:UpholsteryId)=>void
  setWheel:(wheel:RimId)=>void
}

export const defaultAppearance:Appearance={paint:defaultPaint,interior:'laranja',wheel:'grafite'}

const PaintContext = createContext<StudioStyle>({
  ...defaultAppearance,
  setPaint:()=>{},setInterior:()=>{},setWheel:()=>{},
})

function useSavedChoice<T extends string>(key:string, keys:readonly T[], defaultValue:T) {
  const [chosen,setChosen]=useState<T>(()=>{
    try {
      const saved=localStorage.getItem(key)
      return keys.find(id=>id===saved)??defaultValue
    } catch {
      return defaultValue
    }
  })
  useEffect(()=>{
    try { localStorage.setItem(key,chosen) } catch { /* The choice remains active in this session. */ }
  },[key,chosen])
  return [chosen,setChosen] as const
}

const interiorIds=Object.keys(upholstery) as UpholsteryId[]
const wheelIds=Object.keys(rims) as RimId[]

export function PaintProvider({children}:{children:ReactNode}) {
  const [paint,setPaint]=useSavedChoice('m4-csl-pintura',paintIds,defaultAppearance.paint)
  const [interior,setInterior]=useSavedChoice('m4-csl-interior',interiorIds,defaultAppearance.interior)
  const [wheel,setWheel]=useSavedChoice('m4-csl-rodas',wheelIds,defaultAppearance.wheel)
  return <PaintContext.Provider value={{paint,setPaint,interior,setInterior,wheel,setWheel}}>{children}</PaintContext.Provider>
}

export function usePaint() {return useContext(PaintContext)}
