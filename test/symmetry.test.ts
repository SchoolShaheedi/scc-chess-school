// DECISIONS #149: mirror images of a position keep the result, so a proved position's mirrors are proved too.
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { mapFen, mapSquare, mapUci, SYMS } from "../src/chess/symmetry";
import { ENDGAMES } from "../src/content/endgames";
import { MATES } from "../src/content/mates";

describe("symmetry", () => {
  it("maps squares and moves", () => {
    expect(mapSquare("a1", "mirror")).toBe("h1"); expect(mapSquare("a1", "swap")).toBe("a8"); expect(mapSquare("c2", "both")).toBe("f7");
    expect(mapUci("e7e8q", "swap")).toBe("e2e1q");
  });
  it("refuses the a-h mirror while a castling right is left; swaps the rights with the colours", () => {
    const start = new Chess().fen();
    expect(mapFen(start, "mirror")).toBeNull();
    expect(mapFen(start, "swap")!.split(" ").slice(1, 3)).toEqual(["b", "KQkq"]);
  });
  it("every endgame's mirror images are legal, and their legal moves map one-to-one", () => {
    for (const e of ENDGAMES) for (const s of SYMS) {
      const f = mapFen(e.ex.fen, s)!, g = new Chess(e.ex.fen), h = new Chess(f);
      const a = g.moves({ verbose: true }).map(m => mapUci(m.from + m.to + (m.promotion ?? ""), s)).sort();
      const b = h.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion ?? "")).sort();
      expect(b, `${e.id} ${s}`).toEqual(a);
    }
  });
  it("every checkmate's build-up line replays in its mirror images (where they exist) and still ends in mate", () => {
    for (const m of MATES) for (const s of SYMS) {
      const f = mapFen(m.line.fen, s); if (!f) continue;
      const g = new Chess(f);
      for (const u of m.line.moves) { const v = mapUci(u, s); g.move({ from: v.slice(0, 2), to: v.slice(2, 4), promotion: v[4] }); }
      expect(g.isCheckmate(), `${m.id} ${s}`).toBe(true);
    }
  });
});
