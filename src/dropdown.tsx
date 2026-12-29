import {useId,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {CaretDownIcon} from '@phosphor-icons/react/dist/icons/CaretDown'
import {CheckIcon} from '@phosphor-icons/react/dist/icons/Check'

type DropdownProps={
  variant:'preview'|'gallery'|'access'
  label:string
  options:string[]
  value:string
  onChange:(name:string)=>void
  demoMenu?:boolean
}

export function Dropdown({variant,label,options,value,onChange,demoMenu=false}:DropdownProps){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const menu=useRef<HTMLDivElement>(null)
  const id=useId()
  const preview=variant==='preview'
  const expanded=open||demoMenu
  function close(){
    setOpen(false)
    trigger.current?.focus({preventScroll:true})
  }

  useLayoutEffect(()=>{
    if(!open)return
    const button=trigger.current!
    const list=menu.current!
    function outside(e:Event){
      const target=e.target as Node
      if(!button.contains(target)&&!list.contains(target))setOpen(false)
    }
    // Portals escape the example's clipped bounds and stay out of skeleton measurements.
    function place(){
      const rect=button.getBoundingClientRect()
      const above=rect.top-16,below=innerHeight-rect.bottom-16
      if(rect.bottom<=0||rect.top>=innerHeight){setOpen(false);return}
      const up=below<list.scrollHeight+2&&above>below
      list.style.maxHeight=Math.max(0,up?above:below)+'px'
      list.style.left=Math.max(8,Math.min(rect.right,innerWidth-8)-list.offsetWidth)+'px'
      list.style.top=(up?rect.top-8-list.offsetHeight:rect.bottom+8)+'px'
    }
    if(!preview){
      place()
      window.addEventListener('resize',place)
      window.addEventListener('scroll',place)
    }
    list.querySelector<HTMLElement>('[aria-checked=true]')?.focus({preventScroll:true})
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    return ()=>{
      window.removeEventListener('resize',place)
      window.removeEventListener('scroll',place)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
    }
  },[open,preview])

  const popup=expanded&&<div id={id} className="dropdown-menu" ref={menu} role="menu" aria-label={label}>
    {options.map(name=><button type="button" key={name} role="menuitemradio" tabIndex={-1}
      aria-checked={name===value} onClick={()=>{onChange(name);close()}}>
      {name}{name===value&&<CheckIcon size={14} weight="bold" aria-hidden="true"/>}
    </button>)}
  </div>
  return <div className={preview?'preview-motion':variant==='access'?'role-select':'motion'}
    onKeyDown={e=>{
      if(e.key==='Tab'&&open){close();return}
      if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close();return}
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
      e.preventDefault()
      if(!open){setOpen(true);return}
      const items=Array.from(menu.current!.querySelectorAll('button'))
      const i=items.indexOf(e.target as HTMLButtonElement)
      const next=e.key==='Home'?0:e.key==='End'?items.length-1:
        (i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
      items[next].focus()
    }}>
    <button ref={trigger} type="button" className={variant==='gallery'?'dropdown-trigger lab-control':'dropdown-trigger'}
      aria-haspopup="menu" aria-expanded={expanded} aria-controls={expanded?id:undefined}
      aria-label={label+': '+value} onClick={()=>setOpen(!open)}>
      {value}<CaretDownIcon size={variant==='access'?12:13} aria-hidden="true"/>
    </button>
    {popup&&(preview?popup:createPortal(popup,document.getElementById('playground')!))}
  </div>
}
