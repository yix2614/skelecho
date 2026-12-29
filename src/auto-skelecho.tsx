import plan from './skelecho-plan.json'
import {flushSync} from 'react-dom'
import {useLayoutEffect,useMemo,useState,type RefObject} from 'react'
import {capture,simplify,type Capture} from './scan'
import {SkelEchoShapes} from './skelecho'

export default function AutoSkelEcho({source,lastLine,measured}:{
  source:RefObject<HTMLElement|null>,lastLine:number,measured?:boolean
}){
  const [tree,setTree]=useState<Capture>()
  const layout=useMemo(()=>tree&&simplify(tree),[tree])
  useLayoutEffect(()=>{
    const node=source.current
    if(!node)return
    let pending=0,width=0,height=0
    const read=()=>{
      if(!node.isConnected)return
      const bounds=node.getBoundingClientRect()
      width=bounds.width
      height=bounds.height
      setTree(capture(node,plan,measured))
    }
    const schedule=()=>{
      if(!pending)pending=requestAnimationFrame(()=>{pending=0;flushSync(read)})
    }
    const observer=new ResizeObserver(()=>{
      const box=node.getBoundingClientRect()
      if(width===box.width&&height===box.height)return
      cancelAnimationFrame(pending)
      pending=0
      flushSync(read)
    })
    observer.observe(node)
    // A label can change without changing its parent's dimensions.
    const edits=new MutationObserver(schedule)
    edits.observe(node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden','style','open','aria-expanded']})
    edits.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    document.fonts.addEventListener('loadingdone',schedule)
    node.addEventListener('load',schedule,true)
    node.addEventListener('change',schedule,true)
    read()
    return ()=>{
      cancelAnimationFrame(pending)
      observer.disconnect()
      edits.disconnect()
      document.fonts.removeEventListener('loadingdone',schedule)
      node.removeEventListener('load',schedule,true)
      node.removeEventListener('change',schedule,true)
    }
  },[source,measured])
  return <SkelEchoShapes layout={layout} lastLine={lastLine}/>
}
