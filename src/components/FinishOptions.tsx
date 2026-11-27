import {useId} from 'react'
import {usePaint} from './PaintProvider'
import {rims,upholstery,type FinishGroup,type RimId,type UpholsteryId} from '../data/finishes'

export function FinishOptions({group,onPreview}:{group:FinishGroup;onPreview:()=>void}) {
  const {interior,setInterior,wheel,setWheel}=usePaint()
  const id=useId()
  const isInterior=group==='interior'
  const options=isInterior?upholstery:rims
  const current=isInterior?interior:wheel
  return <fieldset className="finish-options">
    <legend>{isInterior?'Cor dos bancos e painéis das portas':'Acabamento das rodas'}</legend>
    <div className="finish-choices">
      {Object.entries(options).map(([value,finish])=><label key={value} className="finish-option">
        <input name={id} value={value} type="radio" checked={value===current}
          onClick={value===current?onPreview:undefined} onChange={()=>{
          if(isInterior) setInterior(value as UpholsteryId)
          else setWheel(value as RimId)
          onPreview()
        }} />
        <span className="finish-swatch" style={{backgroundColor:finish.swatch}} aria-hidden="true"/>
        <span>{finish.name}</span>
      </label>)}
    </div>
  </fieldset>
}
