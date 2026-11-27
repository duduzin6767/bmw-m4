import {useCallback,useEffect,useRef,useState} from 'react'

export function useCarousel(count:number,active=true) {
  const viewport=useRef<HTMLDivElement>(null)
  const [frame,setFrame]=useState<{index:number;previous?:number;delay:number}>({index:0,delay:2750})
  const [visible,setVisible]=useState(false)
  const [pageVisible,setPageVisible]=useState(()=>!document.hidden)

  useEffect(()=>{
    const node=viewport.current
    if(!node) return
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(node)
    return ()=>observer.disconnect()
  },[])

  useEffect(()=>{
    const update=()=>setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange',update)
    return ()=>document.removeEventListener('visibilitychange',update)
  },[])

  useEffect(()=>{
    if(!active||!visible||!pageVisible||count<2) return
    const timer=window.setTimeout(()=>setFrame(({index})=>({index:(index+1)%count,previous:index,delay:2750})),frame.delay)
    return ()=>window.clearTimeout(timer)
  },[active,count,frame,pageVisible,visible])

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
