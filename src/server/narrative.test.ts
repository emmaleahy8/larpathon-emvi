import { expect, test } from "vitest";
import { cast } from "@/lib/cast";
import { archetypes } from "@/content/archetypes";
import { approvedSpec, ROOMMATE_IDS, ROLES } from "./engine";
import { incidentDraft } from "./generated-incident";
import { personalise, premises, stakes } from "./narrative";
import { seededRandom } from "./random";

test("story follows the cast across six patterns", () => {
  const plots = new Set<string>(), pairs = new Set<string>(), costs = new Set<string>();
  expect(ROOMMATE_IDS.filter(id=>cast[id].gender==="woman")).toHaveLength(2);
  for(const a of archetypes) {
    const base=approvedSpec(a.id,"pizza",seededRandom("base"));
    for(let n=0;n<100;n++) {
      const {casting,brief}=incidentDraft(base,"plot-"+n);
      const story=brief.narrative;
      for(const r of ROLES) expect(story[r].drive).toEqual(cast[casting[r]].drive);
      if(a.id==="false_premise")expect(story.premise).not.toBe("revenge");
      plots.add(story.premise);
      pairs.add(story.relationship);
      costs.add(story.stakes);
    }
  }
  expect(plots.size).toBe(Object.keys(premises).length);
  expect(pairs.size).toBe(6);
  expect(costs.size).toBe(stakes.length);
});

test("different first leads without moving facts between stages",()=>{
  const stage=archetypes.find(a=>a.id==="cover_up")!.stages.liar[1];
  expect(personalise(stage,"kabir").leadClaimId).toBe("c_liar_saw");
  expect(personalise(stage,"rohan").leadClaimId).toBe("c_liar_errand");
  for(const a of archetypes) for(const r of ROLES) for(const s of a.stages[r]) {
    for(const id of ROOMMATE_IDS) {
      const next=personalise(s,id);
      expect(next.claimIds).toEqual(s.claimIds);
      if(next.leadClaimId) expect(next.claimIds).toContain(next.leadClaimId);
      if(s.lieId) expect(next.lieId).toBe(s.lieId);
    }
  }
});
