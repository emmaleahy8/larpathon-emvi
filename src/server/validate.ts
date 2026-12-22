import { investigation } from "@/lib/investigation";
import { candidates } from "./deduction";
import { bonusSecret } from "@/content/archetypes";
import { ROOMMATES, OBJECTS } from "@/lib/constants";
import type { Claim, EvidenceRef, SecretCase, TemplateClaim, TemplateClue } from "@/lib/types";
import type { CaseSpec } from "./engine";

/**
 * Everything that can be reached by searching and questioning, ignoring the action limit.
 * `without` is a clue the player misses; null means they find no clues at all.
 */
export function reachable(secret: SecretCase, without: string | null | undefined): Set<string> {
  const known = new Set(
    without === null ? [] : secret.public.clues.map((clue) => clue.id).filter((id) => id !== without),
  );
  const speakers = Object.keys(secret.stages) as (keyof SecretCase["stages"])[];
  const stage = Object.fromEntries(speakers.map((id) => [id, 0])) as Record<keyof SecretCase["stages"], number>;
  const lieBreaks = (claim: Claim | undefined) =>
    claim?.brokenBy?.some((list) => list.every((item) => known.has(item.id)));

  let changed = true;
  while (changed) {
    changed = false;
    for (const id of speakers) {
      const current = secret.stages[id][stage[id]];
      // A slip comes out after the lie, so it is reachable whenever the lie is.
      for (const claimId of [...current.claimIds, ...(current.slipId ? [current.slipId] : [])]) {
        if (!known.has(claimId)) {
          known.add(claimId);
          changed = true;
        }
      }
      if (current.lieId && lieBreaks(secret.claims.find((claim) => claim.id === current.lieId))) {
        stage[id] += 1;
        changed = true;
      }
    }
  }
  return known;
}

/** Returns the rules from PLAN.md 6.5 that a built case breaks. Empty means playable. */
export function validateCase(secret: SecretCase, spec: CaseSpec): string[] {
  const problems: string[] = [];
  const check = (ok: unknown, problem: string) => {
    if (!ok) problems.push(problem);
  };
  const { archetype, incident, casting, bonus } = spec;
  const { clues, whatOptions, whyOptions } = secret.public;
  const clueIds = clues.map((clue) => clue.id);
  const claimIds = secret.claims.map((claim) => claim.id);
  const ids = [...clueIds, ...claimIds];
  const exists = (item: EvidenceRef) => (item.kind === "clue" ? clueIds : claimIds).includes(item.id);

  const pairs = investigation(clues);
  const covered = new Set(pairs.flatMap(([a,b])=>[a,b]));
  check(pairs.length >= 2 && pairs.every(([a,b])=>a!==b && clueIds.includes(a) && clueIds.includes(b)), "invalid investigation trail");
  check(clueIds.every(id=>covered.has(id) || (id==="k_bonus" && bonus)), "disconnected evidence");
  if (spec.limits) {
    const loose = clues.filter(c=>c.prop);
    check(loose.length===4 && new Set(loose.map(c=>OBJECTS[c.objectId].roomId)).size===4,"missing prop location");
  }

  // 1, 2: placeholders, ids, clues.
  check(!JSON.stringify(secret).includes("{{"), "unresolved placeholder");
  check(new Set(ids).size === ids.length, "duplicate id");
  check(new Set(clues.map((clue) => clue.objectId)).size === clues.length, "two clues on one object");
  const culpritName = ROOMMATES[casting.culprit].name;
  check(clues.every((clue) => !`${clue.title} ${clue.text}`.includes(culpritName)), "a clue names the culprit");

  // 3, 9, 11: lies and stages.
  const breakable = secret.claims.filter((claim) => claim.brokenBy);
  check(breakable.length >= 2 && breakable.length <= 5, "needs 2 to 5 breakable claims");
  for (const [speaker, stages] of Object.entries(secret.stages)) {
    stages.forEach((stage, index) => {
      const label = `${speaker} stage ${index}`;
      const own = [...stage.claimIds, ...(stage.slipId ? [stage.slipId] : [])];
      check(
        own.every((id) => secret.claims.find((claim) => claim.id === id)?.speaker === speaker),
        `${label} uses another roommate's claim`,
      );
      const lies = stage.claimIds.filter((id) => breakable.some((claim) => claim.id === id));
      const isFinal = index === stages.length - 1;
      check(isFinal ? !stage.lieId && !lies.length : lies.length === 1 && stage.lieId === lies[0], `${label} has the wrong lies`);
      if (stage.lieId) check(stage.claimIds[0] === stage.lieId, `${label} doesn't lead with its lie`);
      if (index > 0) {
        check(stage.leadClaimId && stage.claimIds.includes(stage.leadClaimId), `${label} has no lead claim`);
        check(stage.breakLine, `${label} has no break line`);
      }
    });
  }
  check(breakable.every((claim) => claim.brokenBy!.every((list) => list.length <= 2 && list.every(exists))), "bad breaking list");

  // 4: no single clue breaks the culprit, whose first lie has 3 ways in, 2 of them separate.
  const culpritLies = breakable.filter((claim) => claim.speaker === casting.culprit);
  check(
    culpritLies.every((claim) => claim.brokenBy!.every((list) => !(list.length === 1 && list[0].kind === "clue"))),
    "one clue breaks a culprit lie",
  );
  const first = secret.claims.find((claim) => claim.id === secret.stages[casting.culprit][0].lieId)?.brokenBy ?? [];
  check(first.length >= 3, "culprit's first lie has fewer than 3 ways in");
  check(
    first.some((a) => first.some((b) => a !== b && !a.some((x) => b.some((y) => x.id === y.id)))),
    "culprit's first lie has no 2 separate ways in",
  );

  // 5, 6: one answer, and no shortcut to it.
  const confession = secret.stages[casting.culprit].at(-1)!.claimIds;
  const templates: (TemplateClue | TemplateClaim)[] = [
    ...archetype.clues, ...archetype.claims,
    ...(bonus ? [bonusSecret.clue, ...bonusSecret.claims] : []),
  ];
  const known = reachable(secret, undefined);
  const evidence = templates.filter((item) => known.has(item.id) && !confession.includes(item.id));
  check(new Set(evidence.flatMap((item) => item.rulesOut ?? [])).size === 3, "can't rule out all three innocents");
  check(evidence.some((item) => item.proves?.includes("what")), "nothing proves what happened");
  check(evidence.some((item) => item.proves?.includes("why")), "nothing proves why");
  check(evidence.every((item) => (item.rulesOut?.length ?? 0) < 3), "one item rules out everybody");
  check(
    templates.every((item) => !("brokenBy" in item && item.brokenBy) || (!item.rulesOut && !item.proves)),
    "a lie is used to prove something",
  );

  const remaining = candidates(spec, secret.public, new Set(evidence.map((item) => item.id)));
  check(remaining.length === 1, "pre-confession evidence must admit exactly one answer");
  check(remaining.some(({ who, what, why }) =>
    who === secret.solution.who && what === secret.solution.what && why === secret.solution.why
  ), "evidence contradicts the scoring key");

  // 7, 8: forgiving, but searching matters.
  check(confession.every((id) => known.has(id)), "the confession can't be reached");
  for (const clueId of clueIds) {
    check(confession.every((id) => reachable(secret, clueId).has(id)), `unsolvable without ${clueId}`);
  }
  check(!confession.some((id) => reachable(secret, null).has(id)), "solvable without searching");

  // 10: the incident's answer.
  const solved = incident.solutions[spec.solution];
  check(whatOptions.some((option) => option.id === solved.what), "what isn't an option");
  check(whyOptions.some((option) => option.id === solved.why), "why isn't an option");
  check(solved.archetypes.includes(archetype.id), "solution doesn't suit this archetype");
  check(archetype.id !== "false_premise" || solved.what !== incident.premise, "False Premise matches the premise");
  check(secret.proofs.every((list) => list.length <= 3 && list.every(exists)), "bad proof");

  return problems;
}
