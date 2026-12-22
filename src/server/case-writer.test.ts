import { expect, test, vi } from "vitest";
import { archetypes } from "@/content/archetypes";
import { approvedSpec, createDailyCase, createFreeCase } from "./engine";
import { writeDailyCase, writeFreeCase } from "./case-writer";
import { incidentDraft, compileIncident } from "./generated-incident";
import { candidates } from "./deduction";
import { seededRandom } from "./random";
import { shortestSolution } from "./solver";

type Draft = ReturnType<typeof incidentDraft>["brief"];
const decode = (prompt:string):Draft[] => JSON.parse(prompt).drafts;
function reply(d: Draft, item="your shampoo") {
  const actions = ["Spilled it","Replaced it","Diluted it","Borrowed it"];
  const motives = ["Save money","Enter a contest","Help a friend","Clean a stain"];
  const details = Object.fromEntries(d.slots.map((s,i)=>[s.id,"prop number "+i]));
  details.motive = "I wanted to "+motives[d.motive].toLowerCase()+".";
  return {choice:d.id,story:{
    title:"The Big Squeeze",item,details,revelation:"The fourth floor has been getting complimentary toiletries for a month.",
    before:item+" was full.",after:"The bottle was empty.",
    actions,motives,confession:"I "+actions[d.action].toLowerCase()+".",
    observations:["A wet label.","A loose cap.","A scribbled receipt.","An open notebook."],
    privateChat:"You agree to replace it.",groupChat:"The house gets separate shelves.",ignore:"The bottle stays empty.",
    ...(d.id==="guilty_secret"?{slip:{word:"juniper",quote:"I hate juniper.",proof:"The inner seal says juniper."}}:{}),
    ...(d.id==="false_premise"?{decoy:{sighting:"with a similar bottle.",correction:"Different serial.",explanation:"I was using my own."}}:{}),
  }};
}

test("one provider request can generate a new playable incident for each pattern",async()=>{
  const seen=new Set<string>();
  for(let n=0;n<60 && seen.size<6;n++){
    const seed="case"+n;
    const writer=vi.fn(async ({prompt}:{prompt:string})=>{
      const drafts=decode(prompt);
      expect(drafts).toHaveLength(3);
      expect(prompt).not.toContain("The Missing Pizza");
      return reply(drafts.find(d=>!seen.has(d.id))??drafts[0]);
    });
    const {secret,detailsSource}=await writeFreeCase({recent:[]},seed,writer);
    expect(writer).toHaveBeenCalledTimes(1);
    expect(detailsSource).toBe("generated");
    expect(secret.incidentId).toBe("new_yourshampoo");
    expect(secret.public.title).toBe("The Big Squeeze");
    expect(secret.summary).toContain("complimentary toiletries");
    expect(JSON.stringify(secret.public)).not.toMatch(/Possible actions|Possible motives|complimentary toiletries/);
    expect(JSON.stringify(secret.public)).not.toMatch(/brokenBy|stages|solution|shortlists|limits/);
    const steps=shortestSolution(secret);
    expect(steps).not.toBeNull();
    expect(steps!).toBeLessThanOrEqual(12);
    for (const id of ["k_extra_what","k_extra_why"]) expect(shortestSolution(secret,id)).not.toBeNull();
    seen.add(secret.archetypeId);
  }
  expect(seen.size).toBe(6);
});

test("two independent observations per axis are necessary before confession",()=>{
  for(const a of archetypes){
    const base=approvedSpec(a.id,"pizza",seededRandom("base"));
    const actors=new Set();
    for(let n=0;n<50;n++){
      const draft=incidentDraft(base,String(n));
      const result=compileIncident(draft,reply(draft.brief).story,{caseId:String(n),mode:"free",dateKey:null},[]);
      expect(result).not.toBeNull();
      const {spec,secret}=result!;
      actors.add(secret.solution.who);
      expect(secret.public.intro).toContain(draft.brief.narrative.stakes);
      if(n<8) expect(shortestSolution(secret)).toBeLessThanOrEqual(12);
      const known=new Set([...secret.public.clues,...secret.claims].map(c=>c.id));
      for(const id of secret.stages[secret.solution.who].at(-1)!.claimIds)known.delete(id);
      expect(candidates(spec,secret.public,known)).toEqual([secret.solution]);
      for(const id of Object.keys(spec.limits!)){
        known.delete(id);
        expect(candidates(spec,secret.public,known).length).toBeGreaterThan(1);
        known.add(id);
      }
    }
    expect(actors.size).toBe(4);
  }
});

test("different invented subjects share the seeded graph without altering the solution",async()=>{
  const run=(item:string)=>writeFreeCase({recent:[]},"repeat",async({prompt})=>reply(decode(prompt)[2],item));
  const a=await run("your paint"), b=await run("your honey");
  expect(a.secret.incidentId).not.toEqual(b.secret.incidentId);
  expect(a.secret.solution).toEqual(b.secret.solution);
  expect(a.secret.claims.map(c=>c.brokenBy)).toEqual(b.secret.claims.map(c=>c.brokenBy));
});

test("invalid responses fall back as a whole, including duplicate labels and injected solutions",async()=>{
  for(const bad of [{item:"your pizza"},{before:"{{culprit}}"},{title:"Arjun"},{details:{}},
    {revelation:""},{title:"Cleo"},{title:"Dina"},{title:"André"},{title:"Ben"},
    {actions:["Ate it","ate it!","hid it","sold it"]},{motives:["only one"]},{solution:1},{observations:[]}]){
    const result=await writeFreeCase({recent:[]},"invalid",async({prompt})=>{
      const r=reply(decode(prompt)[0]);
      return {...r,story:{...r.story,...bad}};
    });
    expect(result.detailsSource).toBe("approved");
    expect(result.secret).toEqual(createFreeCase({recent:[]},"invalid"));
  }
});

test("recent incidents and both recent archetypes are excluded",async()=>{
  const result=await writeFreeCase({recent:[{archetypeId:"alibi",incidentId:"new_yourshampoo"},
    {archetypeId:"cover_up",incidentId:"pizza"}]},"recent",async({prompt})=>{
    const drafts=decode(prompt);
    return reply(drafts[0]);
  });
  expect(result.detailsSource).toBe("approved");
  expect(["alibi","cover_up"]).not.toContain(result.secret.archetypeId);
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
