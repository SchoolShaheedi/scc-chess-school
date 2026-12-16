import { describe, expect, it } from "vitest";
import { asNumber } from "../src/engine/uci";
import { nodeEngine } from "./engine";

describe("stockfish (node)", () => {
  it("finds mate in one, and scores KQ vs K as winning", async () => {
    const e = await nodeEngine();
    const m = await e.analyse("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", { depth: 8 });
    expect(m.best).toBe("a1a8");
    expect(m.score.mate).toBe(1);
    const kq = await e.analyse("8/8/8/4k3/8/8/8/3QK3 w - - 0 1", { depth: 10 });
    expect(asNumber(kq.score)).toBeGreaterThan(500);
  }, 30000);
});

describe("search time cap (#147)", () => {
  it("a deep search with a movetime stops at the time, not the depth", async () => {
    const e = await nodeEngine();
    const t0 = Date.now();
    const c = await e.candidates("r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", { n: 2, depth: 40, movetime: 800 });
    expect(Date.now() - t0).toBeLessThan(4000);
    expect(c.length).toBeGreaterThan(0);
    const a = await e.analyse("r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", { depth: 40, movetime: 800 });
    expect(a.best).toMatch(/^[a-h][1-8][a-h][1-8]/);
  }, 30000);
});
