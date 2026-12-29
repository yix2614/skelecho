import type {CSSProperties} from 'react'
import {useDemo} from './use-demo'
import {SoccerBallIcon} from '@phosphor-icons/react/dist/icons/SoccerBall'
import {PlayIcon} from '@phosphor-icons/react/dist/icons/Play'
import {PauseIcon} from '@phosphor-icons/react/dist/icons/Pause'
import {ArrowCounterClockwiseIcon} from '@phosphor-icons/react/dist/icons/ArrowCounterClockwise'
import {DemoPointer} from './demo-pointer'
import './review-demo.css'

const duration=11

function ease(time:number,start:number,length:number){
  const t=Math.min(1,Math.max(0,(time-start)/length))
  return t*t*(3-2*t)
}

function Jersey({away=false}:{away?:boolean}){
  return <svg viewBox="0 0 48 48" className="match-jersey">
    <path fill={away?'#3564ce':'#d9423d'} d="M17 5Q24 11 31 5L39 8L46 20L37 25L35 21V43H13V21L11 25L2 20L9 8Z"/>
    {away?<path d="M13 30L35 12V20L13 38Z" fill="#fff" opacity=".24"/>:
      <path d="M17 5L21 7V43H17ZM31 5L27 7V43H31Z" fill="#fff" opacity=".85"/>}
    <path d="M18 5Q24 14 30 5M4 18L12 22M36 22L44 18" fill="none" stroke="#fff" strokeWidth="2"/>
    <path d="M13 20V39H35V20" fill="none" stroke="#000" strokeOpacity=".09" strokeWidth="2"/>
  </svg>
}

// Position the drag inside the score so it follows the card at every width.
function Selection({time}:{time:number}){
  const approach=1-ease(time,.85,.9)
  const drag=ease(time,2,.75)
  const guide=ease(time,2.76,.4)
  const fade=ease(time,6.7,.45)
  return <span className="score-selection">
    {drag>0&&<span className="score-outline" style={{
      width:drag*100+'%',height:drag*100+'%',opacity:1-guide
    }}/>}
    {guide>0&&<span className="score-guide" data-joined={time<5.9} style={{opacity:guide-fade}}>
      <span/><span/>
    </span>}
    <DemoPointer style={{
      left:drag*100+approach*115+'%',top:drag*100+approach*230+'%',
      transform:time>1.93&&time<2.75?'scale(.85)':'',
      opacity:ease(time,.75,.26)-ease(time,2.95,.35)
    }}/>
  </span>
}

function ScoreNote({time,prompt}:{time:number,prompt:string}){
  const reveal=ease(time,2.76,.32)-ease(time,6.35,.36)
  const count=Math.max(0,Math.floor((time-3)*15))
  return <div className="score-note" style={{opacity:reveal}}>
    <span className="note-size">{prompt}</span>
    <span className="score-instruction">
      {prompt.slice(0,count)}
      <span className="score-caret" style={{opacity:count<prompt.length||time%1<.6?1:0}}/>
    </span>
  </div>
}

function ScoreCard({time,prompt}:{time:number,prompt:string}){
  const split=ease(time,5.7,.85)-ease(time,10.35,.5)
  const loaded=ease(time,8.35,.45)-ease(time,10.35,.5)
  return <div className="review-card">
    <div className="match-header">
      <SoccerBallIcon size={20} weight="fill"/>
      <strong>Matchday 12</strong><span>Full time</span>
    </div>
    <div className="match-board">
      <Jersey/>
      <div className="match-score" style={{'--split':split,'--loaded':loaded} as CSSProperties}>
        <div><b>2</b><i/></div>
        <span className="match-colon" style={{opacity:Math.max(0,split*2-1)}}>:</span>
        <div><b>1</b><i/></div>
        {time>=.75&&time<7.15&&<Selection time={time}/>}
      </div>
      <Jersey away/>
      <span>North FC</span><span>City FC</span>
    </div>
    {time>=2.76&&time<6.71&&<ScoreNote time={time} prompt={prompt}/>}
  </div>
}

export default function ReviewDemo({prompt}:{prompt:string}){
  const {root,time,playing,finished,toggle}=useDemo(duration)
  const hint=time<1||time>=10.35?'One bar stands in for both scores.':
    time<2.8?'Select the score.':
    time<5.7?'Tell your agent what to change.':
    time<8.35?'Each team gets its own placeholder.':
    'North FC 2, City FC 1.'
  const PlayControl=finished?ArrowCounterClockwiseIcon:playing?PauseIcon:PlayIcon
  const action=finished?'Replay':playing?'Pause':'Play'
  return <figure className="review-demo" ref={root} aria-label="Football score loading comparison">
    <div className="review-stage">
      <div className="review-scene" aria-hidden="true">
        <ScoreCard time={time} prompt={prompt}/>
      </div>
    </div>
    <figcaption>
      <button type="button" className="lab-control icon-only" aria-label={action+' demo'} onClick={toggle}>
        <PlayControl weight={finished?'bold':'fill'}/>
      </button>
      {hint}
    </figcaption>
  </figure>
}
