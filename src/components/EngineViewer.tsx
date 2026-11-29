import {useEffect, useEffectEvent, useRef, useState, type PointerEvent} from 'react'
import {createEngineView} from '../models/engineRenderer'
import type {CameraAngle} from '../models/studioModel'
import {usePaint} from './PaintProvider'
import {paints} from '../data/paints'
import type {Appearance} from '../data/finishes'

const zero=()=>{}

export default function EngineViewer({angle='front',progress=0,reduced=false}:{angle?:CameraAngle;progress?:number;reduced?:boolean}) {
  const {paint,interior,wheel}=usePaint()
  const updateAppearance=useRef<(appearance:Appearance)=>void>(zero)
  const updateOrbit=useRef<(yaw:number,pitch:number)=>void>(zero)
  const orbit=useRef({yaw:0,pitch:0})
  const pointer=useRef<{id:number;x:number;y:number}|null>(null)
  const host=useRef<HTMLDivElement>(null)
  const requestDraw=useRef<()=>void>(zero)
  const [state,setState]=useState<'loading'|'ready'|'error'>('loading')
  const [dragging,setDragging]=useState(false)
  const current=useEffectEvent(()=>({appearance:{paint,interior,wheel},angle,progress,reduced}))

  useEffect(()=>{
    const element=host.current
    if(!element) return
    const abort=new AbortController()
    let view: Awaited<ReturnType<typeof createEngineView>> | undefined
    let observer: ResizeObserver | undefined
    let timer=0
    let last=0
    let displayed=current().progress
    const draw=(time:number)=>{
      timer=0
      if(!view) return
      if(view.mode==='canvas'&&last&&time-last<34){
        timer=requestAnimationFrame(draw)
        return
      }
      last=time
      const desired=current()
      const change=desired.progress-displayed
      displayed=desired.reduced||Math.abs(change)<.005 ? desired.progress : displayed+change*.32
      view.draw(desired.angle,displayed)
      if(displayed!==desired.progress) timer=requestAnimationFrame(draw)
    }
    const schedule=()=>{if(!timer) timer=requestAnimationFrame(draw)}
    createEngineView(element,abort.signal,current().appearance).then((loaded)=>{
      if(abort.signal.aborted){loaded.dispose();return}
      view=loaded
      view.setAppearance(current().appearance)
      view.setOrbit(orbit.current.yaw,orbit.current.pitch)
      updateAppearance.current=(next)=>view?.setAppearance(next)
      updateOrbit.current=(yaw,pitch)=>{view?.setOrbit(yaw,pitch);schedule()}
      const desired=current()
      displayed=desired.progress
      view.draw(desired.angle,displayed)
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
      updateAppearance.current=zero
      updateOrbit.current=zero
      view?.dispose()
    }
  },[])
  useEffect(()=>requestDraw.current(),[angle,progress,reduced])
  useEffect(()=>updateAppearance.current({paint,interior,wheel}),[paint,interior,wheel])

  const canOrbit=angle==='front'&&state==='ready'
  const turn=(yaw:number,pitch=0)=>{
    orbit.current.yaw=(orbit.current.yaw+yaw)%(Math.PI*2)
    orbit.current.pitch=Math.max(-.28,Math.min(.57,orbit.current.pitch+pitch))
    updateOrbit.current(orbit.current.yaw,orbit.current.pitch)
  }
  const start=(event:PointerEvent<HTMLDivElement>)=>{
    if(!canOrbit||pointer.current||(event.pointerType==='mouse'&&event.button!==0)) return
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
    orbit.current={yaw:0,pitch:0}
    updateOrbit.current(0,0)
  }

  return <>
    <div ref={host} className={'engine-canvas'+(canOrbit?' engine-orbit':'')+(dragging?' is-dragging':'')}
      role="img" aria-label={angle==='interior'?'Interior configurável do BMW M4 Competition':angle==='wheel'?'Roda configurável do BMW M4 Competition':`BMW M4 Competition em ${paints[paint].name}`} data-state={state}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}/>
    {canOrbit&&<div className="orbit-actions" aria-label="Controles de visão 360 graus">
      <button type="button" onClick={()=>turn(-Math.PI/6)} aria-label="Girar para a esquerda">‹</button>
      <button type="button" onClick={()=>turn(Math.PI/6)} aria-label="Girar para a direita">›</button>
      <button type="button" onClick={reset}>Centralizar</button>
    </div>}
    {state==='loading'&&<p className="engine-error" role="status">Carregando o modelo 3D…</p>}
    {state==='error'&&<p className="engine-error" role="status">O visualizador 3D está indisponível neste navegador.</p>}
  </>
}
