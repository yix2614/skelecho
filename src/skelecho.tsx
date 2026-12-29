import {fit,type Layout} from './scan'

export function SkelEchoShapes({layout,lastLine}:{layout?:Layout,lastLine:number}){
  return <div className="measured" style={{height:layout?.height}}>
    {layout?.boxes.map((shape,i)=>{
      const style=fit(shape,lastLine)
      if(shape.kind==='frame')return <i key={i} className="measured-part frame" style={style}/>
      const phase=(style.top+style.height/2)/Math.max(1,layout.height)
      // Offset the shared 105° sweep so adjacent shapes light up together.
      const offset=style.left+(layout.height/2-style.top)*Math.tan(Math.PI/12)
      const appearance={...style,'--phase':phase.toFixed(3),'--shine-x':offset+'px'}
      return <i key={i} className={'bone measured-part '+shape.kind} style={appearance}/>
    })}
  </div>
}
