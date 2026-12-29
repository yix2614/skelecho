import type {ReactNode} from 'react'
import {ArrowRightIcon} from '@phosphor-icons/react/dist/icons/ArrowRight'

function Comparison({original,separate,merged,label}:{
  original:ReactNode,separate:ReactNode,merged:ReactNode,label:string
}){
  return <figure className="merge-row" aria-label={label}>
    <div role="group" aria-label="Original">{original}</div>
    <ArrowRightIcon size={16} aria-hidden="true"/>
    <div role="group" aria-label="Separate">{separate}</div>
    <ArrowRightIcon size={16} aria-hidden="true"/>
    <div role="group" aria-label="Merged">{merged}</div>
  </figure>
}

function Bar({width,shape=''}:{width:number,shape?:string}){
  return <i aria-hidden="true" className={'merge-bar '+shape} style={{width}}/>
}

export default function MergeDemo(){
  return <div className="merge-demo">
    <Comparison
      label="Merge the status dot and label into one bar."
      original={<span className="merge-inline"><i className="lane-dot"/>In progress</span>}
      separate={<span className="merge-inline"><Bar width={8} shape="round"/><Bar width={76}/></span>}
      merged={<Bar width={92}/>}/>
    <Comparison
      label="Merge the date and reading time below the author’s name."
      original={<><b>Yi Xiang</b><small>Jun 12 · 4 min read</small></>}
      separate={<><Bar width={84}/><span className="merge-inline metadata"><Bar width={32}/><Bar width={4} shape="round"/><Bar width={54}/></span></>}
      merged={<><Bar width={84}/><Bar width={100} shape="metadata"/></>}/>
    <Comparison
      label="Merge each radio button with its label. Keep fees in a separate column."
      original={['Standard','Express'].map((name,i)=><span key={name} className="merge-rate">
        <i className="merge-radio"/>{name}<span>{i?'$12':'Free'}</span>
      </span>)}
      separate={[0,1].map(i=><span key={i} className="merge-rate"><Bar width={14} shape="round"/><Bar width={52}/><Bar width={26}/></span>)}
      merged={[0,1].map(i=><span key={i} className="merge-rate"><Bar width={74}/><Bar width={26}/></span>)}/>
  </div>
}
