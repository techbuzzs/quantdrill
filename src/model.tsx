import {useEffect,useState} from "react";
import {choices,metric} from "./types";
import {trackEvent} from "./lib/track";
import type {Inputs,Model} from "./types";
type Problem={text:string;answer:number;kind:string};
const rand=(n:number)=>Math.floor(Math.random()*n);
function question(mode:string):Problem{
 const a=2+rand(20),b=2+rand(16),p=(1+rand(9))*10;
 const classic=[{text:a+" + "+b,answer:a+b,kind:"Addition"},{text:(a+b)+" − "+b,answer:a,kind:"Subtraction"},{text:a+" × "+b,answer:a*b,kind:"Multiplication"},{text:(a*b)+" ÷ "+b,answer:a,kind:"Division"},{text:p+"% of "+a*10,answer:p*a/10,kind:"Percentages"}];
 const finance=[{text:"EV: "+p+"% chance of +100, otherwise −100",answer:2*p-100,kind:"Expected value"},{text:"Implied probability (%)",answer:0,kind:"Implied probability"},{text:"Long call break-even: strike "+a*10+", premium "+b,answer:a*10+b,kind:"Call break-even"},{text:"Full Kelly (%) at "+p+"% win probability and 1:1 odds",answer:2*p-100,kind:"Kelly fraction"}];
 const odds=[2,4,5,10][rand(4)];
 finance[1]={text:"Implied probability (%) at decimal odds "+odds,answer:100/odds,kind:"Implied probability"};
 return mode==="Classic arithmetic"?classic[rand(classic.length)]:finance[rand(finance.length)];
}
type Rec={n:number;ms:number};
function Card({inputs,update}:{inputs:Inputs;update:(v:Inputs)=>void}){
 const [start,setStart]=useState(0),[end,setEnd]=useState(0),[now,setNow]=useState(Date.now),[q,setQ]=useState<Problem>(),[text,setText]=useState(""),[time,setTime]=useState(0),[counts,setCounts]=useState<Record<string,Rec>>({});
 const score=Object.values(counts).reduce((n,v)=>n+v.n,0),active=end>now,remaining=Math.max(0,Math.ceil((end-now)/1000));
 useEffect(()=>{if(!end||now>=end)return;const timer=setInterval(()=>setNow(Date.now()),100);return()=>clearInterval(timer);},[end,now>=end]);
 useEffect(()=>{if(!end||now<end||!start)return;const key=inputs.mode+":"+inputs.duration,record=JSON.parse(inputs.best) as Record<string,number>;
  if(score>(record[key]??0))update({...inputs,best:JSON.stringify({...record,[key]:score})});setStart(0);
 },[end,now,start]);
 function begin(){const n=Date.now();setStart(n);setNow(n);setEnd(n+Number(inputs.duration)*1000);setQ(question(inputs.mode));setText("");setTime(n);setCounts({});trackEvent("activate");}
 function type(value:string){setText(value);const n=Date.now();if(!q||n>=end||!value.trim()||Number(value)!==q.answer)return;
  setCounts(prev=>({...prev,[q.kind]:{n:(prev[q.kind]?.n??0)+1,ms:(prev[q.kind]?.ms??0)+n-time}}));setQ(question(inputs.mode));setText("");setTime(n);
 }
 const slow=Object.entries(counts).sort(([,a],[,b])=>b.ms/b.n-a.ms/a.n)[0];
 function card(){
  const canvas=document.createElement("canvas");canvas.width=900;canvas.height=460;const ctx=canvas.getContext("2d");if(!ctx)return;
  const theme=getComputedStyle(document.documentElement);ctx.fillStyle=theme.getPropertyValue("--bg-canvas");ctx.fillRect(0,0,900,460);ctx.fillStyle=theme.getPropertyValue("--text-primary");ctx.font="bold 42px system-ui";ctx.fillText("Quant & Mental Math Drill",44,84);ctx.font="31px system-ui";ctx.fillText(score+" correct · "+inputs.duration+" seconds",44,160);
  ctx.fillText("Slowest: "+(slow?.[0]??"—"),44,218);ctx.fillText(location.hostname,44,390);
  canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="quant-drill-score.png";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);trackEvent("share");});
 }
 return <section className="bench-label"><div className="tool-actions"><button className="ui-btn-primary" type="button" onClick={begin} disabled={active}>Start {inputs.duration}-second drill</button>{end>0&&!active&&<button className="button-outline" type="button" onClick={card}>Download score card</button>}</div><p>{active?remaining+" seconds left":end?"Round complete":"Ready"} · {score} correct</p>
  {active&&q&&<label>{q.text}<input className="tool-code" inputMode="decimal" aria-label="Answer" value={text} autoFocus onChange={e=>type(e.target.value)}/></label>}
  {end>0&&!active&&<p>{(score*60/Number(inputs.duration)).toFixed(1)} questions/min · Slowest: {slow?.[0]??"—"}</p>}</section>;
}
export const model:Model={initial:{mode:"Classic arithmetic",duration:"60",best:"{}"},autoSave:true,extra:Card,fields:[{key:"mode",label:"Drill mode",kind:"select",options:choices(["Classic arithmetic","Trading & probability"])},{key:"duration",label:"Duration (seconds)",kind:"select",options:choices(["60","120"])}],
 run(v){const stats=JSON.parse(v.best) as Record<string,number>;return{metrics:[metric("Personal best",stats[v.mode+":"+v.duration]??0),metric("Duration",v.duration+" s")],caption:"Correct answers submit as soon as they match. The trading and probability mode uses practice arithmetic."};}
};
