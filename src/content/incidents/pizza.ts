import type { IncidentTemplate } from "@/lib/types";

const bonus = {
  bonus: "charging everyone an extra 17p on every shared shop for eight months",
  bonus_object: "a jar of coins labelled 'Rounding'",
};
const hobby = {
  secret: "rehearsing a wedding speech for a wedding I'm not invited to",
  secret_object: "a rehearsal diary titled 'To the Happy Couple'",
};

export const pizza: IncidentTemplate = {
  id: "pizza",
  title: "The Missing Pizza",
  intro: "At {{t.start}} your pizza was in the kitchen. You left it alone for one long phone call. By {{t.end}} it was gone, and nobody admits to anything.",
  vars: {
    item: "your pizza",
    place: "kitchen",
    slip: "Anyway, who puts pineapple AND olives on one pizza?",
    slip_proof: "The receipt is here too: pineapple and olives.",
    premise_quote: "{{liar}} ate it. I saw {{liar}} with a slice of pizza at {{t.act}}. Case closed.",
    premise_explained: "A frozen pizza sleeve, hidden under a pillow. {{liar}}'s name is on it, with a cooking timer still set to {{t.act}}.",
    premise_secret: "I was eating my own pizza. A frozen one. I told everybody I'd given up cheese.",
  },
  slipKeyword: "pineapple",
  premise: "eaten",
  objects: { scene: "fridge", hidden: "kitchen_bin", trace: "sink" },
  whatOptions: [
    { id: "eaten", label: "Someone ate it" },
    { id: "dropped", label: "It was dropped and binned" },
    { id: "shared", label: "It was given to a guest" },
    { id: "returned", label: "It was sent back by mistake" },
  ],
  whyOptions: [
    { id: "mixup", label: "An honest mix-up" },
    { id: "hunger", label: "They were hungry and knew it was yours" },
    { id: "revenge", label: "Revenge for the dishes" },
    { id: "accident", label: "A clumsy accident" },
  ],
  solutions: [
    {
      what: "eaten", why: "mixup", archetypes: ["alibi", "guilty_secret", "cover_up", "anonymous_evidence"],
      confession: "All right. I ate the pizza. All of it. Standing up.",
      what_proof: "Eight neatly gnawed crusts, stacked like firewood.",
      why_proof: "The label with your name has soaked off and stuck to the sink. Nobody could have known whose pizza it was.",
    },
    {
      what: "eaten", why: "hunger", archetypes: ["alibi", "guilty_secret", "cover_up", "anonymous_evidence"],
      confession: "I ate it. Eight slices. I counted, out of respect.",
      what_proof: "Eight neatly gnawed crusts, stacked like firewood.",
      why_proof: "A greasy napkin reads: 'I know it's not mine. I'm just so hungry.' Unsigned.",
    },
    {
      what: "dropped", why: "accident", archetypes: ["chain_reaction", "cover_up", "alibi"],
      confession: "I shut the fridge with my hip. The pizza came down. Face first. It made a sound.",
      what_proof: "A pizza-shaped splat, cheese side down, half wiped up. Not one bite taken.",
      why_proof: "A mop, still dripping, and a very sincere note: 'Sorry, floor.' Nobody apologises to a floor on purpose.",
    },
    {
      what: "returned", why: "mixup", archetypes: ["false_premise"],
      confession: "I gave it back to the courier. I thought they'd brought us the wrong order.",
      what_proof: "A courier slip: 'One pizza, untouched, collected from the door. Customer very insistent.'",
      why_proof: "The original order form, smudged by water. The name on it now looks like the neighbours'.",
    },
  ],
  outcomes: {
    private_chat: "You talk to {{culprit}} alone. There is an apology, a replacement pizza and a label maker. The house is calm.",
    group_chat: "You post the full case file to the group chat. {{culprit}} leaves the group. {{witness}} adds them back with a heart.",
    let_it_go: "You say nothing. Two days later there is a pizza in the fridge with your name on it, underlined twice.",
  },
  approved: {
    alibi: [{ solution: 1, details: {
      ...hobby, ...bonus,
      outing: "losing a pub quiz about cheese",
      outing_proof: "a pub quiz score sheet for two, ranked last",
      fake_outing: "jogging, competitively, against a stranger",
      dropped: "a neon sweatband that says CHAMPION",
      motive: "I saw your name on it. I was starving. I'm not proud of it.",
    } }],
    guilty_secret: [{ solution: 0, details: {
      ...hobby, ...bonus,
      dropped: "a neon sweatband that says CHAMPION",
      offence: "swapping everyone's good milk for the cheap one",
      offence_object: "a logbook titled 'Milk: The Long Game'",
      motive: "There was no name on it. I honestly thought it was the one I'd ordered.",
    } }],
    chain_reaction: [{ solution: 2, details: {
      ...bonus,
      step_a: "moved the pizza on top of the fridge to fit in eleven yoghurts",
      trace_a: "a receipt for eleven yoghurts",
      step_b: "balanced a wok on the pizza to keep it warm",
      trace_b: "a wok with a sticky note saying 'temporary'",
      dropped: "a single novelty slipper shaped like a shark",
      motive: "I didn't know there was a pizza up there. Who keeps a pizza up there?",
    } }],
    cover_up: [{ solution: 0, details: {
      ...bonus,
      remains: "an empty pizza box",
      wrapping: "dinosaur wrapping paper",
      belonging: "a dented protein shaker",
      errand: "warming up my slippers in the microwave",
      motive: "The label had fallen off. I thought it was the one I'd ordered.",
    } }, { solution: 2, details: {
      ...bonus,
      remains: "a stack of sauce-soaked paper towels",
      wrapping: "a map of the night bus network",
      belonging: "a miniature metal trophy",
      errand: "freezing grapes for my pet rock",
      motive: "I was shutting the fridge. I had no idea the box was about to fall.",
    } }],
    false_premise: [{ solution: 3, details: {
      ...bonus,
      ink: "a glitter pen shaped like a flamingo",
      note: "All sorted. You're welcome.",
      watching: "reading a magazine upside down",
      motive: "The name was smudged. I was protecting us from somebody else's pizza.",
    } }],
    anonymous_evidence: [{ solution: 1, details: {
      ...hobby, ...bonus,
      record: "Cheat meal. Tell nobody.",
      mark: "exactly 1,100 calories",
      app: "a calorie tracker called GuiltTrip",
      motive: "I saw your name on it. I was starving. I logged it, so technically I was honest.",
    } }],
  },
};
