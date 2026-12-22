import type Phaser from "phaser";
import {OBJECTS} from "@/lib/constants";
import type {ClientCase,ObjectId} from "@/lib/types";
import {ROOM_RECTS,OBJECT_RECTS,distanceToRect,isBlocked,roomAt,roommateSpot,type Rect} from "./world";

// Floor positions vary by case. Keep evidence away from walls and conversation spots.
export function exhibits(board:ClientCase){
  const placed=new Map<ObjectId,Rect>();
  for(const c of board.clues){
    if(!c.prop)continue;
    const anchor=OBJECT_RECTS[c.objectId], room=OBJECTS[c.objectId].roomId, bounds=ROOM_RECTS[room];
    const choices:Rect[]=[];
    for(let y=bounds.y+24;y<bounds.y+bounds.h-12;y+=6){
      for(let x=bounds.x+14;x<bounds.x+bounds.w-14;x+=6){
        const p={x,y};
        if(roomAt(p)!==room || isBlocked(p) || isBlocked({x,y:y-7}) || distanceToRect(p,anchor)>55) continue;
        if([...placed.values()].some(r=>distanceToRect(p,r)<22))continue;
        if((["arjun","rohan","kabir","dev"] as const).some(id=>{
          const spot=roommateSpot(id,room);
          return Math.hypot(x-spot.x,y-spot.y)<15;
        }))continue;
        choices.push({x:x-8,y:y-8,w:16,h:16});
      }
    }
    const hash=Array.from(board.caseId+c.text).reduce((n,s)=>(Math.imul(n,31)+s.charCodeAt(0))>>>0,1);
    if(choices.length)placed.set(c.objectId,choices[hash%choices.length]);
  }
  return placed;
}

const art:Record<string,string>={
  receipt:"wwwwww/wddddw/wwwwww/wdddww/wwwwww/wrrrww/wwwwww/w.w.ww",
  note:"wwwww./wddwww/wwwwww/wddwww/wwwwww/wrrrww/wwwwww",
  photo:"wwwwwww/wbbbbbw/wbybbbw/wbbbgww/wgggggw/wwwwwww/wwwwwww",
  book:"drrrrrr/dryyyrR/drrrrrr/drrrrrr/drrryyr/drrrrrr/dwwwwww",
  bottle:"..rrr../..www../..bbb../.bbbbb./.bwwwb./.bwRwb./.bbbbb./.bbbbb.",
  phone:"dddddd/dbbbbd/dbwwbd/dbbbbd/dbyybd/dbbbbd/ddwwdd",
  key:"....yyy/...yy.y/...yyyy/..yy.../.yy..../yyy..../y.y....",
  shirt:".rr..rr./rrrwwrrr/rrrRRrrr/..rrrr../..rwwr../..rrrr../..rrrr..",
  slice:"RRRRRRRR/yyyyyyyy/.yryyry./.yyyyyy./..yryy../...yy.../...y....",
  cup:"wwwwww../dRRRRd../wwwwwwww/wbbbbw.w/wbyybwww/wwwwww../.wwww...",
  box:".yyyyyy./yywwyyyy/RRwwRRRR/RRRRRRRR/RRRRwwwR/RRRRwwwR/RRRRRRRR",
  mail:"wwwwwwww/RwwwwwwR/wRwwwwRw/wwRrrRww/wwwwwwww/wwwwwwww",
};
const palette:Record<string,number>={w:0xfff7d5,d:0x322335,y:0xffce42,r:0xf25552,R:0xb35c32,b:0x58cde8,g:0x619c61};
export function drawExhibit(g:Phaser.GameObjects.Graphics,r:Rect,sprite:string,taken:boolean){
  const rows=(art[sprite]??art.note).split("/");
  const x=r.x+8-rows[0].length,y=r.y+8-rows.length;
  if(!taken)g.fillStyle(0x1f1b24,.55).fillEllipse(r.x+8,r.y+9,30,24)
    .lineStyle(1,0xffdb56,.9).strokeEllipse(r.x+8,r.y+9,30,24);
  g.fillStyle(0x26172a,.45).fillEllipse(r.x+8,r.y+15,20,6);
  for(const pad of [1,0])rows.forEach((row,j)=>Array.from(row).forEach((v,i)=>{
    if(v!==".")g.fillStyle(pad?0x291b2d:palette[v],taken?.55:1).fillRect(x+i*2-pad,y+j*2-pad,2+pad*2,2+pad*2);
  }));
  if(!taken)g.fillStyle(0xffdb56).fillRect(x+14,y-6,2,9).fillRect(x+11,y-3,8,2)
    .fillStyle(0xffffff).fillRect(x+14,y-3,2,2);
}
