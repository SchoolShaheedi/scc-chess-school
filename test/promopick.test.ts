// @vitest-environment jsdom
// DECISIONS #145: the promotion choice opens on the board, a column over the promotion square, running towards the middle.
import { describe, expect, it } from "vitest";
import { Board } from "../src/chess/board";

describe("promotion on the board", () => {
  it("White promoting on e8: a column from e8 downwards, queen first; the pick resolves its index", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const b = new Board(host);
    const p = b.choose("e8", ["wQ", "wR", "wB", "wN"], "Promote to");
    const col = host.querySelector<HTMLElement>(".promocol")!;
    expect(col.style.left).toBe("50%"); expect(col.style.top).toBe("0%");
    const btns = [...col.querySelectorAll<HTMLButtonElement>("[data-pc]")];
    expect(btns.map(x => x.dataset.pc)).toEqual(["0", "1", "2", "3"]);
    btns[3].click();
    expect(await p).toBe(3);
    expect(host.querySelector(".promopick")).toBeNull();
    b.destroy();
  });
  it("on a flipped board Black promoting on a1 is at the top too", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const b = new Board(host, { flip: true });
    const p = b.choose("a1", ["bQ", "bR", "bB", "bN"], "Promote to");
    const col = host.querySelector<HTMLElement>(".promocol")!;
    expect(col.style.left).toBe("87.5%"); expect(col.style.top).toBe("0%");
    col.querySelector<HTMLButtonElement>('[data-pc="0"]')!.click();
    expect(await p).toBe(0);
    b.destroy();
  });
  it("when the square is at the bottom of the view, the column runs upwards with the queen on the square", () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const b = new Board(host, { flip: true });   // White's e8 is at the bottom when the board is flipped
    void b.choose("e8", ["wQ", "wR", "wB", "wN"], "Promote to");
    const col = host.querySelector<HTMLElement>(".promocol")!;
    expect(col.style.top).toBe("50%");   // rows 4..7 of the view, the queen in the last (bottom) one
    expect([...col.querySelectorAll<HTMLButtonElement>("[data-pc]")].map(x => x.dataset.pc)).toEqual(["3", "2", "1", "0"]);
    b.destroy();
  });
});

describe("promotion choice clean-up (#147)", () => {
  it("settles as a queen when the board is destroyed or a new exercise starts while it is open", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const b = new Board(host);
    const p = b.choose("e8", ["wQ", "wR", "wB", "wN"], "Promote to");
    b.interact({});
    expect(await p).toBe(0);
    expect(host.querySelector(".promopick")).toBeNull();
    const p2 = b.choose("e8", ["wQ", "wR", "wB", "wN"], "Promote to");
    b.destroy();
    expect(await p2).toBe(0);
  });
});
