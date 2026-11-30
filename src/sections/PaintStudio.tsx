import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {FinishOptions} from '../components/FinishOptions'
import {defaultAppearance,usePaint} from '../components/PaintProvider'
import {useReducedMotion} from '../hooks/useReducedMotion'
import {rims,upholstery} from '../data/finishes'
import {paintIds,paints} from '../data/paints'
import {cameraAngles,modelCredits,type CameraAngle} from '../models/studioModel'

const Viewer=lazy(()=>import('../components/EngineViewer'))
const categories=[
  {id:'pintura',label:'Pintura',angle:'front'},
  {id:'rodas',label:'Rodas',angle:'wheel'},
  {id:'interior',label:'Interior',angle:'interior'},
] as const

export function PaintStudio(){
  const {paint,interior,wheel,setPaint,setInterior,setWheel}=usePaint()
  const reduced=useReducedMotion()
  const [notice,setNotice]=useState('')
  const [angle,setAngle]=useState<CameraAngle>('front')
  const [category,setCategory]=useState<typeof categories[number]['id']>('pintura')
  const [loaded,setLoaded]=useState(false)
  const panel=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const target=panel.current
    if(!target)return
    const observer=new IntersectionObserver(([entry])=>{
      setLoaded(entry.isIntersecting)
    },{rootMargin:'140px'})
    observer.observe(target)
    return ()=>observer.disconnect()
  },[])

  const isDefault=paint===defaultAppearance.paint&&interior===defaultAppearance.interior&&wheel===defaultAppearance.wheel
  function restore(){
    setPaint(defaultAppearance.paint)
    setInterior(defaultAppearance.interior)
    setWheel(defaultAppearance.wheel)
    setCategory('pintura')
    setAngle('front')
    setNotice('Configuração padrão restaurada.')
  }

  const loading=<p className="engine-error" role="status">Carregando o configurador 3D…</p>
  return <section className="section paint-studio" id="cores" aria-labelledby="paint-title">
    <span id="pintura" className="paint-anchor" aria-hidden="true"/>
    <div className="container paint-studio-layout">
      <div className="paint-studio-heading">
        <p className="paint-model">BMW M4 Competition</p>
        <h2 id="paint-title">Personalize seu M4</h2>
      </div>
      <div className="paint-workbench">
        <div ref={panel} className="paint-preview engine-display">
          <Suspense fallback={loading}>{loaded&&<Viewer angle={angle} reduced={reduced} animatePreview/>}</Suspense>
        </div>
        <div className="paint-angles" role="group" aria-label="Vistas do configurador">
          {cameraAngles.map(({id,label})=><button key={id} type="button" aria-pressed={angle===id}
            onClick={()=>setAngle(id)}>{label}</button>)}
        </div>
      </div>
      <div className="paint-controls">
        <div className="paint-categories" role="group" aria-label="Opções de personalização">
          {categories.map(({id,label,angle:preview})=><button key={id} type="button" aria-pressed={category===id}
            onClick={()=>{setCategory(id);setAngle(preview)}}>{label}</button>)}
        </div>
        {category==='pintura' ? <>
          {([true,false] as const).map(factory=><fieldset className="paint-options" key={String(factory)}>
            <legend>{factory?'Pinturas de fábrica':'Pinturas personalizadas'}</legend>
            {paintIds.filter(id=>paints[id].factory===factory).map(id=><label key={id} className="paint-option" title={paints[id].name}>
              <input type="radio" name="m4-paint" value={id} checked={paint===id} aria-label={paints[id].name}
                onClick={()=>setAngle('front')} onChange={()=>{setNotice('');setPaint(id);setAngle('front')}} />
              <span className="paint-swatch" style={{backgroundColor:paints[id].swatch}} aria-hidden="true"/>
            </label>)}
          </fieldset>)}
        </> : <FinishOptions group={category} onPreview={()=>{setNotice('');setAngle(category==='rodas'?'wheel':'interior')}}/>}
        <div className="configuration-summary">
          <h3>Sua configuração</h3>
          <dl>
            <div><dt>Pintura</dt><dd>{paints[paint].name}</dd></div>
            <div><dt>Rodas</dt><dd>{rims[wheel].name}</dd></div>
            <div><dt>Interior</dt><dd>{upholstery[interior].name}</dd></div>
          </dl>
          <button type="button" aria-disabled={isDefault} onClick={()=>{if(!isDefault) restore()}}>Restaurar padrão</button>
          <p className="sr-only" role="status">{notice}</p>
        </div>
      </div>
      <p className="engine-credit studio-credit">Modelo por <a href={modelCredits.source}>{modelCredits.author}</a> · <a href={modelCredits.license}>CC BY 4.0</a></p>
    </div>
  </section>
}
