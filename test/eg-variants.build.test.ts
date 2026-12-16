// BUILD STEP (DECISIONS #149), run by hand, not in the normal suite:
//     EG_VARIANTS_BUILD=1 npx vitest run test/eg-variants.build.test.ts
// "Play the idea" uses five different positions per endgame: the position itself, its mirror images (proved by symmetry,
// src/chess/symmetry.ts), and, where the mirrors give fewer than five different positions, extra positions made by
// shifting every piece one square (left, right, up or down) and kept ONLY if the full Stockfish proof passes
// (test/endgame-proof.ts). Writes src/content/endgame-variants.json: { id: [extra fen, ...] }.
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { ENDGAMES } from "../src/content/endgames";
import { mapFen, SYMS } from "../src/chess/symmetry";
import { proveRung } from "./endgame-proof";

const OUT = "src/content/endgame-variants.json";
const shift = (fen: string, df: number, dr: number): string | null => {
  const [board, ...rest] = fen.split(" ");
  const grid: (string | null)[][] = board.split("/").map(r => [...r].flatMap(c => (/\d/.test(c) ? Array(+c).fill(null) : [c])));
  const out: (string | null)[][] = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = grid[r][f]; if (!p) continue;
    const nr = r - dr, nf = f + df;
    if (nr < 0 || nr > 7 || nf < 0 || nf > 7) return null;
    if (p.toLowerCase() === "p" && (nr === 0 || nr === 7)) return null;
    out[nr][nf] = p;
  }
  const b = out.map(row => { let s = "", n = 0; for (const c of row) { if (c) { if (n) s += n; n = 0; s += c; } else n++; } return s + (n || ""); }).join("/");
  const f2 = [b, rest[0], "-", "-", "0", "1"].join(" ");
  try { const g = new Chess(f2); if (g.isGameOver()) return null;
    const o = new Chess(f2.replace(/ [wb] /, g.turn() === "w" ? " b " : " w ")); if (o.isCheck()) return null; return f2; } catch { return null; }
};

const on = process.env.EG_VARIANTS_BUILD === "1";
describe.runIf(on)("build endgame variants", () => {
  const found: Record<string, string[]> = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
  for (const e of ENDGAMES.filter(x => !process.env.EG_ONLY || process.env.EG_ONLY.split(",").includes(x.id))) it(e.id, async () => {
    const key = (f: string) => f.split(" ").slice(0, 2).join(" ");
    const have = new Set(SYMS.map(s => key(mapFen(e.ex.fen, s)!)));
    const extras = (found[e.id] ?? []).filter(f => !have.has(key(f)));
    for (const f of extras) have.add(key(f));
    // candidates: the endgame's own slide positions (same side to move), then the position shifted by up to 3 files / 2 ranks
    const slides = e.learn.map(x => x.board?.fen).filter((f): f is string => !!f && f.split(" ")[1] === e.ex.fen.split(" ")[1]).map(f => f.split(" ").slice(0, 2).join(" ") + " - - 0 1");
    const shifts: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [3, 0], [-3, 0], [0, 2], [0, -2], [2, 1], [-2, 1]];
    const cands: (string | null)[] = [...slides, ...shifts.map(([df, dr]) => shift(e.ex.fen, df, dr))];
    for (const f of cands) {
      if (have.size >= 5) break;
      if (!f || have.has(key(f))) continue;
      try { new Chess(f); } catch { continue; }
      try { await proveRung({ ...e, ex: { ...e.ex, fen: f } }); extras.push(f); have.add(key(f)); }
      catch { /* not proved: not used */ }
    }
    found[e.id] = extras;
    writeFileSync(OUT, JSON.stringify(found, null, 1) + "\n");
    console.log(`VARIANTS ${e.id}: ${have.size} different positions (${extras.length} proved extra)`);
    expect(true).toBe(true);
  }, 1800000);
});
