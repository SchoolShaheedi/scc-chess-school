// The Stockfish proof of an endgame position (the Endgame ladder's TRUTH RULE), shared by test/ladder.test.ts and
// test/endgames.test.ts: the claim at depth 26, a real task (some first moves spoil it), and a full self-play at the app's
// depth exactly as the app's runner plays it. Throws (via expect) on any failure.
import { Chess } from "chess.js";
import { expect } from "vitest";
import { asNumber } from "../src/engine/uci";
import { engineGoalMet, SLIP } from "../src/chess/rules";
import type { Rung } from "../src/content/ladder";
import { nodeEngine } from "./engine";

export async function proveRung(r: Rung): Promise<void> {
    const e = await nodeEngine(), ex = r.ex, depth = ex.depth ?? 14;
    const slip = ex.slip ?? SLIP[ex.goal];
    const me = new Chess(ex.fen).turn();
    const log: string[] = [];

    // 1. the claim, at depth 26, from the learner's side
    const start = await e.analyse(ex.fen, { depth: 26 });
    const s0 = asNumber(start.score);
    if (r.claim === "win") expect(s0, `${r.id}: a win must score clearly winning at depth 26`).toBeGreaterThanOrEqual(300);
    else expect(Math.abs(s0), `${r.id}: a draw must score level at depth 26`).toBeLessThanOrEqual(60);
    log.push(`depth-26 score ${s0}`);

    // 2. the task is real: some legal first moves throw the result away (measured at depth 16, the learner's view)
    const g0 = new Chess(ex.fen);
    const cands = await e.candidates(ex.fen, { n: g0.moves().length, depth: 16 });
    const bad = cands.filter(c => asNumber(c.score) < slip);
    const good = cands.length - bad.length;
    expect(bad.length, `${r.id}: no first move spoils it, the task is not real`).toBeGreaterThan(0);
    log.push(`first moves: ${good} keep it, ${bad.length} spoil it (of ${cands.length})`);

    // 3. played out exactly as the app's runner does (src/lesson/exercises.ts runEngineVs), both sides full-strength at the app depth
    const g = new Chess(ex.fen);
    let moves = 0, outcome = "", min = Infinity;
    while (!outcome) {
      const a = await e.analyse(g.fen(), { depth });
      const mv = g.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] }); moves++;
      if (g.isCheckmate()) { outcome = "checkmate"; break; }
      const b = await e.analyse(g.fen(), { depth });
      const mine = g.isGameOver() ? (g.isDraw() ? 0 : 99999) : -asNumber(b.score);
      min = Math.min(min, mine);
      if (g.isGameOver()) { outcome = ex.goal === "hold" ? "held (draw by rule)" : "FAIL: ended without the win"; break; }
      if (ex.goal !== "hold" && mine < slip) { outcome = `FAIL: slip ${mine} at move ${moves}`; break; }
      if (ex.goal === "hold" && mine < slip) { outcome = `FAIL: slip ${mine} at move ${moves}`; break; }
      if (ex.goal !== "hold" && engineGoalMet(g, me, ex.goal, mv)) { outcome = mv.promotion ? "promoted" : "wiped"; break; }
      if (ex.goal === "hold" && moves >= ex.maxMoves) { outcome = "held"; break; }
      if (moves >= ex.maxMoves) { outcome = `FAIL: out of moves (${moves})`; break; }
      const r2 = g.move({ from: b.best.slice(0, 2), to: b.best.slice(2, 4), promotion: b.best[4] });
      if (g.isCheckmate()) { outcome = "FAIL: mated"; break; }
      if (g.isGameOver()) { outcome = ex.goal === "hold" ? "held (draw by rule)" : "FAIL: ended without the win"; break; }
      if (ex.goal === "wipe" && engineGoalMet(g, me, "wipe", r2)) { outcome = "wiped"; break; }
    }
    log.push(`self-play (depth ${depth}): ${outcome} in ${moves} of ${ex.maxMoves} moves, lowest eval ${min === Infinity ? "-" : min}`);
    console.log(`PROOF ${r.id} [${r.claim}] ${ex.fen}\n   ${log.join("\n   ")}`);
    expect(outcome.startsWith("FAIL"), `${r.id}: ${outcome}`).toBe(false);
}
