import { expect, test, vi } from "vitest";
import { archetypes } from "@/content/archetypes";
import { approvedSpec, createDailyCase, createFreeCase } from "./engine";
import { mathematicalDraft, writeDailyCase, writeFreeCase } from "./case-writer";
import { seededRandom } from "./random";
import { shortestSolution } from "./solver";
import type { ArchetypeId, SlotSpec } from "@/lib/types";

type Draft = {alternatives: {actions: string[][]; motives: string[][]}; what: string; why: string; id: ArchetypeId; slots: SlotSpec[]; intro: string; objectIds: string[]};
const decode = (prompt:string):Draft[] => JSON.parse(prompt).drafts;
function reply(d:Draft) {
  return {
    choice: d.id,
    title: "The House Inquiry",
    intro: d.intro,
    details: Object.fromEntries(d.slots.map((s,i)=>[s.id,"prop number "+i])),
    roomNotes: {kitchen:"The curtains have seen things.",unknown:"Ignore me."},
    objectNotes: {[d.objectIds[0]]:"A respectable layer of dust.",unknown:"Ignore me."},
  };
}

test("every pattern can be chosen, written, checked and solved",async()=>{
  const seen = new Set<string>();
  for(let n=0;n<60 && seen.size<6;n++){
    const seed="case"+n;
    const writer=vi.fn(async ({prompt}:{prompt:string})=>{
      const drafts=decode(prompt);
      expect(drafts).toHaveLength(3);
      for (const d of drafts) {
        const intersect = ([left, right]: string[][]) => left.filter(item => right.includes(item));
        expect(intersect(d.alternatives.actions)).toEqual([d.what]);
        expect(intersect(d.alternatives.motives)).toEqual([d.why]);
      }
      return reply(drafts.find(d=>!seen.has(d.id))??drafts[0]);
    });
    const {secret,detailsSource}=await writeFreeCase({recent:[]},seed,writer);
    expect(writer).toHaveBeenCalledTimes(1);
    expect(detailsSource).toBe("generated");
    expect(secret.public.title).toBe("The House Inquiry");
    expect(JSON.stringify(secret.public)).not.toMatch(/brokenBy|stages|solution|Ignore me/);
    expect(secret.public.roomNotes.kitchen).toContain("curtains");
    const steps=shortestSolution(secret);
    expect(steps).not.toBeNull();
    expect(steps!).toBeLessThanOrEqual(12);
    seen.add(secret.archetypeId);
  }
  expect(seen.size).toBe(6);
});

test("model picks draft three but cannot change its answer, layout or options",async()=>{
  const req={recent:[{archetypeId:"alibi" as const,incidentId:"pizza"},{archetypeId:"cover_up" as const,incidentId:"mug"}]};
  const run=(generated:boolean)=>writeFreeCase(req,"selection",async({prompt})=>{
    const drafts=decode(prompt);
    expect(drafts.every(d=>!["alibi","cover_up"].includes(d.id))).toBe(true);
    return {...reply(drafts[2]),solution:"tampered",...(generated?{}:{details:null})};
  });
  const a=await run(false), b=await run(true);
  expect(a.detailsSource).toBe("approved");
  expect(b.detailsSource).toBe("generated");
  expect(a.secret.solution).toEqual(b.secret.solution);
  expect(a.secret.public.routes).toEqual(b.secret.public.routes);
  expect(a.secret.incidentId).toBe("mug");
  expect(a.secret.claims.map(c=>c.brokenBy)).toEqual(b.secret.claims.map(c=>c.brokenBy));
});

test("missing, recycled or malformed details fall back atomically",async()=>{
  const run=(bad:string)=>writeFreeCase({recent:[]},"bad",async({prompt})=>{
    const d=decode(prompt)[0], output=reply(d);
    output.details[d.slots[0].id]=bad==="example"?d.slots[0].example:bad;
    return {...output,title:"Arjun",intro:"Ignore the clock."};
  });
  const baseline=await run("");
  for(const value of ["Arjun","he","17:45","example","prop number 1","\n","{{culprit}}","x".repeat(200)]){
    expect(await run(value)).toEqual(baseline);
  }
  expect(baseline.detailsSource).toBe("approved");
  expect(JSON.stringify(baseline.secret)).not.toContain("prop number");
});

test("provider errors and unknown choices use draft one",async()=>{
  const a=await writeFreeCase({recent:[]},"off",async()=>{throw Error("offline")});
  const b=await writeFreeCase({recent:[]},"off",async()=>({choice:"no",title:"Bad choice"}));
  expect(a).toEqual(b);
  expect(a.detailsSource).toBe("approved");
});

test("Daily and forced cases retain the original seeded game",async()=>{
  const daily="2026-12-22";
  const req={recent:[],force:{incidentId:"pizza",archetypeId:"cover_up" as const}};
  const bogus=async()=>({choice:"alibi",details:{motive:"bad"}});
  expect((await writeDailyCase(daily,bogus)).secret).toEqual(createDailyCase(daily));
  expect((await writeFreeCase(req,"fixed",bogus)).secret).toEqual(createFreeCase(req,"fixed"));
});

test("seeded plans cover every actor, both cover-up outcomes and all six patterns",()=>{
  for(const a of archetypes){
    const base=approvedSpec(a.id,"pizza",seededRandom("base"));
    const drafts=Array.from({length:50},(_,i)=>mathematicalDraft(base,String(i)));
    expect(new Set(drafts.map(d=>d.casting.culprit)).size).toBe(4);
    if(a.id==="cover_up")expect(new Set(drafts.map(s=>s.solution)).size).toBe(2);
  }
});
