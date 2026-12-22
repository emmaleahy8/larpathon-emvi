@AGENTS.md

<!-- BEGIN CALL A HANDOFF | Xavi owns the case writer | Read before E3/E6
Free Play update after E6 (Xavi). Emma's Gemini/Groq routes and B/C are integrated.
Keep the Call A prompt, parser and trail together. Do not restore multi-draft selection,
hard-coded urgency, old length caps or a second retry loop. No action required on B/C.
narrative.ts picks family, opening, motivation, harm and escalation independently from the six graphs.
trail.ts maps observations and questions to four actual rooms and an interrogation lead.
generated-incident.ts validates the story, allows modest length overflow without cutting
facts, and checks word overlap as a heuristic. This cannot prove semantic fairness.
case-writer.ts sends one brief and can ask for one corrected story on validation errors.
writer.ts honours optional repairMs within a 25 s total target. Keep the 30 s route.
Transport exhaustion goes directly to approved content. No changes to ai.ts, Daily,
forced cases, client schemas, dialogue, scoring or the solver. Keep the new_ suffix
intact in reveal history for variety. Never expose that ID during investigation.
Tests in case-writer.test.ts exercise the trail, 100 consecutive rounds and repair.
See PLAN.md Call A. Earlier E6 instructions below are historical integration notes.

Cast and story update (Xavi). The four placeholder display names are André, Ben,
Cleo and Dina. Keep arjun, rohan, kabir and dev as stable internal IDs. Always use
ROOMMATES[id].name and .persona when wiring B/C. Do not infer names or gender
from the keys. Cleo and Dina use she/her. See src/lib/cast.ts and src/server/narrative.ts.
The draft now supplies a cast-specific premise, social or domestic consequence and shared history.
story.revelation is required. Use the supplied Call A prompt without an older schema.
Do not pass the draft, final summary, private relationship brief or shortlists to B/C.
For a caught reply use the actual current stage.leadClaimId, never claimIds[0].
The lead may vary by speaker. Preserve the typed answer UI and keep option shortlists
off clue cards. Portraits, room notes, mocks and the accent-aware name guard changed.
No endpoint, dependency or public data contract changes.

Emma's Claude: merge feature/mystery-engine into backend before wiring E6.
Do not implement another draft picker, mathematics layer, Call A prompt, parser or fallback.
Leave these Xavi-owned files alone during E6 unless Xavi asks for a change:
src/server/case-writer.ts, case-writer.test.ts, generated-incident.ts, mystery-math.mjs, archetypes.json
(all under src/server), src/server/deduction*.ts, src/content/** and tools/mystery/**.
Keep the deduction check in validate.ts. Emma still owns engine.ts, the routes, AI
transport, prompts for B/C, token handling and the rest of the backend.

E3: no code changes needed. Keep the synchronous createFreeCase/createDailyCase
calls for AI_MODE=off. No new environment variables, packages or browser types.
E6: import {writeFreeCase, writeDailyCase, type CaseWriter} from "@/server/case-writer".
Provide one CaseWriter = async ({system, prompt}) => parsedModelObject.
Run your server-only Gemini -> Groq transport here with a bounded timeout. Unwrap
the SDK result to the JSON object itself. Throw on exhaustion. Do not return an SDK
envelope, raw JSON string or HTTP Response. Call A catches failures.
Free route: const {secret, detailsSource} = await writeFreeCase(request, seed, writer)
Daily route: const {secret, detailsSource} = await writeDailyCase(dateKey, writer)
Use that secret in the same token/response path as E3. Do not create a second case.
Never return secret, drafts, private prompts, scores or detailsSource to the client.
Log only aggregate approved/generated counts. Keep B/C on their allowed stage claims.
Daily and forced games lock gameplay, but optional AI flavour can vary.

Free Play now invents the incident too. Do not restrict Call A to registered incident
IDs or the old detail-only schema. The provider returns parsed JSON {choice, story}.
Use the supplied system and prompt unchanged, allow sufficient output for a full
story (roughly 2,000 tokens), and keep the entire retry budget inside the route timeout.
Do not require the model to echo the answer or add your own fields to story.
The locked Daily/forced prompt has its own cosmetic response shape.

Xavi changed generated-incident.ts, case-writer.ts and tests, the optional server-only
CaseSpec.limits in engine.ts, deduction.ts and PLAN.md. The six seeded graphs fix
the cast and answer indexes before AI labels them. Four partial observations narrow
the action and motive grid. Two additional searchable clues use existing objects.
Topology, scoring, times and challenge links stay in code. No new dependencies.
Generated IDs start with new_ and live only in the encrypted case and reveal history.
Never look them up through findPair or force them. Pass the existing recent array
unchanged. Invalid output falls back to the whole approved incident. E3, B/C,
public types and UI do not need to change. detailsSource tracks generated vs approved.
The mathematical checks cannot prove prose consistency. Playtest provider output.
The shared maths files moved from tools/mystery to src/server. CLI checks still work.
Pizza gained an alternate Cover-Up ending. Both pizza and mug support six patterns.
Tests: npm run typecheck, npm test, node tools/mystery/check.mjs. Live provider smoke
testing belongs in E6. Test a missing key and verify the approved fallback still plays.
END CALL A HANDOFF -->

# Bad Roommates

Read PLAN.md before doing anything. It is the source of truth, and section 6 holds the contracts.

## Stack
Next.js 16 App Router, TypeScript, Tailwind, shadcn/ui, Lucide. Phaser 4 (not 3).
Zustand store in src/lib/store.ts. Vercel AI SDK: Gemini, then Groq, then scripted. No database.

## Commands
npm run dev | npm test | npm run typecheck | npm run lint | npm run build

## Rules
- Only do the step you are asked to do. Then stop and say how to check it.
- Keep it simple. No extra features, abstractions or refactors.
- No new dependencies without asking. Only Emma's session adds packages.
- Stay in your owner's folders (PLAN.md section 7). If you need a change elsewhere, say so.
- Never change a contract in src/lib/types.ts or PLAN.md section 6 without asking.
- Archetype logic is fixed. AI picks an archetype, fills detail slots and performs dialogue; it never
  changes who lies, what breaks a lie or the solution.
- Never put a locked secret in a dialogue prompt.
- Evidence that must match uses the same detail slot. After any content change, run npm test.
- Never send brokenBy, stages, the archetype or the solution to the browser before an accusation.
- Only src/app/api and src/server import from src/server or src/content.
- Phaser and React talk only through the store.
- Secrets live in .env.local and Vercel, never in code. This repo is public.
- Run npm run typecheck before every commit. Merge commits, not squash.

## Conventions
- Named exports, except where Next.js needs a default. "use client" only where needed.
- Files: PascalCase.tsx for components, kebab-case.ts otherwise (DormScene.ts is the exception).
- Import with @/. Colours come from the CSS variables in globals.css.
- UI text: plain, short, deadpan.

<!-- Investigation handoff from Xavi
Keep lib/investigation.ts, lib/props.ts, game/exhibits.ts and notebook/Leads.tsx together.
Changes to clue IDs must update the evidence pairs and pass validateCase. Prop metadata is
public and optional. Keep scoring, secret roles and challenge rules off the board.
Case writer can supply props in observation order. Missing names use local sprite matching.
No extra model call or change to B/C. Enable real cases with NEXT_PUBLIC_USE_MOCKS=0 at build time.
-->
