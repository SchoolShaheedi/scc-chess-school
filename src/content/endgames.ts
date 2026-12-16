// Learn all the endgames (DECISIONS #148): every important endgame, in six groups, each taught like the checkmates
// (#137): see it, watch the computer play it, play it yourself (win it, or hold the draw) against full-strength
// Stockfish, then review it later. An endgame has the Endgame ladder's shape (src/content/ladder.ts: 2-3 slides and an
// "engineVs" position), so the ladder's rungs are reused here as they are, and the same TRUTH RULE holds: every position
// and its claim is proved by Stockfish in test/endgames.test.ts (ENDGAME_PROOF=1). ALL TEXT DRAFT until the user checks it.
export { EG_GROUPS, fromLadder, type EgGroup, type Endgame } from "./endgames/kit";
import type { Endgame } from "./endgames/kit";
import { EG_MATES } from "./endgames/mates";
import { EG_PAWNS } from "./endgames/pawns";
import { EG_ROOKS } from "./endgames/rooks";
import { EG_QUEENS } from "./endgames/queens";
import { EG_MINORS } from "./endgames/minors";
import { EG_DRAWS } from "./endgames/draws";

export const ENDGAMES: Endgame[] = [...EG_MATES, ...EG_PAWNS, ...EG_ROOKS, ...EG_QUEENS, ...EG_MINORS, ...EG_DRAWS];
export const endgameById = (id: string) => ENDGAMES.find(e => e.id === id);
