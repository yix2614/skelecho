import {memo,useState,type ReactNode} from 'react'
import {PlayIcon} from '@phosphor-icons/react/dist/icons/Play'
import {PauseIcon} from '@phosphor-icons/react/dist/icons/Pause'
import {ArrowCounterClockwiseIcon} from '@phosphor-icons/react/dist/icons/ArrowCounterClockwise'
import {Example} from './examples'
import {ExampleSession} from './example-state'
import {TemplateSkelEcho} from './template'
import {defaultMotion,previewQuery} from './preview-options'
import {PreviewToolbar} from './preview-toolbar'
import {useDemo} from './use-demo'
import {DemoPointer} from './demo-pointer'
import './browser-demo.css'

const query='?'+previewQuery(true,defaultMotion)
const duration=10
const Profile=memo(function Profile(){
  return <div className="browser-profile sample" inert>
    <div><ExampleSession><Example kind="Profile" long={false}/></ExampleSession></div>
    <div className="browser-bones"><TemplateSkelEcho kind="Profile" lastLine={40}/></div>
  </div>
})

// The pointer follows the three segments and then the Wave menu item.
function Pointer({time}:{time:number}){
  function ease(start:number){
    const t=Math.min(1,Math.max(0,(time-start)/.55))
    return t*t*(3-2*t)
  }
  const x=49-33*ease(2.6)+30*ease(4.3)+36*ease(5.9)
  const y=48-30*ease(2.6)-85*ease(6.85)
  const click=[3.3,5,6.6,7.65].some(t=>Math.abs(time-t)<.1)
  return <DemoPointer style={{left:x+'%',top:y,transform:click?'scale(.8)':'',opacity:ease(2.4)-ease(7.7)}}/>
}

function BrowserDemo(){
  const {root,time,playing,finished,setPlaying,seek,toggle}=useDemo(duration,duration)
  const [manual,setManual]=useState<{loading:boolean,motion:string}|null>(null)
  const active=time>=1.95
  const loading=manual?.loading??(active&&(time<3.3||time>=5))
  const motion=manual?.motion??(time<7.65?defaultMotion:'Wave')
  const open=!manual&&time>=6.6&&time<7.65
  const suffix=active?'?'+previewQuery(loading,motion):query.slice(0,Math.max(0,Math.floor((time-.45)*10)))
  const replay=!!manual||finished
  function takeOver(target:EventTarget){
    setPlaying(false)
    // Keep a demonstrated menu item mounted until its click has been handled.
    if(target instanceof Element&&!target.closest('[role=menu]'))setManual({loading,motion})
  }
  const PlayControl=replay?ArrowCounterClockwiseIcon:playing?PauseIcon:PlayIcon
  const hint=replay?'Try the toolbar yourself.':!active?'Add ?skelecho to the local URL.':
    time<3.3?'The page opens in skeleton mode.':time<5?'Original shows the loaded profile.':
    time<6?'SkelEcho restores the skeleton.':time<7.65?'Choose Wave from the animation menu.':
    'Wave highlights each shape in turn.'

  return <figure ref={root} className="browser-demo" aria-label="Web preview demo"
    data-loading={loading} data-motion={motion} data-paused={!playing&&!replay}>
    <div className="browser-window">
      <div className="browser-bar">
        <span className="browser-dots" aria-hidden="true"><i/><i/><i/></span>
        <div className="browser-address" data-extended={suffix.includes('&')}>
          <span>localhost:3000</span>/profile<b>{suffix}</b>
          {!active&&<i/>}
        </div>
      </div>
      <div className="browser-page">
        <Profile/>
        {active&&<div className="browser-controls"
          onFocusCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))takeOver(e.target)}}
          onPointerDownCapture={e=>takeOver(e.target)}>
          <PreviewToolbar embedded loading={loading} motion={motion} demoMenu={open}
            setLoading={value=>setManual({loading:value,motion})}
            motionTo={value=>setManual({loading,motion:value})}/>
          {!replay&&<Pointer time={time}/>}
        </div>}
      </div>
    </div>
    <figcaption>
      <button type="button" className="lab-control icon-only"
        aria-label={(replay?'Replay':playing?'Pause':'Play')+' toolbar demo'}
        onClick={()=>{if(manual){setManual(null);seek(0)}toggle()}}>
        <PlayControl weight={replay?'bold':'fill'}/>
      </button>
      {hint}
    </figcaption>
  </figure>
}

export default function PreviewGuide({native,children}:{native:boolean,children:ReactNode}){
  if(!native)return <BrowserDemo/>
  return <>
    <p>Run the prompt above. The agent uses your project’s development tools and gives you the preview name, menu path or launch command. To reopen it, select the same component and ask again.</p>
    {children}
    <dl className="native-entries">
      <dt>SwiftUI</dt><dd>Open the named preview in Xcode’s canvas.</dd>
      <dt>Android</dt><dd>Open the Compose preview in Android Studio. For XML views, use the Layout Editor or a debug screen.</dd>
      <dt>React Native</dt><dd>Open the component in Storybook or the app’s development menu.</dd>
      <dt>Flutter</dt><dd>Open the widget in Widgetbook or run the debug command the agent gives you.</dd>
    </dl>
    <p>Interactive previews offer Original, Shimmer and Still. To exit, close the preview or turn off the debug option and restart normally.</p>
  </>
}
