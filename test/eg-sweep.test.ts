// SWEEP (DECISIONS #150), run by hand:  EG_SWEEP=1 npx vitest run test/eg-sweep.test.ts
// Plays every endgame's five "Play the idea" positions the way the app's guided runner does (the learner plays Stockfish's
// best move at depth 14, the other side answers with its best), and records how many learner moves each needs to meet
// the goal (or, for a draw, whether it holds). Writes src/content/endgame-limits.json: { id: most moves needed }.
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { ENDGAMES } from "../src/content/endgames";
import { positionsOf } from "../src/endgames/variants";
import { engineGoalMet } from "../src/chess/rules";
import { nodeEngine } from "./engine";
import { pickGuided, posKey } from "../src/endgames/pick";

const OUT = "src/content/endgame-limits.json";
describe.runIf(process.env.EG_SWEEP === "1")("endgame sweep", () => {
  const limits: Record<string, number> = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
  if (!process.env.EG_ONLY) for (const k of Object.keys(limits)) delete limits[k];
  const bad: string[] = [];
  for (const e of ENDGAMES.filter(x => !process.env.EG_ONLY || process.env.EG_ONLY.split(",").includes(x.id))) it(e.id, async () => {
    const eng = await nodeEngine();
    let most = 0;
    for (const fen of positionsOf(e)) {
      const g = new Chess(fen), me = g.turn(), cap = e.ex.maxMoves * 3;
      let moves = 0, result = "";
      const seen = new Map<string, number>(), stand = () => seen.set(posKey(g.fen()), (seen.get(posKey(g.fen())) ?? 0) + 1); stand();
      while (!result) {
        if (g.turn() === me) {
          const pick = pickGuided(g.fen(), await eng.candidates(g.fen(), { n: 3, depth: 14 }), seen)!;
          const mv = g.move({ from: pick.slice(0, 2), to: pick.slice(2, 4), promotion: pick[4] }); moves++; stand();
          if (g.isCheckmate()) { result = "mate"; break; }
          if (g.isGameOver()) { result = e.ex.goal === "hold" ? "held" : "FAIL drawn"; break; }
          if (e.ex.goal !== "hold" && engineGoalMet(g, me, e.ex.goal, mv)) { result = "goal"; break; }
          if (e.ex.goal === "hold" && moves >= e.ex.maxMoves) { result = "held"; break; }
          if (moves >= cap) { result = "FAIL too long"; break; }
        } else {
          const a = await eng.analyse(g.fen(), { depth: 14 });
          g.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] }); stand();
          if (g.isCheckmate()) { result = "FAIL mated"; break; }
          if (g.isGameOver()) { result = e.ex.goal === "hold" ? "held" : "FAIL drawn"; break; }
          if (e.ex.goal === "wipe" && engineGoalMet(g, me, "wipe")) { result = "goal"; break; }
        }
      }
      if (result.startsWith("FAIL")) bad.push(`${e.id} ${fen}: ${result} after ${moves}`);
      most = Math.max(most, moves);
      console.log(`SWEEP ${e.id} ${result} ${moves}/${e.ex.maxMoves} ${fen}`);
    }
    limits[e.id] = most;
    writeFileSync(OUT, JSON.stringify(limits, null, 1) + "\n");
    expect(bad.filter(b => b.startsWith(e.id + " ")), bad.join("\n")).toEqual([]);
  }, 900000);
});
