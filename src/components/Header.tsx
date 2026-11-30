import {useEffect, useRef, useState} from 'react'
import {MMark, Action} from './Shared'

const sectionLinks:Record<string,string>={desempenho:'design',tecnologia:'interior'}

const navigation = [
  ['Configurar em 3D','cores'], ['Desmontagem 3D','engenharia'], ['Exterior','design'], ['Interior','interior'], ['Galeria','galeria'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('inicio')
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections=Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'))
    let frame=0
    const update=()=>{
      frame=0
      const line=(header.current?.offsetHeight??0)+Math.min(110,window.innerHeight*.16)
      let current='inicio'
      for(const section of sections) {
        if(section.getBoundingClientRect().top>line) break
        current=sectionLinks[section.id]??section.id
      }
      if(window.scrollY>0&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3) current='contato'
      setActive(current)
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
    update()
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  const currentLabel=active==='contato'?'Contato':navigation.find(([,id])=>id===active)?.[0]
  const navigate=(id:string)=>{setActive(id);setOpen(false)}
  return <header ref={header} className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current?.focus()
    }
  }}>
    <div className="header-inner container">
      <a className="brand" href="#inicio" onClick={()=>navigate('inicio')} aria-label="BMW M4, início">
        <MMark /><span>BMW M4</span>
      </a>
      <nav id="page-nav" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Seções">
        {navigation.map(([label, id]) => <a href={'#'+id} key={id} onClick={()=>navigate(id)}
          aria-current={active === id ? 'location' : undefined}>{label}</a>)}
        <a className="mobile-contact" href="#contato" aria-current={active==='contato'?'location':undefined} onClick={()=>navigate('contato')}>Contato</a>
      </nav>
      <div className="nav-action"><Action href="#contato">Contato</Action></div>
      <button ref={toggle} className="menu-toggle" type="button" aria-expanded={open} aria-controls="page-nav"
        aria-label={open?'Fechar menu':currentLabel?'Abrir menu · '+currentLabel:'Abrir menu'} onClick={()=>setOpen(!open)}>
        <span className="menu-icon" aria-hidden="true"><i/><i/></span>{open?'Fechar':currentLabel??'Menu'}
      </button>
    </div>
  </header>
}
