import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export {gsap, ScrollTrigger}

export function installPageMotion() {
  const context = gsap.matchMedia()
  context.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
      gsap.from(element, {
        y: 22, opacity: 0, duration: .65,
        scrollTrigger: {trigger: element, start: 'top 93%', once: true},
      })
    })
  })
  return () => context.revert()
}
