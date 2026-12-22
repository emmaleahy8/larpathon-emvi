# Bad Roommates

**Play it: https://badroommates.app** (laptop and keyboard)

Something of yours is gone, four AI roommates all say "it wasn't me", and you have 12 questions to
break their stories. A comic detective game about shared living, built in six hours for LARPATHON.

See [WRITEUP.md](WRITEUP.md) for how it plays and how it uses AI.

## Run it locally

Needs Node.js. Copy `.env.example` to `.env.local` and fill it in:

| Variable | What it's for |
|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini, from Google AI Studio |
| `GROQ_API_KEY` | Groq, the backup |
| `CASE_SECRET` | Any long random string. Encrypts the case so the browser can't read the answer |
| `AI_MODE` | `on` to use AI. Anything else uses hand-written cases and replies |
| `NEXT_PUBLIC_USE_MOCKS` | `0` to use the real API. Read at build time |
| `GEMINI_MODEL`, `GROQ_MODEL` | Optional model overrides |

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Checks

```
npm test
npm run typecheck
npm run lint
npm run build
```

## Built with

Next.js, TypeScript, Phaser 4, React, Tailwind CSS, shadcn/ui, Lucide, Zustand, zod, Vitest,
Vercel AI SDK, Vercel and a .app domain from Name.com.
