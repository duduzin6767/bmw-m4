import {useEffect, useRef, useState} from 'react'
import {MMark, Action} from './Shared'

const navigation = [
  ['Configurar em 3D','cores'], ['Desmontagem','engenharia'], ['Exterior','design'], ['Interior','interior'], ['Galeria','galeria'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id)
      }
    }, {rootMargin: '-20% 0px -60% 0px'})
    for (const section of document.querySelectorAll('main > section')) observer.observe(section)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <header ref={header} className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current?.focus()
    }
  }}>
    <div className="header-inner container">
      <a className="brand" href="#inicio" onClick={() => setOpen(false)} aria-label="BMW M4, início">
        <MMark /><span>BMW M4</span>
      </a>
      <nav id="page-nav" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Seções">
        {navigation.map(([label, id]) => <a href={'#'+id} key={id} onClick={() => setOpen(false)}
          aria-current={active === id ? 'location' : undefined}>{label}</a>)}
        <a className="mobile-contact" href="#contato" onClick={() => setOpen(false)}>Contato</a>
      </nav>
      <div className="nav-action"><Action href="#contato">Contato</Action></div>
      <button ref={toggle} className="menu-toggle" type="button" aria-expanded={open} aria-controls="page-nav" onClick={() => setOpen(!open)}>
        <span className="menu-icon" aria-hidden="true"><i/><i/></span>{open ? 'Fechar' : 'Menu'}
      </button>
    </div>
  </header>
}
