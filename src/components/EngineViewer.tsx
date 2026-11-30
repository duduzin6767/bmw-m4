import {useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type PointerEvent} from 'react'
import {createEngineView} from '../models/engineRenderer'
import {inspectionParts,type CameraAngle,type InspectionPart} from '../models/studioModel'
import {usePaint} from './PaintProvider'
import {paints} from '../data/paints'

const zero=()=>{}

export default function EngineViewer({angle='front',progress=0,reduced=false,animatePreview=false,inspection}:{
  angle?:CameraAngle;progress?:number;reduced?:boolean;animatePreview?:boolean;inspection?:InspectionPart
}) {
  const {paint,interior,wheel}=usePaint()
  const updateOrbit=useRef<(yaw:number,pitch:number)=>void>(zero)
  const orbits=useRef({
    front:{yaw:0,pitch:0},interior:{yaw:0,pitch:0},chassis:{yaw:0,pitch:0},
    engine:{yaw:0,pitch:0},brakes:{yaw:0,pitch:0},
  })
  const pointer=useRef<{id:number;x:number;y:number}|null>(null)
  const host=useRef<HTMLDivElement>(null)
  const previewFrame=useRef<HTMLCanvasElement>(null)
  const previewAnimation=useRef<Animation|null>(null)
  const requestDraw=useRef<()=>void>(zero)
  const [state,setState]=useState<'loading'|'ready'|'error'>('loading')
  const [dragging,setDragging]=useState(false)
  const [attempt,setAttempt]=useState(0)
  const retry=useRef<HTMLButtonElement>(null)
  const current=useEffectEvent(()=>({appearance:{paint,interior,wheel},angle,progress,reduced,inspection}))

  useEffect(()=>{
    const element=host.current
    if(!element) return
    const abort=new AbortController()
    let view: Awaited<ReturnType<typeof createEngineView>> | undefined
    let observer: ResizeObserver | undefined
    let timer=0
    let last=0
    let displayed=current().progress
    let drawnAngle=current().angle
    let drawnInspection=current().inspection
    let drawnAppearance=current().appearance
    const draw=(time:number)=>{
      timer=0
      if(!view) return
      if(view.mode==='canvas'&&last&&time-last<34){
        timer=requestAnimationFrame(draw)
        return
      }
      last=time
      const desired=current()
      const next=desired.appearance
      const appearanceChanged=next.paint!==drawnAppearance.paint||next.interior!==drawnAppearance.interior||next.wheel!==drawnAppearance.wheel
      const angleChanged=desired.angle!==drawnAngle||desired.inspection!==drawnInspection
      if(desired.reduced) previewAnimation.current?.cancel()
      const overlay=previewFrame.current
      const needsFade=overlay&&!desired.reduced&&previewAnimation.current?.playState!=='running'&&(angleChanged||appearanceChanged)
      const copied=needsFade&&view.copyFrame(overlay)
      if(angleChanged){
        const nextOrbit=orbits.current[desired.inspection??(desired.angle==='interior'?'interior':'front')]
        view.setOrbit(nextOrbit.yaw,nextOrbit.pitch)
      }
      if(appearanceChanged) view.setAppearance(next)
      drawnAngle=desired.angle
      drawnInspection=desired.inspection
      drawnAppearance=next
      const change=desired.progress-displayed
      displayed=desired.reduced||Math.abs(change)<.005 ? desired.progress : displayed+change*.32
      view.draw(desired.angle,displayed,desired.inspection)
      if(copied&&overlay){
        previewAnimation.current=overlay.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out'})
      }
      if(displayed!==desired.progress) timer=requestAnimationFrame(draw)
    }
    const schedule=()=>{if(!timer) timer=requestAnimationFrame(draw)}
    createEngineView(element,abort.signal,current().appearance).then((loaded)=>{
      if(abort.signal.aborted){loaded.dispose();return}
      view=loaded
      const desired=current()
      drawnAngle=desired.angle
      drawnInspection=desired.inspection
      drawnAppearance=desired.appearance
      view.setAppearance(drawnAppearance)
      const initialOrbit=orbits.current[drawnInspection??(drawnAngle==='interior'?'interior':'front')]
      view.setOrbit(initialOrbit.yaw,initialOrbit.pitch)
      updateOrbit.current=(yaw,pitch)=>{
        previewAnimation.current?.cancel()
        view?.setOrbit(yaw,pitch)
        schedule()
      }
      displayed=desired.progress
      view.draw(desired.angle,displayed,desired.inspection)
      if(document.activeElement===retry.current) element.focus()
      setState('ready')
      requestDraw.current=schedule
      observer=new ResizeObserver(schedule)
      observer.observe(element)
    }).catch(()=>{
      if(!abort.signal.aborted) setState('error')
    })
    return ()=>{
      abort.abort()
      observer?.disconnect()
      cancelAnimationFrame(timer)
      requestDraw.current=zero
      previewAnimation.current?.cancel()
      previewAnimation.current=null
      updateOrbit.current=zero
      view?.dispose()
    }
  },[attempt])
  useEffect(()=>requestDraw.current(),[angle,progress,reduced,paint,interior,wheel,inspection])

  const cabin=angle==='interior'
  const orbit=orbits.current[inspection??(cabin?'interior':'front')]

  const canOrbit=angle!=='wheel'&&state==='ready'
  const turn=(yaw:number,pitch=0)=>{
    orbit.yaw=(orbit.yaw+yaw)%(Math.PI*2)
    orbit.pitch=Math.max(cabin?-1.12:-.28,Math.min(cabin?1.22:.57,orbit.pitch+pitch))
    updateOrbit.current(orbit.yaw,orbit.pitch)
  }
  const start=(event:PointerEvent<HTMLDivElement>)=>{
    if(!canOrbit||pointer.current||(event.pointerType==='mouse'&&event.button!==0)) return
    previewAnimation.current?.cancel()
    pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY}
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }
  const move=(event:PointerEvent<HTMLDivElement>)=>{
    const active=pointer.current
    if(!active||active.id!==event.pointerId) return
    turn((active.x-event.clientX)*.008,(event.clientY-active.y)*.006)
    active.x=event.clientX
    active.y=event.clientY
  }
  const stop=(event:PointerEvent<HTMLDivElement>)=>{
    if(pointer.current?.id!==event.pointerId) return
    pointer.current=null
    setDragging(false)
  }
  const reset=()=>{
    orbit.yaw=0
    orbit.pitch=0
    updateOrbit.current(0,0)
  }

  function handleCabinKeys(event:KeyboardEvent){
    const step=Math.PI/12
    switch(event.key){
      case 'ArrowLeft': turn(-step); break
      case 'ArrowRight': turn(step); break
      case 'ArrowUp': turn(0,step); break
      case 'ArrowDown': turn(0,-step); break
      case 'Home': reset(); break
      default: return
    }
    event.preventDefault()
  }

  return <>
    <div ref={host} className={'engine-canvas'+(canOrbit?' engine-orbit':'')+(dragging?' is-dragging':'')}
      role="img" tabIndex={cabin&&canOrbit?0:-1} onKeyDown={cabin&&canOrbit?handleCabinKeys:undefined} aria-label={inspection?inspectionParts[inspection].title:angle==='interior'?'Interior 360 graus do BMW M4 Competition. Use as setas para olhar ao redor e Home para centralizar.':angle==='wheel'?'Roda configurável do BMW M4 Competition':`BMW M4 Competition em ${paints[paint].name}`} data-state={state}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}/>
    {animatePreview&&<canvas ref={previewFrame} className="preview-crossfade" aria-hidden="true"/>}
    {canOrbit&&<div className="orbit-actions" role="group" aria-label="Controles de visão 360 graus" onKeyDown={cabin?handleCabinKeys:undefined}>
      <button type="button" onClick={()=>turn(-Math.PI/6)} aria-label="Girar para a esquerda">‹</button>
      <button type="button" onClick={()=>turn(Math.PI/6)} aria-label="Girar para a direita">›</button>
      <button type="button" onClick={reset}>Centralizar</button>
    </div>}
    {state!=='ready'&&<div className="engine-error engine-feedback">
      <p role="status">{state==='loading'?'Carregando o modelo 3D…':'Não foi possível carregar o modelo 3D.'}</p>
      {(attempt>0||state==='error')&&<div className="engine-recovery">
        <button ref={retry} type="button" aria-disabled={state==='loading'} onClick={()=>{
          if(state==='loading') return
          setState('loading')
          setAttempt(value=>value+1)
        }}>Tentar novamente</button>
        <a href="#galeria">Ver fotos</a>
      </div>}
    </div>}
  </>
}
