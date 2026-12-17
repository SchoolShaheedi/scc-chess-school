// DECISIONS #156: the Epic piece set, the section banners and the warriors' win / bow faces are all in public/art, and the
// result faces map the right way round (the bot's happy face when it wins, its bow when the learner wins).
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { epicFaceMood } from "../src/bots/bots";
import { PIECE_SETS } from "../src/chess/pieces";

const has = (p: string) => existsSync(new URL(`../public/${p}`, import.meta.url));
describe("Epic art", () => {
  it("is a piece set with all twelve pieces", () => {
    expect(PIECE_SETS).toContain("E");
    for (const c of "wb") for (const k of "KQRBNP") expect(has(`art/pieces/E/${c}${k}.webp`), `${c}${k}`).toBe(true);
  });
  it("has seven banners in two sizes", () => {
    for (const b of ["learn", "learnplay", "puzzles", "play", "openings", "checkmates", "endgames"])
      for (const w of [600, 1200]) expect(has(`art/banners/${b}-${w}.webp`), `${b}-${w}`).toBe(true);
  });
  it("has a calm, a happy and a bowing face for each warrior", () => {
    for (const n of ["sher", "titli", "chakor", "cheeta", "baaz", "bhaalu", "bhediya", "bagh"])
      for (const s of ["face", "face-win", "face-bow"]) expect(has(`art/epic/${n}-${s}.webp`), `${n}-${s}`).toBe(true);
  });
  it("shows the happy face when the bot wins and the bow when the learner wins", () => {
    expect(epicFaceMood("kesri", "neutral")).toBe("art/epic/chakor-face.webp");
    expect(epicFaceMood("kesri", "win")).toBe("art/epic/chakor-face-win.webp");
    expect(epicFaceMood("kesri", "lose")).toBe("art/epic/chakor-face-bow.webp");
  });
});
