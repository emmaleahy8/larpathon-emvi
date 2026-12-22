import type {Clue} from "@/lib/types";

// Match the actual exhibit before looking at the rest of the observation.
const shapes: [RegExp,string][]=[
  [/receipt|invoice|bill|docket|counterfoil|ticket|slip|voucher/,"receipt"],
  [/camera|photo|snapshot|picture|polaroid|printout/,"photo"],
  [/diary|book|ledger|journal|calendar|manual|folder|chart|register/,"book"],
  [/bottle|jar|flask|shampoo|spray|detergent|vial|shaker/,"bottle"],
  [/phone|screen|tablet|text message|recording|recorder/,"phone"],
  [/key|lock|padlock/,"key"],
  [/shirt|towel|sock|fabric|cloth|apron|bib|robe|uniform|jersey/,"shirt"],
  [/pizza|crust|slice|cheese/,"slice"],
  [/mug|cup|ceramic|shard|coffee/,"cup"],
  [/box|parcel|package|packet|bag|carton|sack/,"box"],
  [/letter|envelope|invitation|card|mail/,"mail"],
];
export function dressClues(clues:Clue[],names:string[]=[]){
  const slots=["k_what","k_extra_what","k_why","k_extra_why"];
  for(const clue of clues){
    const i=slots.indexOf(clue.id==="k_mark"?"k_what":clue.id);
    if(i<0)continue;
    const observation=clue.text.split(/[.!?]/)[0];
    const name=names[i];
    const match=(text:string)=>shapes.find(([re])=>re.test(text.toLowerCase()));
    const sprite=(name&&match(name)||match(observation))?.[1]??"note";
    clue.prop={name:name||clue.title,sprite};
    if(name)clue.title=name;
  }
}
