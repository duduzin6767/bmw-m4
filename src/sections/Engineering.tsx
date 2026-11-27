import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {useReducedMotion} from '../hooks/useReducedMotion'
import {ScrollTrigger} from '../animations/scroll'
import {describePose} from '../models/assemblyMotion'
import {modelCredits} from '../models/studioModel'

const Viewer=lazy(()=>import('../components/EngineViewer'))

export function Engineering() {
  const root=useRef<HTMLElement>(null)
  const pinned=useRef<HTMLDivElement>(null)
  const manualAt=useRef<number|null>(null)
  const scrollPosition=useRef(0)
  const [near,setNear]=useState(false)
  const [progress,setProgress]=useState(0)
  const reduced=useReducedMotion()
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){setNear(true);observer.disconnect()}
    },{rootMargin:'550px'})
    if(root.current) observer.observe(root.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(reduced||!root.current) return
    const trigger=ScrollTrigger.create({
      trigger:root.current,
      start:()=> 'top '+(pinned.current ? getComputedStyle(pinned.current).top : '0px'),
      end:'bottom bottom',
      onUpdate:({progress:value})=>{
        scrollPosition.current=value
        if(manualAt.current!==null&&Math.abs(value-manualAt.current)<.025) return
        manualAt.current=null
        setProgress(value)
      },
    })
    scrollPosition.current=trigger.progress
    setProgress(trigger.progress)
    return ()=>trigger.kill()
  },[reduced])
  function seek(value:number){
    manualAt.current=scrollPosition.current
    setProgress(value)
  }
  return <section id="engenharia" ref={root} className={reduced?'engine-section':'engine-section follows-scroll'} aria-labelledby="engine-title">
    <div className="engine-pin" ref={pinned}>
      <div className="container">
        <div className="engine-heading">
          <h2 id="engine-title">Explore o M4 CSL</h2>
          <p>{reduced?'Use o controle para separar as peças e explorar o M4 em 360°.':'Role para separar as peças e arraste o carro para girar em 360°.'}</p>
        </div>
        <div className="engine-display">
          <Suspense fallback={<p className="engine-error" role="status">Carregando o modelo 3D…</p>}>
            {near&&<Viewer progress={progress} reduced={reduced}/>}
          </Suspense>
        </div>
        <div className="engine-timeline">
          <label><span className="sr-only">Posição das peças na desmontagem</span>
            <input type="range" min="0" max="100" value={Math.round(progress*100)} aria-valuetext={describePose(progress)}
              onChange={(event)=>seek(Number(event.target.value)/100)} />
          </label>
          <button type="button" onClick={()=>seek(progress>=.53?0:1)}>{progress>=.53?'Remontar':'Desmontar'}</button>
        </div>
        <p className="engine-credit">BMW M4 CSL 2023 de <a href={modelCredits.source}>Black Snow</a> · <a href={modelCredits.license}>CC BY 4.0</a>.</p>
      </div>
    </div>
  </section>
}
