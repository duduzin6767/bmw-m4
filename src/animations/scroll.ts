import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export {gsap, ScrollTrigger}

export function installPageMotion() {
  const context = gsap.matchMedia()
  context.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
      gsap.from(element, {
        y: 16, opacity: .55, duration: .58, ease: 'power2.out',
        scrollTrigger: {trigger: element, start: 'top 93%', once: true},
      })
    })
    gsap.utils.toArray<HTMLElement>('.photo-cover-title').forEach(title=>{
      gsap.from(title,{
        y:12,opacity:0,duration:.48,ease:'power2.out',
        scrollTrigger:{trigger:title.closest('.photo-cover')!,start:'top 88%',once:true},
      })
    })
  })
  return () => context.revert()
}
