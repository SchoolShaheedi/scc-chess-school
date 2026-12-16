// BUILD STEP (DECISIONS #150), run by hand:  EG_LINES_BUILD=1 [EG_ONLY=a,b] [EG_OUT=file] npx vitest run test/eg-lines.build.test.ts
// "Play the idea" follows a FIXED line per position, worked out here with a deeper search than a phone can afford (the
// sweep found that Stockfish at depth 14 can shuffle in a won king-and-pawn ending and walk into a draw by repetition).
// The learner's side: Stockfish's top moves at depth 20, never returning to a position already seen (pickGuided); the
// other side: its best move. A line is kept only if it meets the goal (or holds the draw for the set number of moves)
// with no draw by rule. Writes { id: [{ fen, moves }] } to EG_OUT (default src/content/endgame-lines.json, merged).
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { ENDGAMES } from "../src/content/endgames";
import { positionsOf } from "../src/endgames/variants";
import { engineGoalMet } from "../src/chess/rules";
import { pickGuided, posKey } from "../src/endgames/pick";
import { nodeEngine } from "./engine";

const OUT = process.env.EG_OUT ?? "src/content/endgame-lines.json";
const DEPTH = +(process.env.EG_DEPTH ?? 20);
describe.runIf(process.env.EG_LINES_BUILD === "1")("build endgame lines", () => {
  for (const e of ENDGAMES.filter(x => !process.env.EG_ONLY || process.env.EG_ONLY.split(",").includes(x.id))) it(e.id, async () => {
    const eng = await nodeEngine(), lines: { fen: string; moves: string[] }[] = [], fails: string[] = [];
    for (const fen of positionsOf(e)) {
      const g = new Chess(fen), me = g.turn(), moves: string[] = [], seen = new Map<string, number>();
      const stand = () => seen.set(posKey(g.fen()), (seen.get(posKey(g.fen())) ?? 0) + 1); stand();
      const cap = e.ex.goal === "hold" ? e.ex.maxMoves : 60;
      let mine = 0, ok: boolean | null = null;
      while (ok === null) {
        if (g.turn() === me) {
          const p = pickGuided(g.fen(), await eng.candidates(g.fen(), { n: 4, depth: DEPTH }), seen, 100)!;
          const mv = g.move({ from: p.slice(0, 2), to: p.slice(2, 4), promotion: p[4] }); moves.push(p); mine++; stand();
          if (g.isCheckmate()) ok = true;
          else if (g.isGameOver()) ok = e.ex.goal === "hold";
          else if (e.ex.goal !== "hold" && engineGoalMet(g, me, e.ex.goal, mv)) ok = true;
          else if (mine >= cap) ok = e.ex.goal === "hold";
        } else {
          const a = await eng.analyse(g.fen(), { depth: DEPTH });
          g.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] }); moves.push(a.best); stand();
          if (g.isCheckmate()) ok = false;
          else if (g.isGameOver()) ok = e.ex.goal === "hold";
          else if (e.ex.goal === "wipe" && engineGoalMet(g, me, "wipe")) ok = true;
        }
      }
      if (ok) lines.push({ fen, moves }); else fails.push(`${fen} after ${mine}`);
      console.log(`LINE ${e.id} ${ok ? "ok" : "FAIL"} ${mine} ${fen}`);
    }
    const all = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
    all[e.id] = lines;
    writeFileSync(OUT, JSON.stringify(all) + "\n");
    expect(lines.length, `${e.id}: no line kept; ${fails.join("; ")}`).toBeGreaterThan(0);
  }, 3600000);
});
