"use client";

import {useState} from "react";
import {useGameStore} from "@/lib/store";
import {investigation,progress,where} from "@/lib/investigation";
import {OBJECTS,ROOMS,ROOMMATES} from "@/lib/constants";

export function Leads(){
  const game=useGameStore(s=>s.case);
  const found=useGameStore(s=>s.foundClueIds);
  const links=useGameStore(s=>s.links);
  const broken=useGameStore(s=>s.brokenClaimIds);
  const quotes=useGameStore(s=>s.quotes);
  const [hint,setHint]=useState({key:"",step:0});
  if(!game) return null;
  const pairs=investigation(game.clues);
  if(!pairs.length)return null;
  const clue=(id:string)=>game.clues.find(c=>c.id===id)!;
  const done=progress(game.clues,links,broken);
  const core=pairs.slice(0,game.clues.some(c=>c.id==="k_extra_why")?3:2);
  const pending=core.find(([a,b])=>!links.includes(a+"+"+b));
  const key=pending?.[0]??"talk";
  const step=hint.key===key?hint.step:0;
  const next=pending?.slice(0,2).find(id=>!found.includes(id));
  const lead=next?clue(next):null;
  const target=quotes.find(q=>!broken.includes(q.id));
  const hints=pending?[
    pending===pairs[0]?"Compare the physical change with another trace. Leave names out for now.":
      pending===pairs[1]?"Look for independent records that test the same story. Check the names and timing.":"Look for who benefits. Compare a private detail with the shared evidence.",
    lead?"Look for a second source in "+ROOMS[OBJECTS[lead.objectId].roomId].name+".":"Both clues are in your notebook. Compare their details.",
    lead?"Inspect "+where(lead)+".":"Select “"+clue(pending[0]).title+"” and “"+clue(pending[1]).title+"” in Clues, then connect them.",
  ]:[
    "Which statement disagrees with the physical evidence?",
    pairs[1][3],
    target?"Review "+ROOMMATES[target.speaker].name+"’s account in Chats. Ask others to verify it before challenging.":"Ask each roommate where they were. Compare the quotes in Chats.",
  ];
  return <section>
    <h3 className="text-3xl text-stamp">Breakthroughs · {done.filter(Boolean).length}/3</h3>
    {["Reconstruct the incident","Connect the witness trail","Test the motive and break a claim"].map((label,i)=>
      <p key={label} className={done[i]?"line-through opacity-60":""}>{done[i]?"✓":"□"} {label}</p>)}
    <p className="mt-[34px] text-3xl text-stamp">Open questions</p>
    {!found.length && <p>Start in {ROOMS[OBJECTS[clue(pairs[0][0]).objectId].roomId].name}. Look for a glint. Walk close and press E.</p>}
    {pairs.map(([a,b,q,result],i)=>{
      const linked=links.includes(a+"+"+b);
      if(!linked && i!==0 && !found.includes(a)&&!found.includes(b)&&pending!==pairs[i])return null;
      return <div key={a+b} className="border-l-4 border-mustard pl-2">
        {linked?<details><summary className="cursor-pointer">✓ {clue(a).title} + {clue(b).title}</summary>{result}</details>:
        <p>{q} {found.includes(a)&&found.includes(b)?"Both clues found.":""}</p>}
      </div>;
    })}
    {found.includes("k_bonus")&&!broken.includes("c_bonus_lie")&&<p>Who insists they have no secrets?</p>}
    <p className="text-xl">In Clues, select two finds and press Connect. A wrong link costs nothing.</p>
    {!done[2] && <><button className="cursor-pointer bg-ink px-3 text-paper" onClick={()=>setHint({key,step:(step+1)%4})}>
      {step===3?"Hide hint":"Hint "+(step+1)+"/3 · Free"}</button>
      <p aria-live="polite">{hints[step-1]}</p></>}
    {!pending && !done[2] && <p>Question a roommate, select contradicting evidence and challenge the quote.</p>}
    {done[2] && <p>Review the connections and the changed story. Who acted, what did they do and why?</p>}
  </section>;
}
