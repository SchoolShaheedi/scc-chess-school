// The five positions of "Play the idea" for an endgame (DECISIONS #149): the position, its mirror images (the same
// result by symmetry, src/chess/symmetry.ts) and the extra positions proved by Stockfish (endgame-variants.json, built by
// test/eg-variants.build.test.ts). Different ones only, the original first.
import { mapFen, SYMS } from "../chess/symmetry";
import type { Endgame } from "../content/endgames";
import EXTRA from "../content/endgame-variants.json";
import LINES from "../content/endgame-lines.json";
import type { EngineVsExercise } from "../lesson/types";
import type { GuidedLine } from "./guided";

/** The proved guided lines of an endgame (#150), one per position that has one; the original's first. */
export const linesOf = (e: Endgame): GuidedLine[] => (LINES as Record<string, GuidedLine[]>)[e.id] ?? [];
/** The five lines "Play the idea" plays (repeating from the start if fewer were proved). */
export const ideaLines = (e: Endgame, n = 5): GuidedLine[] => { const l = linesOf(e); return l.length ? Array.from({ length: n }, (_, i) => l[i % l.length]) : []; };

/** The moves allowed in "Play it yourself" and the test (#150): never fewer than the content's own limit, and at least
 *  a third more than the longest proved line of its positions, so a learner who plays well never runs out of moves on a
 *  mirrored position. Draws keep their number (holding that long is the task). */
export function withRoom(e: Endgame, ex: EngineVsExercise): EngineVsExercise {
  if (ex.goal === "hold") return ex;
  const need = Math.max(0, ...linesOf(e).map(l => Math.ceil(l.moves.length / 2)));
  return { ...ex, maxMoves: Math.max(ex.maxMoves, Math.ceil(need * 1.34) + 1) };
}

const key = (f: string) => f.split(" ").slice(0, 2).join(" ");

export function positionsOf(e: Endgame): string[] {
  const out: string[] = [], seen = new Set<string>();
  const add = (f: string | null) => { if (f && !seen.has(key(f))) { seen.add(key(f)); out.push(f); } };
  for (const s of SYMS) add(mapFen(e.ex.fen, s));
  for (const f of (EXTRA as Record<string, string[]>)[e.id] ?? []) add(f);
  return out;
}
/** The five guided positions (repeating from the start if fewer exist). */
export const ideaPositions = (e: Endgame, n = 5) => { const p = positionsOf(e); return Array.from({ length: n }, (_, i) => p[i % p.length]); };
/** The test position: one the learner did not just play "yourself" (the original), when there is one. */
export const testPosition = (e: Endgame, rand: () => number = Math.random) => { const p = positionsOf(e).slice(1); return p.length ? p[Math.floor(rand() * p.length)] : e.ex.fen; };
