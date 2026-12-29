import type {CSSProperties} from 'react'

export function DemoPointer({style}:{style:CSSProperties}){
  return <svg className="demo-pointer" aria-hidden="true" width="21" height="24" viewBox="0 0 21 24" style={style}>
    <path d="M2 2 19 13 11 14 7 22Z" fill="#222" stroke="white" strokeWidth="1.6" strokeLinejoin="round"/>
  </svg>
}
