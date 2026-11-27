import {publicAsset} from '../publicAsset'
import type { ReactNode } from 'react'

export function Eyebrow({children}: {children: ReactNode}) {
  return <p className="eyebrow"><span className="accent-line" aria-hidden="true" />{children}</p>
}

export function MMark() {
  return <img src={publicAsset("images/bmw-m.png")} className="m-mark" width="46" height="17" alt="" />
}

export function Action({href, children, primary = false, external = false}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
  external?: boolean;
}) {
  return <a className={primary ? 'action action-primary' : 'action'} href={href}
    target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{children}</a>
}
