import {useEffect,useRef,useState} from 'react'
import {useInView,useReducedMotion} from 'motion/react'

export function useDemo(duration:number,startReduced=0){
  const root=useRef<HTMLElement>(null)
  const ready=useInView(root,{amount:.6,once:true})
  const inView=useInView(root)
  const reduced=useReducedMotion()
  const [manual,setPlaying]=useState<boolean|null>(null)
  const playing=manual??(ready&&!reduced)
  const [time,setTime]=useState(reduced?startReduced:0)
  const position=useRef(time)
  const finished=time===duration

  function seek(seconds:number){
    position.current=seconds
    setTime(seconds)
  }
  useEffect(()=>{
    if(!inView||!playing)return
    let last=performance.now()
    let frame:number
    function tick(now:number){
      // Don't skip the explanation when returning from a background tab.
      const next=position.current+Math.min(100,Math.max(0,now-last))/1000
      last=now
      if(next>=duration&&reduced){
        seek(duration)
        setPlaying(false)
        return
      }
      seek(next%duration)
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[inView,playing,duration,reduced])
  function toggle(){
    if(finished)seek(0)
    setPlaying(!playing)
  }

  return {root,time,playing,finished,setPlaying,seek,toggle}
}
