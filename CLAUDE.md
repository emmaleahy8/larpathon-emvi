@AGENTS.md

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
