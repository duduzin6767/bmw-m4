import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {FinishOptions} from '../components/FinishOptions'
import {usePaint} from '../components/PaintProvider'
import {paintIds,paints} from '../data/paints'
import {cameraAngles,modelCredits,type CameraAngle} from '../models/studioModel'

const Viewer=lazy(()=>import('../components/EngineViewer'))

export function PaintStudio(){
  const {paint,setPaint}=usePaint()
  const [angle,setAngle]=useState<CameraAngle>('front')
  const [loaded,setLoaded]=useState(false)
  const panel=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const target=panel.current
    if(!target)return
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){setLoaded(true);observer.disconnect()}
    },{rootMargin:'160px'})
    observer.observe(target)
    return ()=>observer.disconnect()
  },[])

  const loading=<p className="engine-error" role="status">Carregando o configurador 3D…</p>
  return <section className="section paint-studio" id="cores" aria-labelledby="paint-title">
    <span id="pintura" className="paint-anchor" aria-hidden="true"/>
    <div className="container paint-studio-layout">
      <div className="paint-controls">
        <p className="paint-model">BMW M4 CSL</p>
        <h2 id="paint-title">Personalize em 3D</h2>
        {([true,false] as const).map(factory=><fieldset className="paint-options" key={String(factory)}>
          <legend>{factory?'Pinturas de fábrica':'Pinturas personalizadas'}</legend>
          {paintIds.filter(id=>paints[id].factory===factory).map(id=><label key={id} className="paint-option" title={paints[id].name}>
            <input type="radio" name="csl-paint" value={id} checked={paint===id} aria-label={paints[id].name}
              onClick={()=>setAngle('front')} onChange={()=>{setPaint(id);setAngle('front')}} />
            <span className="paint-swatch" style={{backgroundColor:paints[id].swatch}} aria-hidden="true"/>
          </label>)}
        </fieldset>)}
        <p className="selected-paint" aria-live="polite">{paints[paint].name}</p>
        <FinishOptions group="rodas" onPreview={()=>setAngle('wheel')}/>
        <FinishOptions group="interior" onPreview={()=>setAngle('interior')}/>
      </div>
      <div className="paint-workbench">
        <div ref={panel} className="paint-preview engine-display">
          <Suspense fallback={loading}>{loaded&&<Viewer angle={angle}/>}</Suspense>
        </div>
        <div className="paint-angles" role="group" aria-label="Vistas do configurador">
          {cameraAngles.map(({id,label})=><button key={id} type="button" aria-pressed={angle===id}
            onClick={()=>setAngle(id)}>{label}</button>)}
        </div>
        <p className="engine-credit studio-credit">Modelo por <a href={modelCredits.source}>Black Snow</a> · <a href={modelCredits.license}>CC BY 4.0</a></p>
      </div>
    </div>
  </section>
}
