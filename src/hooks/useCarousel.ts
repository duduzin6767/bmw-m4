import {useCallback,useEffect,useRef,useState} from 'react'
import {useReducedMotion} from './useReducedMotion'

export function useCarousel(count:number,active=true) {
  const viewport=useRef<HTMLDivElement>(null)
  const [frame,setFrame]=useState<{index:number;previous?:number;delay:number}>({index:0,delay:2750})
  const [visible,setVisible]=useState(false)
  const [hovered,setHovered]=useState(false)
  const [keyboardFocus,setKeyboardFocus]=useState(false)
  const reduced=useReducedMotion()
  const [pageVisible,setPageVisible]=useState(()=>!document.hidden)

  useEffect(()=>{
    const node=viewport.current
    if(!node) return
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(node)
    const enter=(event:PointerEvent)=>{if(event.pointerType==='mouse') setHovered(true)}
    const leave=()=>setHovered(false)
    const focus=(event:FocusEvent)=>setKeyboardFocus(event.target instanceof Element&&event.target.matches(':focus-visible'))
    const blur=(event:FocusEvent)=>{if(!(event.relatedTarget instanceof Node&&node.contains(event.relatedTarget))) setKeyboardFocus(false)}
    const navigation=node.querySelector<HTMLElement>('.carousel-navigation')
    navigation?.addEventListener('pointerenter',enter)
    navigation?.addEventListener('pointerleave',leave)
    node.addEventListener('focusin',focus)
    node.addEventListener('focusout',blur)
    return ()=>{
      observer.disconnect()
      navigation?.removeEventListener('pointerenter',enter)
      navigation?.removeEventListener('pointerleave',leave)
      node.removeEventListener('focusin',focus)
      node.removeEventListener('focusout',blur)
    }
  },[])

  useEffect(()=>{
    const update=()=>setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange',update)
    return ()=>document.removeEventListener('visibilitychange',update)
  },[])

  useEffect(()=>{
    if(!active||!visible||!pageVisible||hovered||keyboardFocus||reduced||count<2) return
    const timer=window.setTimeout(()=>setFrame(({index})=>({index:(index+1)%count,previous:index,delay:2750})),frame.delay)
    return ()=>window.clearTimeout(timer)
  },[active,count,frame,hovered,keyboardFocus,pageVisible,reduced,visible])

  const select=useCallback((next:number)=>{
    setFrame(frame=>({index:next,previous:next===frame.index?frame.previous:frame.index,delay:4500}))
  },[])
  function step(amount:number) {
    setFrame(({index})=>({index:(index+amount+count)%count,previous:index,delay:4500}))
  }

  return {
    index:frame.index, previous:frame.previous, viewport, select, step,
  }
}
