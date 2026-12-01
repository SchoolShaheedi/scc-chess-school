// Learn & play (DECISIONS #139): the book line, the grades, the pauses, the levels.
import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { COURSE } from "../src/content/course";
import { bookNext, gradeMove, isGreatSpot, LEVEL_IDS, LEVELS, mateIn, myWin, pauses } from "../src/learnplay/learn";

describe("Learn & play", () => {
  it("every course opening's line can be played from the start, so the computer can keep to it", () => {
    for (const o of COURSE) {
      const g = new Chess();
      for (const san of o.main.moves) expect(() => g.move(san), `${o.id} ${san}`).not.toThrow();
    }
  });
  it("follows the line only while the game is on it", () => {
    const it_ = COURSE.find(o => o.id === "italian")!;
    expect(bookNext(it_, [])?.san).toBe("e4");
    expect(bookNext(it_, ["e4", "e5", "Nf3", "Nc6"])?.san).toBe("Bc4");
    expect(bookNext(it_, ["e4", "e5", "Nf3", "Nc6"])?.note?.en).toMatch(/f7/);
    expect(bookNext(it_, ["e4", "c5"])).toBeNull();
    expect(bookNext(it_, it_.main.moves)).toBeNull();
  });
  it("grades by the drop in your win chance (the real 5.Nxf7 blunder: 43% to 7%)", () => {
    expect(gradeMove(43.1, 6.8, false, false).label).toBe("blunder");
    expect(gradeMove(60.7, 46.1, false, false).label).toBe("inaccuracy");
    expect(gradeMove(52.8, 51.3, false, false).label).toBe("good");
    expect(gradeMove(52.8, 51.3, true, false).label).toBe("best");
    expect(gradeMove(52.8, 51.3, false, true).label).toBe("book");
    expect(gradeMove(52.8, 30, false, true).label).toBe("mistake");   // a book move that throws the game away is not "book"
  });
  it("pauses only for a mistake or a blunder", () => {
    expect(pauses("blunder") && pauses("mistake")).toBe(true);
    expect(pauses("inaccuracy") || pauses("good") || pauses("book") || pauses("best")).toBe(false);
  });
  it("reads win chance and mates from your side", () => {
    expect(myWin({ cp: 0 }, "w", "b")).toBeCloseTo(50);
    expect(myWin({ cp: 300 }, "w", "w")).toBeGreaterThan(70);
    expect(myWin({ cp: 300 }, "w", "b")).toBeLessThan(30);
    expect(mateIn({ mate: 1 })).toBe(1);
    expect(mateIn({ mate: -2 })).toBeNull();
    expect(mateIn({ cp: 40 })).toBeNull();
  });
  it("a great move is the one strong move, and only the best move played there is Great", () => {
    expect(isGreatSpot(20) && !isGreatSpot(10)).toBe(true);
    expect(gradeMove(50, 50, true, false, 25).label).toBe("great");
    expect(gradeMove(50, 50, true, false, 5).label).toBe("best");
    expect(gradeMove(50, 48, false, false, 25).label).toBe("good");
    expect(gradeMove(50, 50, true, true, 25).label).toBe("book");
    expect(pauses("great")).toBe(false);
    expect(gradeMove(50, 50, true, false, 25, true).label).toBe("brilliant");   // the one strong move, and a sacrifice
    expect(gradeMove(50, 50, true, false, 5, true).label).toBe("best");   // a sacrifice that is not the only good move
  });
  it("levels get stronger", () => {
    const ls = LEVEL_IDS.map(id => LEVELS[id]);
    expect(ls.map(b => b.rating)).toEqual([600, 1000, 1500, 2000, 2500, 3000]);
    for (let i = 1; i < ls.length; i++) expect(ls[i].depth).toBeGreaterThan(ls[i - 1].depth);
    for (const b of ls) expect(b.temp).toBeGreaterThan(0);   // chooseMove divides by it
  });
});
