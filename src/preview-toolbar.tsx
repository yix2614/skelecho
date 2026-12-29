import {Dropdown} from './dropdown'
import {motions} from './preview-options'

type ToolbarProps={
  loading:boolean
  setLoading:(value:boolean)=>void
  motion:string
  motionTo:(name:string)=>void
  embedded?:boolean
  demoMenu?:boolean
}

export function PreviewToolbar({loading,setLoading,motion,motionTo,embedded,demoMenu}:ToolbarProps){
  return <div className={'content-switch preview-toolbar'+(embedded?'':' preview-switch')}
    role="group" aria-label={embedded?'Try the preview':'Preview'}>
    <button aria-pressed={!loading} onClick={()=>setLoading(false)}>Original</button>
    <button aria-pressed={loading} onClick={()=>setLoading(true)}>SkelEcho</button>
    <Dropdown variant="preview" label="Animation" options={motions} value={motion} onChange={motionTo} demoMenu={demoMenu}/>
  </div>
}
