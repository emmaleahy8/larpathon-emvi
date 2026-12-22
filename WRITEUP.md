# Bad Roommates

Living in a shared dorm means your food vanishes, the sink fills up, and everyone says "it wasn't me".
Our game turns that into a detective case: search the dorm, question four AI roommates, use evidence to
break their stories, and then decide how to handle it without wrecking the friendship.

## How it plays
You have until the 9 PM house meeting, and every question costs ten minutes. Walk around the dorm,
collect clues, and ask your roommates (André, Ben, Cleo and Dina) anything in your own words. When a quote doesn't match the evidence, put the
two together and catch them lying. You get one accusation: who, what happened, and why.

Clues turn up as objects around the flat. In the notebook you can connect two of them for free, and ask for
hints if you're stuck. Catch someone lying and their face drops, and a stamp slams across the screen.

There are six kinds of case. Sometimes everyone has a guilty secret and only one matters. Sometimes the person hiding
the evidence isn't the one who did it. Sometimes the crime never happened. We never tell you which kind you're in, and learning to spot it is how you improve.

There's a new Daily Case for everyone each day, and Free Play for "okay, one more".

## Why it needs AI
You can ask anything, and each roommate answers in character while protecting their story. When you break a
lie, their story changes and gives you a new lead.

In Free Play, code picks the puzzle and works out its solution, then the AI invents the story around it: the
embarrassing hobbies, the suspicious objects, the terrible excuses. The logic underneath is ours. We designed each kind of puzzle by hand, and code
checks every case before you see it, so the AI can surprise you without breaking the mystery.

A roommate's AI isn't told a secret until you've earned it, so it can't be tricked into giving the answer away.
Automated tests check that every kind of case can be solved, even if you miss a clue, and that only one answer fits.

## AI models used
- Google Gemini 3.5 Flash-Lite: choosing and writing cases, and roommate dialogue
- OpenAI gpt-oss-20b on Groq: automatic backup
- If both are unavailable, pre-written replies keep the game playable
- We used Claude Code to help plan and build the project

## Built with
Next.js, TypeScript, Phaser, React, Tailwind, shadcn/ui, Zustand, Vercel AI SDK, Vercel, Name.com

## What's next
More kinds of puzzle, roommates who remember past cases, and cases based on players' own dorm disasters.
