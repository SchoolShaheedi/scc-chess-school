// Learn all the endgames (DECISIONS #148). The cheap checks always run; the Stockfish proof of every endgame (the ladder's
// TRUTH RULE: the claim at depth 26, a real task, a full self-play at the app's depth) is gated because it takes a while:
//     ENDGAME_PROOF=1 npx vitest run test/endgames.test.ts            (one group: EG_GROUP=pawns)
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { EG_GROUPS, ENDGAMES, endgameById } from "../src/content/endgames";
import { RUNGS } from "../src/content/ladder";
import { emptySaved, merge, savable } from "../src/merge";
import { store } from "../src/store";
import * as P from "../src/endgames/progress";
import { proveRung } from "./endgame-proof";

const PRECOMPOSED = new RegExp("[" + [0x0a33, 0x0a36, 0x0a59, 0x0a5a, 0x0a5b, 0x0a5e].map(c => String.fromCharCode(c)).join("") + "]");
// the app's chess words (DECISIONS glossary): ਖਾਨਾ not ਘਰ, ਰਾਣੀ not ਵਜ਼ੀਰ, never ਕੁਰਬਾਨੀ/ਬਲੀ; stalemate is ਖੜੋਤ
const BANNED = /ਘਰ|ਵਜ਼ੀਰ|ਕੁਰਬਾਨੀ|ਬਲੀ|ਅੜਿੱਕਾ/;

describe("endgames data", () => {
  it("every endgame: a unique id, a known group, both languages, a legal position, the claim matching the goal", () => {
    expect(new Set(ENDGAMES.map(e => e.id)).size).toBe(ENDGAMES.length);
    for (const e of ENDGAMES) {
      expect(endgameById(e.id)).toBe(e);
      expect(EG_GROUPS.some(g => g.group === e.group), `${e.id} group`).toBe(true);
      const g = new Chess(e.ex.fen);
      expect(g.isGameOver(), `${e.id} starts over`).toBe(false);
      const o = new Chess(e.ex.fen.replace(/ [wb] /, g.turn() === "w" ? " b " : " w ").replace(/ - \d+ \d+$/, " - 0 1"));
      expect(o.isCheck(), `${e.id}: the other king is in check`).toBe(false);
      expect(e.learn.length, `${e.id} slides`).toBeGreaterThanOrEqual(2);
      expect(e.learn.length, `${e.id} slides`).toBeLessThanOrEqual(3);
      for (const t of [e.title, e.goal, e.about, e.ex.prompt, e.ex.hint!, ...e.learn.map(s => s.text)]) {
        expect(t?.en?.trim(), `${e.id} en`).toBeTruthy(); expect(t?.pa?.trim(), `${e.id} pa`).toBeTruthy();
        expect(PRECOMPOSED.test(t.pa), `${e.id}: precomposed nukta in "${t.pa}"`).toBe(false);
        expect(/ ।/.test(t.pa), `${e.id}: space before danda`).toBe(false);
        expect(BANNED.test(t.pa), `${e.id}: off-glossary word in "${t.pa}"`).toBe(false);
      }
      for (const s of e.learn) if (s.board?.fen) expect(() => new Chess(s.board!.fen!), `${e.id} slide fen`).not.toThrow();
      expect(e.claim === "win" ? e.ex.goal !== "hold" : e.ex.goal === "hold", `${e.id}: claim vs goal`).toBe(true);
    }
  });
  it("reuses every Endgame ladder rung, unchanged", () => {
    for (const r of RUNGS) {
      const e = endgameById(r.id);
      expect(e, `ladder rung ${r.id} missing`).toBeTruthy();
      expect(e!.ex).toBe(r.ex);
    }
  });
});

describe("endgames progress", () => {
  it("idea (x5) + yourself + test = passed; passing opens the next one only; review joins once; saved and merged", () => {
    const id = ENDGAMES[0].id, next = ENDGAMES[1].id, after = ENDGAMES[2].id;
    store.set({ endgames: undefined });
    expect(P.learnt(id)).toBe(false);
    expect(P.isOpen(id)).toBe(true); expect(P.isOpen(next)).toBe(false);
    for (let i = 1; i <= 5; i++) P.markDone(id, `i${i}`);
    expect(P.ideaCount(id)).toBe(5);
    P.markDone(id, "idea"); P.markDone(id, "yourself"); P.markDone(id, "test"); P.markDone(id, "test");
    expect(P.doneKeys(id).filter(k => !k.startsWith("i") || k === "idea")).toEqual(["idea", "yourself", "test"]);
    expect(P.isOpen(next)).toBe(true); expect(P.isOpen(after)).toBe(false);
    expect(P.learnt(id)).toBe(true);
    P.joinReview(id); P.joinReview(id);
    expect(P.myCards().length).toBe(1);
    expect(savable(store.get()).endgames?.done[id]).toContain("test");
    const a = { ...emptySaved(), endgames: { done: { x: ["see"] }, cards: {} } };
    const b = { ...emptySaved(), endgames: { done: { x: ["play"], y: ["see"] }, cards: {} } };
    const m = merge(a, b).endgames!;
    expect(m.done.x.sort()).toEqual(["play", "see"]); expect(m.done.y).toEqual(["see"]);
  });
});

const proof = process.env.ENDGAME_PROOF ? describe : describe.skip;
proof("endgame proofs (Stockfish)", () => {
  const only = process.env.EG_GROUP, onlyId = process.env.EG_ID;
  for (const e of ENDGAMES.filter(x => (!only || x.group === only) && (!onlyId || x.id === onlyId)))
    it(`${e.group}/${e.id}: ${e.claim} ${e.ex.fen}`, async () => { await proveRung(e); }, 600000);
});

import { positionsOf, ideaPositions, testPosition } from "../src/endgames/variants";
import { mapFen, SYMS } from "../src/chess/symmetry";
import EXTRA from "../src/content/endgame-variants.json";
describe("Play the idea positions (#149)", () => {
  it("every endgame has five guided positions, all legal, each a mirror image or a proved extra; the test is not the original", () => {
    for (const e of ENDGAMES) {
      const ps = positionsOf(e), five = ideaPositions(e);
      expect(five.length).toBe(5);
      expect(ps[0]).toBe(e.ex.fen);
      for (const f of ps) {
        expect(() => new Chess(f), `${e.id} ${f}`).not.toThrow();
        const sym = SYMS.some(s => mapFen(e.ex.fen, s) === f), extra = ((EXTRA as Record<string, string[]>)[e.id] ?? []).includes(f);
        expect(sym || extra, `${e.id}: ${f} is neither a mirror nor a proved extra`).toBe(true);
      }
      if (ps.length > 1) expect(testPosition(e, () => 0)).not.toBe(e.ex.fen);
    }
  });
});

import { linesOf, ideaLines, withRoom } from "../src/endgames/variants";
import { engineGoalMet } from "../src/chess/rules";
describe("Play the idea lines (#150)", () => {
  it("every endgame has proved lines: each replays legally from a position of it, the learner moving first, and ends in its goal (or holds) with no draw by rule", () => {
    for (const e of ENDGAMES) {
      const ls = linesOf(e);
      expect(ls.length, `${e.id}: no guided line`).toBeGreaterThan(0);
      expect(ideaLines(e).length).toBe(5);
      for (const l of ls) {
        expect(positionsOf(e), `${e.id}: a line from a position that is not one of its own`).toContain(l.fen);
        const g = new Chess(l.fen), me = g.turn();
        let met = false, mine = 0;
        l.moves.forEach((u, k) => {
          expect(g.turn() === me, `${e.id} ply ${k}: the turns are out of step`).toBe(k % 2 === 0);
          const mv = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
          if (mv.color === me) mine++;
          if (g.isCheckmate() || (e.ex.goal !== "hold" && mv.color === me && engineGoalMet(g, me, e.ex.goal, mv)) || (e.ex.goal === "wipe" && engineGoalMet(g, me, "wipe"))) met = true;
          if (k < l.moves.length - 1) expect(g.isGameOver(), `${e.id}: the line goes on after the game ended`).toBe(false);
        });
        if (e.ex.goal === "hold") { expect(g.isCheckmate(), `${e.id}: a hold line ends in mate`).toBe(false); expect(mine >= e.ex.maxMoves || g.isDraw(), `${e.id}: a hold line too short`).toBe(true); }
        else { expect(met, `${e.id}: a line does not reach its goal`).toBe(true); expect(g.isDraw(), `${e.id}: a win line ends in a draw`).toBe(false); }
        expect(withRoom(e, e.ex).maxMoves).toBeGreaterThanOrEqual(Math.ceil(l.moves.length / 2));
      }
    }
  });
});
