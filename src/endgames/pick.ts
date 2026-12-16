// Choosing the move "Play the idea" shows (DECISIONS #150): Stockfish's best move, unless it goes back to a position the
// game has already had, in which case its next-best move that keeps the result. Without this, following the shown moves
// could run into a draw by repetition in a won position (the sweep found it in two mirrored positions). Pure; used by the
// app's guided runner and by the sweep (test/eg-sweep.test.ts), so the sweep measures exactly what the app does.
import { Chess } from "chess.js";
import { asNumber, type Candidate } from "../engine/uci";

export const posKey = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

/** `cands` best first, scored for the side to move. `seen` = how often each position (posKey) has stood on the board. */
export function pickGuided(fen: string, cands: Candidate[], seen: Map<string, number>, keep = 150): string | null {
  if (!cands.length) return null;
  const top = asNumber(cands[0].score);
  for (const c of cands) {
    if (asNumber(c.score) < top - keep && c !== cands[0]) break;
    const g = new Chess(fen);
    try { g.move({ from: c.move.slice(0, 2), to: c.move.slice(2, 4), promotion: c.move[4] }); } catch { continue; }
    if (g.isCheckmate()) return c.move;
    if (!(seen.get(posKey(g.fen())) ?? 0)) return c.move;
  }
  return cands[0].move;
}
