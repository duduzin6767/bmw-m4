import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {useReducedMotion} from '../hooks/useReducedMotion'
import {ScrollTrigger} from '../animations/scroll'
import {describePose} from '../models/assemblyMotion'
import {modelCredits} from '../models/studioModel'

const Viewer=lazy(()=>import('../components/EngineViewer'))
const stages=[
  {value:0,label:'Montado'},
  {value:.18,label:'Capô'},
  {value:.56,label:'Motor'},
  {value:.73,label:'Rodas e cabine'},
  {value:1,label:'Desmontado'},
] as const

export function Engineering() {
  const root=useRef<HTMLElement>(null)
  const pinned=useRef<HTMLDivElement>(null)
  const triggerRef=useRef<ScrollTrigger|null>(null)
  const reduced=useReducedMotion()
  const [scrollPreference,setScrollPreference]=useState<boolean>()
  const follow=scrollPreference??!reduced
  const [near,setNear]=useState(false)
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      setNear(entry.isIntersecting)
    },{rootMargin:'140px'})
    if(root.current) observer.observe(root.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(!follow||!root.current) return
    const update=({progress:value}:ScrollTrigger)=>setProgress(value)
    const trigger=ScrollTrigger.create({
      trigger:root.current,
      start:()=> 'top '+(pinned.current ? getComputedStyle(pinned.current).top : '0px'),
      end:'bottom bottom',
      onUpdate:update,
      onRefresh:update,
    })
    triggerRef.current=trigger
    update(trigger)
    return ()=>{
      trigger.kill()
      triggerRef.current=null
    }
  },[follow])
  function seek(value:number){
    setProgress(value)
    const trigger=triggerRef.current
    if(!follow||!trigger) return
    window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*value,behavior:'instant'})
    ScrollTrigger.update()
  }
  const activeStage=progress>=.995?1:progress>=.66?.73:progress>=.21?.56:progress>.025?.18:0
  return <section id="engenharia" ref={root} className={!reduced||scrollPreference!==undefined?'engine-section follows-scroll':'engine-section'} aria-labelledby="engine-title">
    <div className="engine-pin" ref={pinned}>
      <div className="container">
        <div className="engine-heading">
          <div>
            <p className="paint-model">BMW M4 Competition</p>
            <h2 id="engine-title">Desmontagem 3D</h2>
          </div>
          <div className="engine-guide">
            <p>{follow?'Role ou escolha uma etapa para desmontar.':'Escolha uma etapa ou use o controle deslizante.'}</p>
            <button className="scroll-mode" type="button" role="switch" aria-checked={follow}
              onClick={()=>setScrollPreference(!follow)}>Seguir a rolagem<span aria-hidden="true"/></button>
          </div>
        </div>
        <div className="engine-display">
          <Suspense fallback={<p className="engine-error" role="status">Carregando o modelo 3D…</p>}>
            {near&&<Viewer progress={progress} reduced={reduced}/>}
          </Suspense>
        </div>
        <div className="engine-stages" role="group" aria-label="Etapas da desmontagem">
          {stages.map(({value,label})=><button key={value} type="button" aria-pressed={value===activeStage}
            onClick={()=>seek(value)}>{label}</button>)}
        </div>
        <div className="engine-timeline">
          <label><span className="sr-only">Posição das peças na desmontagem</span>
            <input type="range" min="0" max="100" value={Math.round(progress*100)} aria-valuetext={describePose(progress)}
              onChange={(event)=>seek(Number(event.target.value)/100)} />
          </label>
          <button type="button" onClick={()=>seek(progress>=.995?0:1)}>{progress>=.995?'Remontar':'Desmontar'}</button>
        </div>
        <p className="engine-phase">{describePose(progress)}</p>
        <p className="engine-credit">Modelo por <a href={modelCredits.source}>{modelCredits.author}</a> · <a href={modelCredits.license}>CC BY 4.0</a>.</p>
      </div>
    </div>
  </section>
}
