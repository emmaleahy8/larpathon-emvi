# Bad Roommates

**Live:** https://badroommates.app

## Devpost: the two sentences

Sharing a home means your food vanishes, everyone says "it wasn't me", and you have to find out what
happened without wrecking the friendship. Bad Roommates turns that into a detective game: you gather
evidence, question four AI roommates, catch the gaps in their stories, then choose how to handle it.

## How it plays

Something of yours is gone, and the house meeting is at 9 PM. Walk around the flat, search it, and ask
your roommates anything in your own words. You have 12 questions, and each one costs ten minutes. When a
quote doesn't match the evidence, put them together and catch the lie. Their story changes and gives you
a new lead. Then you get one accusation: who did it, what happened and why.

A notebook holds your clues, every quote and your suspects. You can connect clues and ask for hints for free.

There are six kinds of case, and the game never says which one you're in. Sometimes the person hiding
evidence isn't the one who did it. Sometimes a witness is honestly wrong. Learning to spot the pattern is
how you get better.

The Daily Case gives everyone the same facts each day, with a streak and a spoiler-free result to share.
Free Play is for "okay, one more".

## How it uses AI

- **Roommates:** they answer free-text questions in character, and react when you catch them out.
- **New cases:** in Free Play the AI writes the incident, the physical evidence and the excuses.
- **Judging:** you type what happened and why in your own words, and the AI decides if it's close enough.

The AI doesn't decide the truth. Code picks the logic puzzle, the roles and the solution before the AI
writes anything, and checks the story before it can be played. A story that fails is replaced by a
hand-written case. Those checks cover structure and logic links, not whether every sentence is convincing.

A roommate's AI is only given what that roommate is allowed to say at that moment, so you can't talk it
into revealing a locked secret. A reply that makes up a time is thrown away.

## AI models used

- **Google Gemini 3.5 Flash-Lite:** case writing, roommate dialogue and judging answers
- **OpenAI gpt-oss-20b on Groq:** automatic backup
- If both are unavailable, hand-written cases, scripted replies and word matching keep the game playable
- **Claude Code** was used to plan and build the project

Both game models are used on free API tiers.

## Built with

Next.js, TypeScript, Phaser, React, Tailwind, shadcn/ui, Zustand, Vercel AI SDK, Vercel, Name.com

## What's next

More AI-written cases passing our checks, more kinds of puzzle, and roommates who remember past cases.
