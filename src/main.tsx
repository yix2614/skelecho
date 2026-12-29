import {CaretLeftIcon} from '@phosphor-icons/react/dist/icons/CaretLeft'
import {CaretRightIcon} from '@phosphor-icons/react/dist/icons/CaretRight'
import {CopyIcon} from '@phosphor-icons/react/dist/icons/Copy'
import {CheckIcon} from '@phosphor-icons/react/dist/icons/Check'
import {QuotesIcon} from '@phosphor-icons/react/dist/icons/Quotes'
import {GithubLogoIcon} from '@phosphor-icons/react/dist/icons/GithubLogo'
import {StarIcon} from '@phosphor-icons/react/dist/icons/Star'
import {createRoot} from 'react-dom/client'
import {Analytics} from '@vercel/analytics/react'
import {lazy,memo,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {MotionConfig} from 'motion/react'
import {ArrowClockwiseIcon} from '@phosphor-icons/react/dist/icons/ArrowClockwise'
import {XIcon} from '@phosphor-icons/react/dist/icons/X'
import {Dropdown} from './dropdown'
import {Button} from './arc/button/button'
import {applyTheme,getSavedTheme,ThemeToggle} from './theme'
import {Example,samples,type Sample} from './examples'
import mina from './assets/mina.jpg'
import {ExampleSession,basis} from './example-state'
import {TemplateSkelEcho} from './template'
import {defaultMotion,motions,previewQuery} from './preview-options'
import {PreviewToolbar} from './preview-toolbar'
import './tokens.css'
import './glossary.css'
import './styles.css'

const author='https://github.com/yix2614'
const repository=author+'/skelecho'
const install='npx skills add yix2614/skelecho -g'
const lastLine=40
const AutoSkelEcho=lazy(()=>import('./auto-skelecho'))
const PreviewGuide=lazy(()=>import('./preview-guide'))
const MergeDemo=lazy(()=>import('./merge-demo'))
const scorePrompt='Split the score. Keep the colon.'
const ReviewDemo=lazy(()=>import('./review-demo'))
const DesignSystem=lazy(()=>import('./design-system').then(m=>({default:m.DesignSystem})))

type Preview={measured:boolean}
function WidthSwitch({measured,setMeasured}:Preview&{setMeasured:(v:boolean)=>void}){
  return <div role="group" aria-label="Text width" className="content-switch">
    <button type="button" aria-pressed={!measured} onClick={()=>setMeasured(false)}>Estimated</button>
    <button type="button" aria-pressed={measured} onClick={()=>setMeasured(true)}>Measured</button>
  </div>
}

type PairProps=Preview&{kind:Sample,show?:boolean,inspect?:boolean,loading?:boolean}
function Pair({kind,measured,show=false,inspect=false,loading=false}:PairProps){
  const live=measured||(livePreview&&basis)
  const root=useRef<HTMLDivElement>(null)
  // Only explicitly opted-in, local actions can stay operable during preview.
  // Keep their original nodes and handlers, and make every other branch inert.
  useLayoutEffect(()=>{
    const real=root.current
    if(!real||!loading)return
    const disabled:HTMLElement[]=[]
    function isolate(node:HTMLElement){
      if(node.matches('[data-preview-actions]'))return
      if(!node.querySelector('[data-preview-actions]')){
        if(!node.inert){node.inert=true;disabled.push(node)}
        return
      }
      for(const child of node.children)if(child instanceof HTMLElement)isolate(child)
    }
    isolate(real)
    return ()=>{for(const node of disabled)node.inert=false}
  },[loading])
  const content=<Example kind={kind} long={long}/>
  const template=<TemplateSkelEcho kind={kind} lastLine={lastLine}/>
  const placeholder=live?<Suspense fallback={template}>
    <AutoSkelEcho measured={measured} source={root} lastLine={lastLine}/>
  </Suspense>:template
  return <div className={'pair'+(inspect?' overlay':'')} data-sample={kind}>
    <div ref={root} className="sample actual" aria-busy={loading||undefined} inert={inspect} aria-label={kind}>{content}</div>
    <div className="sample ghost" aria-hidden="true" inert style={{opacity:show?0:undefined}}>
      {placeholder}
    </div>
    {pinned&&!inspect&&<div style={{visibility:loading?"visible":"hidden"}} className="sample ghost in-place" aria-hidden="true" inert>
      {placeholder}
    </div>}
    {show&&<div className="sample reveal" aria-hidden="true" inert>{content}</div>}
  </div>
}

const anchor=(kind:Sample)=>kind.toLowerCase().replaceAll(' ','-')

const chapters=[
  ['playground','Introduction'],['agent-skill','Agent skill'],['quick-start','Quick start'],
  ['how-it-works','How it works'],
  ['grouping','When to merge'],['text-sizing','Text sizing'],['examples','Examples']
] as const

function Copyright(){
  return <a className="site-copyright" href="https://x.com/yixiang6688" target="_blank" rel="noopener noreferrer"
    title="Yi Xiang on X">© 2026 Yi Xiang</a>
}

function Credits(){
  return <>
    <div className="site-credit">
      <span>GitHub</span>
      <a href={repository} target="_blank" rel="noopener noreferrer">SkelEcho</a>
    </div>
    <div className="site-credit">
      <span>Layout inspiration by</span>
      <a href="https://x.com/nomandsign">Noman</a> · <a href="https://glimm.dev/">glimm</a>
    </div>
  </>
}

function Brand({href}:{href:string}){
  return <a className="brand" href={href}>
    <svg width="24" height="24" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">
      <use href="/skelecho.svg?v=5#mark"/>
    </svg>
    SkelEcho
  </a>
}

function Contents(){
  const [active,setActive]=useState('playground')
  useEffect(()=>{
    const sections=chapters.map(([id])=>document.getElementById(id)!)
    function track(){
      const atEnd=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3
      const current=sections.filter(el=>el.getBoundingClientRect().top<=Math.min(185,innerHeight*.3)).at(-1)
      setActive(atEnd?sections.at(-1)!.id:current?.id??'playground')
    }
    const target=document.getElementById(location.hash.slice(1))
    if(target)document.fonts.ready.then(()=>target.scrollIntoView({behavior:'instant'}))
    track()
    window.addEventListener('scroll',track,{passive:true})
    window.addEventListener('resize',track)
    return ()=>{
      window.removeEventListener('scroll',track)
      window.removeEventListener('resize',track)
    }
  },[])

  return <nav className="contents" aria-label="On this page">
    <Brand href="#playground"/>
    <div className="index-links">
      {chapters.map(([id,title])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>{title}</a>)}
    </div>
    <Credits/>
    <Copyright/>
  </nav>
}

function Stage({kind,measured,loading}:Preview&{loading:boolean,kind:Sample}){
  const [inspecting,setInspecting]=useState(false)
  const [show,setShow]=useState(false)
  const timer=useRef(0)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function replay(){
    clearTimeout(timer.current)
    setShow(true)
    timer.current=window.setTimeout(()=>setShow(false),1450)
  }
  return <>
    <article className="stage" id={anchor(kind)}>
      <header className="section-head">
        <h2><a href={'#'+anchor(kind)}>{kind}</a></h2>
        <div className="actions">
          <Button size="sm" className="lab-control preview-trigger" variant="ghost" onClick={replay} title="Preview loading transition" aria-label={'Reveal '+kind}>
            <ArrowClockwiseIcon size={16}/><span className="action-text">Preview</span>
          </Button>
          <Button size="sm" variant="ghost" className="lab-control icon-only inspect" onClick={()=>setInspecting(true)} title="Expand" aria-label={'Inspect '+kind}>
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8.5 2.5h5v5m-11 1v5h5"/>
            </svg>
          </Button>
        </div>
      </header>
      <Pair measured={measured} kind={kind} show={show} loading={loading}/>
    </article>
    {inspecting&&<Inspector initialMeasured={measured} kind={kind} close={()=>setInspecting(false)}/>}
  </>
}

const InspectionPair=memo(Pair)

function Inspector({kind,close,initialMeasured}:{initialMeasured:boolean,kind:Sample,close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [measured,setMeasured]=useState(initialMeasured)
  const [width,resize]=useState(304)
  const [max,setMax]=useState(460)
  const drag=useRef<{id:number,x:number,width:number}|null>(null)
  const [dragging,setDragging]=useState(false)
  const min=Math.min(220,max)
  const current=Math.min(width,max)
  const setWidth=(value:number)=>resize(Math.max(min,Math.min(max,Math.round(value))))
  function dragEdge(id:number,x:number,sign:number){
    const start=drag.current
    if(start?.id===id)setWidth(start.width+2*sign*(x-start.x))
  }
  function stopDrag(id:number){
    if(drag.current?.id!==id)return
    drag.current=null
    setDragging(false)
  }
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    const viewport=el.querySelector('.viewport')!
    const sync=()=>setMax(Math.min(460,viewport.clientWidth-32))
    sync()
    const ro=new ResizeObserver(sync);ro.observe(viewport)
    return ()=>{ro.disconnect();el.close()}
  },[])
  return <dialog ref={dialog} aria-labelledby="inspector-name" onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}}>
    <section className="inspector">
      <header className="inspector-head">
        <h2 id="inspector-name">{kind}</h2>
        <WidthSwitch measured={measured} setMeasured={setMeasured}/>
        <Button size="sm" variant="ghost" className="lab-control icon-only" aria-label="Close inspector" onClick={close}><XIcon size={16}/></Button>
      </header>
      <div className="viewport" data-dragging={dragging}>
        <div className="test-width" style={{width:current}}>
          <InspectionPair measured={measured} kind={kind} inspect/>
          {(['left','right'] as const).map(side=>{
            const sign=side==='left'?-1:1
            return <div key={side} className={'resize-edge '+side} role="separator" tabIndex={0}
              aria-label={'Resize preview from '+side} aria-orientation="vertical"
              aria-valuemin={min} aria-valuemax={max} aria-valuenow={current} aria-valuetext={current+' px'}
              onPointerDown={e=>{
                if(e.button!==0||drag.current)return
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current={id:e.pointerId,x:e.clientX,width:current}
                setDragging(true)
              }}
              onPointerMove={e=>dragEdge(e.pointerId,e.clientX,sign)}
              onPointerUp={e=>{dragEdge(e.pointerId,e.clientX,sign);stopDrag(e.pointerId)}}
              onPointerCancel={e=>stopDrag(e.pointerId)}
              onLostPointerCapture={e=>stopDrag(e.pointerId)}
              onKeyDown={e=>{
                const step=sign*(e.shiftKey?10:1)
                if(e.key==='Home')setWidth(min)
                else if(e.key==='End')setWidth(max)
                else if(e.key==='ArrowLeft')setWidth(current-step)
                else if(e.key==='ArrowRight')setWidth(current+step)
                else return
                e.preventDefault()
              }}/>
          })}
        </div>
      </div>
      <span className="resize-readout" aria-hidden="true">{current} px</span>
    </section>
  </dialog>
}

const Examples=memo(function Examples({measured,loading}:Preview&{loading:boolean}){
  return <section className="examples" aria-label="UI examples">
    {samples.map(kind=><ExampleSession key={kind}>
      <Stage loading={loading} measured={measured} kind={kind}/>
    </ExampleSession>)}
  </section>
})

const params=new URLSearchParams(location.search)
const previewParam=params.get('skelecho')??params.get('silhouette')
const pinned=import.meta.env.DEV&&previewParam!==null&&['','0','1'].includes(previewParam)
const original=pinned&&(previewParam==='0'||params.getAll('view').includes('original'))
// Optional development fixtures. Normal previews select geometry by width mode.
const livePreview=params.get('source')==='live'
const long=!basis&&params.get('text')==='long'
function setting(key:string,min:number,max:number,step:number,fallback:number){
  const n=Number(params.get(key))
  return n>=min&&n<=max?Number((Math.round(n/step)*step).toFixed(1)):fallback
}

const slides:Sample[]=['Blog post','Product card','Profile']
function Showcase(){
  const [index,select]=useState(0)
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const resumeTimer=useRef(0)
  const [loading,show]=useState(false)
  const start=useRef(0)
  const root=useRef<HTMLDivElement>(null)
  const [visible,setVisible]=useState(false)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(root.current!)
    return ()=>{
      observer.disconnect()
      window.clearTimeout(resumeTimer.current)
    }
  },[])
  function pauseBriefly(){
    window.clearTimeout(resumeTimer.current)
    pause(true)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      resumeTimer.current=window.setTimeout(()=>pause(false),3000)
    }
  }
  function toggleView(){
    pauseBriefly()
    show(value=>!value)
  }
  function move(step:number,playImmediately=false){
    const restart=playImmediately&&(!paused||!matchMedia('(prefers-reduced-motion: reduce)').matches)
    if(playImmediately){
      window.clearTimeout(resumeTimer.current)
      if(restart)pause(false)
    }else pauseBriefly()
    select(i=>(i+step+slides.length)%slides.length)
    show(restart)
  }
  return <div className="showcase" ref={root} role="region" aria-label="Loading examples" aria-roledescription="carousel">
    <div className="show-window" onTouchStart={e=>start.current=e.touches[0].clientX}
      onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>50)move(dx<0?1:-1)}}>
      {slides.map((kind,i)=><div key={kind} className="show-slide" inert
        style={{'--position':(i-index+4)%3-1} as CSSProperties}>
        <div className="show-ui sample" data-loading={i===index&&loading}>
          <div><ExampleSession><Example kind={kind} long={false}/></ExampleSession></div>
          <div className="show-bones"><TemplateSkelEcho kind={kind} lastLine={lastLine}/></div>
        </div>
      </div>)}
      <button className="show-toggle" aria-label={slides[index]+(loading?' · Show UI':' · Show skeleton')} onClick={toggleView}/>
    </div>
    <div className="show-controls">
      <button className="lab-control icon-only" aria-label="Previous example" onClick={()=>move(-1,true)}><CaretLeftIcon/></button>
      <button className="lab-control icon-only" aria-label="Next example" onClick={()=>move(1,true)}><CaretRightIcon/></button>
      <div className="show-progress" role="group" aria-label="Select example" data-playing={visible&&!paused}>
        {slides.map((name,i)=><button key={name} aria-label={i===index?name+(paused?' · Play examples':' · Pause examples'):name}
          title={i===index?(paused?'Play examples':'Pause examples'):name} aria-current={i===index?'true':undefined}
          onClick={()=>{
            if(i!==index)move(i-index)
            else if(!paused)pauseBriefly()
            else{window.clearTimeout(resumeTimer.current);pause(false)}
          }}>
          <span>{i===index&&<i key={loading?'loading':'original'} data-loading={loading}
            onAnimationEnd={()=>{
              if(loading)show(false)
              else{select(i=>(i+1)%slides.length);show(true)}
            }}/>}</span>
        </button>)}
      </div>
      <button className="lab-control show-view" onClick={toggleView}>{loading?'Show UI':'Show skeleton'}</button>
    </div>
  </div>
}

const citation=`Loading states built with [SkelEcho](${repository}) by [Yi Xiang](${author}).`

function StarLink(){
  return <a href={repository} target="_blank" rel="noopener noreferrer">
    <StarIcon size={16} aria-hidden="true"/>Star on GitHub
  </a>
}

function useCitation(){
  const [status,setStatus]=useState<'idle'|'copied'|'manual'>('idle')
  const field=useRef<HTMLTextAreaElement>(null)
  useEffect(()=>{
    if(status!=='copied')return
    const timer=setTimeout(()=>setStatus('idle'),2000)
    return ()=>clearTimeout(timer)
  },[status])
  async function copy(){
    try{
      await navigator.clipboard.writeText(citation)
      setStatus('copied')
      return true
    }catch{
      setStatus('manual')
      field.current?.select()
      return false
    }
  }
  const copied=status==='copied'
  const label=<>
    {copied?<CheckIcon size={16} aria-hidden="true"/>:<QuotesIcon size={16} aria-hidden="true"/>}
    <span aria-live="polite">{copied?'Copied!':'Copy citation'}</span>
  </>
  const fallback=status==='manual'&&<label className="manual-citation">
    Copy this Markdown citation manually.
    <textarea ref={field} autoFocus readOnly rows={6} value={citation} onFocus={e=>e.currentTarget.select()}/>
  </label>
  return {copy,label,fallback}
}

type CopySource='reopen'|'install'|'prompt'|'refine'|'sync'|'citation'
type Notice={source:CopySource,trigger:HTMLButtonElement}
type Feedback={
  onResult:(trigger:HTMLButtonElement,success:boolean)=>void
  notice:React.ReactNode
}

function CopyNotice({notice,onClose}:{notice:Notice,onClose:(next:'dismissed'|null)=>void}){
  const panel=useRef<HTMLDivElement>(null)
  const [paused,setPaused]=useState(false)
  const credit=useCitation()
  const subject=notice.source==='citation'?'Citation':notice.source==='install'?'Install command':'Prompt'
  const dismiss=useCallback(()=>{
    if(panel.current?.contains(document.activeElement))notice.trigger.focus({preventScroll:true})
    onClose('dismissed')
  },[notice,onClose])
  useEffect(()=>{
    function escape(event:KeyboardEvent){
      if(event.key==='Escape'&&!event.defaultPrevented&&!document.querySelector('dialog[open]'))dismiss()
    }
    document.addEventListener('keydown',escape)
    return ()=>document.removeEventListener('keydown',escape)
  },[dismiss])
  useEffect(()=>{
    if(paused||credit.fallback)return
    const timer=setTimeout(()=>onClose(null),8000)
    return ()=>clearTimeout(timer)
  },[notice,paused,credit.fallback,onClose])
  return <div className="copy-notice" role="region" aria-label="Support SkelEcho" ref={panel}
    onMouseEnter={()=>setPaused(true)}
    onMouseLeave={()=>setPaused(!!panel.current?.matches(':focus-within'))}
    onFocus={()=>setPaused(true)}
    onBlur={()=>setPaused(!!panel.current?.matches(':hover'))}>
    <div className="notice-title" role="status">
      <CheckIcon size={16} weight="bold" aria-hidden="true"/>{subject} copied
    </div>
    <div className="notice-message">A star helps others discover SkelEcho.</div>
    <div className="notice-actions">
      <StarLink/>
      {notice.source!=='citation'&&<button type="button" onClick={credit.copy}>{credit.label}</button>}
    </div>
    {credit.fallback}
    <button type="button" className="notice-close" aria-label="Dismiss reminder" onClick={dismiss}>
      <XIcon size={16} aria-hidden="true"/>
    </button>
  </div>
}

function Prompt({children:prompt,onResult,notice,label='Copy prompt'}:Feedback&{children:string,label?:string}){
  const [copied,setCopied]=useState(false)
  const text=useRef<HTMLParagraphElement>(null)
  useEffect(()=>{
    if(!copied)return
    const timer=setTimeout(()=>setCopied(false),1800)
    return ()=>clearTimeout(timer)
  },[copied])
  async function copy(trigger:HTMLButtonElement){
    try{
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      onResult(trigger,true)
    }catch{
      setCopied(false)
      window.getSelection()?.selectAllChildren(text.current!)
      onResult(trigger,false)
    }
  }
  return <div className="agent-prompt">
    <p ref={text}>{prompt}</p>
    <button className="lab-control icon-only" type="button" onClick={e=>copy(e.currentTarget)} aria-label={copied?'Copied':label} title={copied?'Copied':label}>
      {copied?<CheckIcon size={16}/>:<CopyIcon size={16}/>}
    </button>
    {notice}
  </div>
}

function ProjectLinks({onResult,notice}:Feedback){
  const credit=useCitation()
  return <>
    <div className="install-meta">
      <small>Requires Node.js 22.20 or later.</small>
      <div className="project-links">
        <StarLink/>
        <button type="button" onClick={async e=>{
          const trigger=e.currentTarget
          onResult(trigger,await credit.copy())
        }} title="Copy Markdown credit for SkelEcho by Yi Xiang">
          {credit.label}
        </button>
      </div>
    </div>
    {credit.fallback}
    {notice}
  </>
}

function SyncDemo(){
  const [team,setTeam]=useState(true)
  return <figure className="sync-demo" aria-label="Profile and skeleton sharing the same layout">
    <div className="sync-scene">
      {['Profile','Skeleton'].map(view=>
        <div className="sync-profile" key={view} role="group" aria-label={view}>
          {view==='Profile'?<img src={mina} alt=""/>:<i/>}
          <div>
            <span>{view==='Profile'?'Mina Lee':<i/>}</span>
            {team&&<span>{view==='Profile'?'Design':<i/>}</span>}
          </div>
        </div>
      )}
    </div>
    <figcaption className="content-switch" role="group" aria-label="Profile layout">
      <button type="button" aria-pressed={!team} onClick={()=>setTeam(false)}>Name only</button>
      <button type="button" aria-pressed={team} onClick={()=>setTeam(true)}>Name + team</button>
    </figcaption>
  </figure>
}

function Guide(){
  const [native,setNative]=useState(false)
  const [active,setActive]=useState<Notice|'dismissed'|null>(null)
  function feedback(source:CopySource):Feedback{
    return {
      onResult:(trigger,success)=>setActive(current=>
        current==='dismissed'?current:success?{source,trigger}:null),
      notice:active&&active!=='dismissed'&&active.source===source&&<CopyNotice notice={active} onClose={setActive}/>
    }
  }
  return <>
    <header className="guide-intro">
      <Showcase/>
      <h1>SkelEcho</h1>
      <p>SkelEcho helps your coding agent build skeletons from your existing components and <a href="#sync">keep them in sync</a> as your UI changes.</p>
      <a href="#examples">Explore all {samples.length} examples ↓</a>
    </header>
    <section className="chapter" id="agent-skill">
      <h2><a href="#agent-skill">Agent skill</a></h2>
      <p>Run this once in your terminal and choose your agent when prompted.</p>
      <Prompt {...feedback('install')} label="Copy install command">{install}</Prompt>
      <ProjectLinks {...feedback('citation')}/>
      <h3>Preview a component</h3>
      <p>Select a component or name it in your prompt. For a shortcut, type <code>/skelecho</code> in Claude Code or <code>$skelecho</code> in Codex.</p>
      <Prompt {...feedback('prompt')}>Use the SkelEcho skill to preview a loading state for this component. Ask before applying it.</Prompt>
      <h3>Example prompts</h3>
      <ul className="prompt-list">
        <li>My dashboard loads in stages. Keep the date filter usable while the chart and totals load.</li>
        <li>On mobile, keep delivery fees in a separate column so shoppers can compare them.</li>
      </ul>
    </section>
    <section className="chapter" id="quick-start">
      <h2><a href="#quick-start">Quick start</a></h2>
      <h3 id="preview">1. Preview in your app</h3>
      <div className="content-switch preview-platform" role="group" aria-label="Preview platform">
        <button aria-pressed={!native} onClick={()=>setNative(false)}>Web</button>
        <button aria-pressed={native} onClick={()=>setNative(true)}>Native</button>
      </div>
      {!native&&<p>Run the preview prompt, then open your local page with <code>?skelecho</code>. Switch between Original and SkelEcho in the toolbar. Choose Still to check the alignment without animation.</p>}
      <Suspense fallback={<div className="browser-placeholder" aria-hidden="true"/>}>
        <PreviewGuide native={native}>
          <Prompt {...feedback('reopen')}>Use the SkelEcho skill to reopen the existing preview for this component.</Prompt>
        </PreviewGuide>
      </Suspense>
      {import.meta.env.DEV&&!native&&<a className="try-preview" href="?skelecho#blog-post">Open the development preview ↗</a>}
      <h3 id="review">2. Review the result</h3>
      <p>Select the part of the skeleton you want to change and tell your agent what to adjust. Here, each team needs its own score.</p>
      <Suspense fallback={<div className="review-placeholder" aria-hidden="true"/>}>
        <ReviewDemo prompt={scorePrompt}/>
      </Suspense>
      <Prompt {...feedback('refine')}>{scorePrompt}</Prompt>
      <h3>3. Apply when you’re ready</h3>
      <p>You can keep the preview, ask for another change or undo it. When you approve the result, the agent connects the skeleton to your app’s loading state and tests it with preview mode off.</p>
      <h3 id="sync">4. Keep skeletons in sync</h3>
      <p>On web and native, changes to a shared layout automatically carry over to the skeleton. Try adding or removing the team name below.</p>
      <SyncDemo/>
      <p>When you edit a component with SkelEcho, your agent checks the affected skeletons. If you made changes elsewhere, ask it to sync them.</p>
      <Prompt {...feedback('sync')} label="Copy sync prompt">Use SkelEcho to sync this component’s skeleton with my latest UI changes. Keep my custom grouping and animation.</Prompt>
    </section>
    <section className="chapter" id="how-it-works">
      <h2><a href="#how-it-works">How it works</a></h2>
      <ol className="steps">
        <li><strong>Trace the data.</strong> Your agent reads the component to see what can appear immediately and what has to wait for data.</li>
        <li><strong>Reuse the layout.</strong> Placeholders follow the component’s existing rows and columns. Anything already loaded stays visible.</li>
        <li><strong>Check the transition.</strong> The agent compares the skeleton with the loaded UI at different screen widths to catch unexpected shifts.</li>
      </ol>
      <p>Your app renders the skeleton without calling AI at runtime.</p>
    </section>
    <section className="chapter" id="grouping">
      <h2><a href="#grouping">When to merge</a></h2>
      <p>Merge elements that read as a single unit. Keep them separate when the distinction helps people understand the hierarchy, compare information or find an action.</p>
      <Suspense fallback={<div className="merge-placeholder" aria-hidden="true"/>}>
        <MergeDemo/>
      </Suspense>
    </section>
    <section className="chapter" id="text-sizing">
      <h2><a href="#text-sizing">Text sizing</a></h2>
      <p>SkelEcho sizes text bars to the space left after images, controls and gaps. A single title starts at 60% of that width. A paragraph fills each line except the last, which ends at 40%.</p>
      <div className="ruler">
        <div><span>Single line</span><div><i/></div><code>60%</code></div>
        <div><span>Paragraph</span><div><i/><i/><i/></div><code>100%<br/>100%<br/>40%</code></div>
      </div>
      <p>Each bar sits in the middle of its line at 72% of the line height. The spacing between lines stays the same.</p>
      <p>Compare the names in the <a href="#team-access">team list</a>. Estimated gives each name the same width. Switch to Measured to see how much space each name actually takes.</p>
    </section>
  </>
}

const Gallery=memo(function Gallery(){
  const [loading,setLoading]=useState(pinned&&!original)
  const [measured,setMeasured]=useState(params.get('width')==='measured'||(!params.has('width')&&params.get('content')==='static'))
  const [motion,motionTo]=useState(()=>motions.find(m=>m.toLowerCase()===params.get('animation'))??
    motions.find(m=>original&&m===history.state?.skelEchoOriginal)??defaultMotion)
  const speed=setting('speed',.5,2,.1,1)
  const intensity=setting('intensity',10,90,5,40)
  useEffect(()=>{
    const url=new URL(location.href)
    function sync(key:string,value:string,fallback:string){
      if(value===fallback)url.searchParams.delete(key)
      else url.searchParams.set(key,value)
    }
    url.searchParams.delete('content')
    url.searchParams.delete('layers')
    sync('width',measured?'measured':'estimated','estimated')
    sync('speed',String(speed),'1')
    sync('intensity',String(intensity),'40')
    if(pinned){
      url.searchParams.delete('skelecho')
      url.searchParams.delete('silhouette')
      url.searchParams.delete('view','original')
      url.searchParams.delete('animation')
      url.search+=(url.search?'&':'?')+previewQuery(loading,motion)
    }else sync('animation',motion.toLowerCase(),defaultMotion.toLowerCase())
    // The URL selects the view. Only the previous animation is private to this tab.
    const saved=pinned&&!loading?motion:undefined
    if(url.href!==location.href||(pinned&&saved!==history.state?.skelEchoOriginal)){
      const state=pinned?{...history.state,skelEchoOriginal:saved}:history.state
      history.replaceState(state,'',url)
    }
  },[loading,motion,speed,intensity,measured])
  return <main data-motion={motion}
    style={{'--speed':speed,'--strength':intensity+'%'} as CSSProperties}>
    <div className="reading-column"><Guide/></div>
    <header id="examples" className="chapter">
      <h2><a href="#examples">Examples</a></h2>
      <p>Compare {samples.length} interfaces with their skeletons. {measured?'Measured follows the text and optional content on screen.':'Estimated shows the layout you can predict before data arrives.'} Select Preview to watch the content appear. Expand a pair and drag either edge to try another width.</p>
    </header>
    <div className="tools">
      <WidthSwitch measured={measured} setMeasured={setMeasured}/>
      {!pinned&&<Dropdown variant="gallery" label="Animation" options={motions} value={motion} onChange={motionTo}/>}
    </div>
    <Examples measured={measured} loading={loading}/>
    {pinned&&<PreviewToolbar loading={loading} setLoading={setLoading} motion={motion} motionTo={motionTo}/>}
  </main>
})
function App(){
  const [theme,setTheme]=useState(getSavedTheme)
  const design=location.pathname.replace(/\/$/,'')==='/design-system'
  return <MotionConfig reducedMotion="user">
    <div id="playground" className={design?"shell":"shell lab"}>
      <header className="site-header">
        <Brand href={design?'/':'#playground'}/>
        {design&&<a className="nav-link" href="/">Back to playground</a>}
        <div className="site-actions">
          <ThemeToggle theme={theme} onChange={setTheme}/>
          <a className="github-link" href={repository} target="_blank" rel="noopener noreferrer"
            aria-label="SkelEcho on GitHub" title="SkelEcho on GitHub">
            <GithubLogoIcon size={18} weight="regular" aria-hidden="true"/>
          </a>
        </div>
      </header>
      {!design&&<Contents/>}
      {design?<Suspense fallback={null}><DesignSystem theme={theme}/></Suspense>:<Gallery/>}
      <footer>{!design&&<Credits/>}<Copyright/></footer>
    </div>
    {import.meta.env.PROD&&<Analytics/>}
  </MotionConfig>
}
applyTheme(getSavedTheme())
createRoot(document.getElementById('root')!).render(<App/>)
