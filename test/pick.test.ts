// DECISIONS #150: the shown move never walks back into a position the game has had (no draw by repetition when following it).
import { describe, expect, it } from "vitest";
import { pickGuided, posKey } from "../src/endgames/pick";
import { Chess } from "chess.js";

describe("pickGuided", () => {
  const fen = "8/8/8/4k3/8/8/8/3QK3 w - - 0 1";
  const after = (m: string) => { const g = new Chess(fen); g.move({ from: m.slice(0, 2), to: m.slice(2, 4) }); return posKey(g.fen()); };
  it("shows the best move when it is new", () => {
    expect(pickGuided(fen, [{ move: "d1d3", score: { cp: 900 } }, { move: "e1e2", score: { cp: 890 } }], new Map())).toBe("d1d3");
  });
  it("skips a best move that returns to a position already seen, for one that keeps the result", () => {
    const seen = new Map([[after("d1d3"), 1]]);
    expect(pickGuided(fen, [{ move: "d1d3", score: { cp: 900 } }, { move: "e1e2", score: { cp: 890 } }], seen)).toBe("e1e2");
  });
  it("never gives up the result to avoid a repeat", () => {
    const seen = new Map([[after("d1d3"), 1]]);
    expect(pickGuided(fen, [{ move: "d1d3", score: { cp: 900 } }, { move: "d1d8", score: { cp: 0 } }], seen)).toBe("d1d3");
  });
});
