import { alibi } from "./alibi";
import { anonymousEvidence } from "./anonymous-evidence";
import { chainReaction } from "./chain-reaction";
import { coverUp } from "./cover-up";
import { falsePremise } from "./false-premise";
import { guiltySecret } from "./guilty-secret";

export { bonusSecret } from "./bonus";

/** In the order of the table in PLAN.md 6.5. The Daily Case rotation depends on it. */
export const archetypes = [alibi, guiltySecret, chainReaction, coverUp, falsePremise, anonymousEvidence];
