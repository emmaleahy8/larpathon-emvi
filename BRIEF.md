# LARPATHON Brief

6-hour hackathon, 22 December 2026, 06:15–12:30 GMT (11:45 AM–6:00 PM IST).

## Team
2 people, each running our own Claude Code session on separate branches:
- Emma: backend (AI generation, game logic/state, data, API routes)
- Xavi: frontend (game rendering, controls, menus, HUD, visual polish)

## Theme
Build a game people can't stop playing: a browser game with AI at the heart of it,
that someone would actually open again tomorrow. Not a quiz, not a chatbot. A real
game with places to explore, different modes, and something that makes people go
"ok one more try."

## Full brief (official problem statement, transcribed from the PDF)

### Turn Your Real Problem Into a Playable Game

> **Pick a real problem you face right now in your daily life. Build a playable game
> that shows what the problem feels like and how you actually face, handle, or
> solve it.**

### Example: Morning Traffic (Sricharan's Commute)
Sricharan needs to cross Hyderabad before 9:30 AM, but jams, cutting autos, and
stalled buses block the main road. Instead of just dodging cars, the game turns his
real-life choices into mechanics:

| Game Element | The Problem | How You Solve It |
|---|---|---|
| **The Clock** | Cross a crowded 2D city map before 9:30 AM while traffic piles up. | Balance speed against safety instead of rushing blindly. |
| **Patience Bar** | Getting cut off or stuck at long signals drains patience; zero ends the run. | Take calmer lanes or leave earlier for lighter traffic. |
| **Shortcuts** | Main roads clog quickly with stalled buses and bottlenecks. | Use narrow back lanes to skip signals while dodging obstacles. |
| **Signal Timing** | Junctions lock up when everyone pushes forward at once. | Time your turns cleanly to catch green waves. |

### Other Ideas
Focus while twenty notifications hit your screen, dealing with hostel roommates who
never wash dishes, surviving a tight monthly budget, cooking with three random items
in the fridge, or handling awkward family small talk. Make it real to you.

### What to Submit by 6:00 PM IST
- **Playable game link:** Browser-playable link preferred so judges can play immediately.
- **Public GitHub repo:** Created after 11:45 AM IST on December 22, 2026.
- **90-second demo video:** Show the real problem and how your game mechanics tackle it.
- **Two sentences on Devpost:** Explain the real problem and how your game solves it.

## Rules
- Blank public GitHub repo created after kickoff; no pre-written project code
  (libraries, tools and skills are fine)
- Must be a working, live product, not slides or mockups
- AI must make the game work, not just wrap a basic prompt
- No AI credits: free API tiers only

## Stack (decided)
- Next.js (App Router) + TypeScript, deployed on Vercel at our .app domain (Name.com)
- Phaser for the game itself, inside a Next.js client component
- React + Tailwind + shadcn/ui for menus, HUD overlays and screens; Lucide icons
- AI: Gemini (Google AI Studio free key) via the Vercel AI SDK, called only from
  server-side API routes so keys never reach the browser. Groq as a backup provider.
- Free-tier limits: call AI at key moments (e.g. generating a run, level, character
  or event), never per frame or keypress. Use structured JSON output, cache results,
  and fall back to Groq, then to pre-written content, if a call fails or is rate-limited.
- Supabase only if the idea needs it (leaderboards, daily challenges, saved runs)
- Public repo: all secrets in .env.local and Vercel env vars, never in code

## Submission (Devpost, hard deadline 12:30 GMT)
Public GitHub repo, live demo link on our .app domain, a 90-second video of the
game working in real time, and a project description including the AI models used.
