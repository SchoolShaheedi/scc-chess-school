// Game Review screen (DECISIONS #73; option A of #104): straight after a game, Stockfish grades every move.
// The summary leads with the coach's report in words (the opening, the turning point, the best moment, one thing
// to practise), then accuracy and the Game Rating, the evaluation graph with dots at the key moments, and up to
// three key-moment cards. Then a move-by-move walk, with the coach's one-line reason on each key move.
// Nothing is stored: the game is reviewed from memory, then forgotten.
import { Chess } from "chess.js";
import { Board } from "../chess/board";
import { placementFromFen, type Square } from "../chess/types";
import { getEngine, stopEngine } from "../engine/browser";
import { num, t, tx } from "../i18n";
import { cardHTML } from "../ui/ccard";
import { icon } from "../icons";
import type { Text } from "../lesson/types";
import { store } from "../store";
import { coachHTML } from "../coach";
import { UI, type UIKey } from "../i18n";
import { accuracy, grade, whiteWin } from "./grade";
import { coachReport, gameRating, keyMoments, type Label2, reasonText, refine, type Reviewed } from "./insights";
import type { Score } from "../engine/uci";
import { openInAnalysis } from "../analysis/screen";
import { runExercise } from "../lesson/exercises";
import { gameId, minePuzzles } from "../puzzles/mine";
import { DepthGovernor, REVIEW_BUDGET_MS, REVIEW_DEPTH } from "./depth";
import { refutation } from "./refute";
import { moveNote, shortNote } from "./movenote";

export interface PlayedGame { uci: string[]; me: "w" | "b"; botName: Text; back: string; startFen?: string;
  /** The opponent's rating, when it is a bot: it steadies the Game Rating estimate. */
  oppRating?: number;
  /** A stable id for the game (puzzles/mine.ts gameId); worked out from the moves when absent. */
  id?: string;
  /** Who "me" is called: "You" against a bot; "White" in a game between two friends. */
  meName?: Text }
let last: PlayedGame | null = null;
/** The bot game that just ended; the result screen's Review button opens it. */
export const setLastGame = (g: PlayedGame) => { last = g; };

const LABELS: Label2[] = ["brilliant", "great", "best", "book", "good", "inaccuracy", "mistake", "miss", "blunder"];
const lbl = (l: Label2) => t(`lbl_${l}` as "lbl_best");
const words = (k: string): Text => UI[k as UIKey];
const pieceWord = (p: string): Text => UI[`pc${p.toUpperCase()}` as UIKey];

export function reviewGame(root: HTMLElement, go: (h: string) => void): () => void {
  const game = last;
  let alive = true, board: Board | null = null;
  const teardown = () => { alive = false; stopEngine(); board?.destroy(); board = null; };
  if (!game) { go("#/"); return teardown; }
  const bar = `<div class="lessonbar"><button class="iconbtn" data-back aria-label="${t("back")}">${icon("chevronLeft")}</button><h1 class="grow">${t("reviewTitle")}</h1></div>`;

  // replay the game to get every position, SAN and the final state
  const g = game.startFen ? new Chess(game.startFen) : new Chess(), fens = [g.fen()], moves: { san: string; uci: string }[] = [];
  for (const u of game.uci) { const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); moves.push({ san: m.san, uci: u }); fens.push(g.fen()); }
  const finalScore = g.isCheckmate() ? { mate: 0 } : g.isGameOver() ? { cp: 0 } : null;

  // a game of a few moves (often a quick resignation) has nothing to grade: no rating, no accuracy, no empty chart,
  // and never "100%, well played" after resigning at move 2 (DECISIONS #128)
  const myMoves = moves.filter((_, i) => new Chess(fens[i]).turn() === game.me).length;
  if (myMoves < 6) {
    root.innerHTML = `<div class="screen">${bar}<div class="hero"><div class="trophy light">${icon("timer")}</div>
      <h1>${t("reviewShortTitle")}</h1><p>${t("reviewShortBody")}</p></div>
      <div class="actions"><button class="btn wide" data-again>${t("playAgain")}</button></div></div>`;
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(game.back);
    root.querySelector<HTMLButtonElement>("[data-again]")!.onclick = () => go(game.back);
    return teardown;
  }

  root.innerHTML = `<div class="screen">${bar}<div class="hero"><div class="trophy light">${icon("target")}</div>
    <h1>${t("reviewing")}</h1><div class="testbar wide"><i data-prog style="width:0%"></i></div><p data-count></p></div></div>`;
  root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(game.back);

  /** The engine failed (a crash, no memory): a card with Back and Try again, never a progress bar that stops for ever. */
  const failed = () => {
    if (!alive) return;
    root.innerHTML = `<div class="screen">${bar}<div class="hero"><div class="trophy light">${icon("timer")}</div>
      <h1>${t("analyseFailTitle")}</h1><p>${t("analyseFailBody")}</p></div>
      <div class="actions"><button class="btn wide" data-retry>${t("retry")}</button><button class="btn wide ghost" data-back2>${t("back")}</button></div></div>`;
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(game!.back);
    root.querySelector<HTMLButtonElement>("[data-back2]")!.onclick = () => go(game!.back);
    root.querySelector<HTMLButtonElement>("[data-retry]")!.onclick = () => go(`${location.hash.split("?")[0]}?${Date.now()}`);
  };
  (async () => {
    // the two best moves of every position: the second one tells a "Great" (only) move from an ordinary best one
    // depth 14, but governed: a slow phone steps the depth down so the whole review stays inside ~REVIEW_BUDGET_MS (depth.ts)
    const evals: { score: Score; best: string; second?: Score }[] = [];
    const gov = new DepthGovernor(fens.length - (finalScore ? 1 : 0), REVIEW_DEPTH, REVIEW_BUDGET_MS);
    for (let i = 0; i < fens.length; i++) {
      if (!alive) return;
      if (i === fens.length - 1 && finalScore) evals.push({ score: finalScore, best: "" });
      else {
        const depth = gov.next(), t0 = performance.now();
        const c = await getEngine().candidates(fens[i], { n: 2, depth });
        gov.record(depth, performance.now() - t0);
        evals.push(c.length ? { score: c[0].score, best: c[0].move, second: c[1]?.score } : { score: { cp: 0 }, best: "" });
      }
      const p = root.querySelector<HTMLElement>("[data-prog]"); if (p) p.style.width = `${((i + 1) / fens.length) * 100}%`;
      const c = root.querySelector("[data-count]"); if (c) c.textContent = `${num(i + 1)} / ${num(fens.length)}`;
    }
    // a game from a set-up position may start with Black to move
    if (!alive) return;
    const graded = grade(moves, evals, new Chess(fens[0]).turn());
    const white = evals.map((e, i) => whiteWin(e.score, new Chess(fens[i]).turn() === "w"));
    summary(refine(graded, fens, evals.map(e => e.second), moves.map(m => m.san)), white);
  })().catch(failed);

  function summary(r: Reviewed[], white: number[]) {
    store.recordPractice("review");
    const look = store.get().look, young = look === "young", me = game!.me, them = me === "w" ? "b" : "w";
    const mine = r.filter(m => m.by === me), count = (l: Label2) => mine.filter(m => m.label === l).length;
    const great = mine.filter(m => ["brilliant", "great", "best", "book", "good"].includes(m.label)).length;
    const accMe = accuracy(r, me), accThem = accuracy(r, them);
    const rating = gameRating(accMe, game!.oppRating, game!.oppRating !== undefined ? accThem : undefined);
    const moments = keyMoments(r, me);
    const coachName = young ? { en: "Ghuggi", pa: "ਘੁੱਗੀ" } : words(store.get().coach === "kaur" ? "coachKaur" : "coachSingh");
    const report = coachReport(r, me, words, pieceWord).map(x => `<p>${tx(x)}</p>`).join("");
    // your own worst slips become spaced drills in the mistake bank (not for a game between two friends: who is "you"?)
    const drills = game!.meName ? [] : minePuzzles(r, fens, me, game!.id ?? gameId(game!.uci, game!.startFen));
    store.addMine(drills);
    root.innerHTML = `<div class="screen">${bar}
      <div class="revreport">${look !== "adult" ? `<div class="av">${coachHTML(look, "happy")}</div>` : ""}
        <div class="grow">${look !== "adult" ? `<span class="who">${tx(coachName)}</span>` : ""}${report}</div></div>
      ${drills.length ? `<p class="note revdrills">${icon("again")} ${t("reviewSavedDrills").replace("{n}", num(drills.length))}</p>` : ""}
      <div class="revstats ${young ? "two" : ""}">
        ${young ? `<div><b>${num(great)}</b><small>${t("greatMoves")}</small></div>` : `<div><b>${num(accMe)}%</b><small>${game!.meName ? tx(game!.meName) : t("you")}</small></div>`}
        <div class="gr" title="${t("gameRatingNote")}"><b>~${num(rating)}</b><small>${t("gameRatingLabel")}</small></div>
        ${young ? "" : `<div><b>${num(accThem)}%</b><small>${tx(game!.botName)}</small></div>`}
      </div>
      ${graph(white, moments)}
      ${moments.length ? `<h2 class="sec">${t("keyMomentsTitle")}</h2><div class="kmoments">${moments.map(m => {
        const why = reasonText(m, words, pieceWord);
        return `<button class="kmoment" data-km="${m.i}"><b class="tag ${m.label}">${lbl(m.label)}</b>
          <span class="grow">${num(Math.floor(m.i / 2) + 1)}${m.by === "w" ? "." : "…"} ${m.san}${why ? `<small>${tx(why)}</small>` : ""}</span>${icon("chevronRight")}</button>`;
      }).join("")}</div>` : ""}
      <div class="revcounts">${LABELS.filter(l => count(l)).map(l => `<div class="rc ${l}"><span class="dot"></span>${lbl(l)}<b>${num(count(l))}</b></div>`).join("")}</div>
      <div class="actions" style="flex-direction:column">
        <button class="btn wide" data-walk>${t("reviewWalk")} ${icon("arrowRight")}</button>
        <button class="inslink" data-insights>${icon("chart")}<span class="grow"><b>${t("insFromReview")}</b></span>${icon("chevronRight")}</button>
      </div></div>`;
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(game!.back);
    root.querySelector<HTMLButtonElement>("[data-walk]")!.onclick = () => walk(r, 0);
    root.querySelector<HTMLButtonElement>("[data-insights]")!.onclick = () => go("#/insights");
    root.querySelectorAll<HTMLElement>("[data-km]").forEach(b => b.addEventListener("click", () => walk(r, +b.dataset.km!)));
  }

  /** The evaluation graph (DECISIONS #104): the learner's chance of winning after every move, the light area
   *  is theirs; a coloured dot marks each key moment and opens it. */
  function graph(white: number[], moments: Reviewed[]): string {
    const W = 300, H = 90, n = Math.max(1, white.length - 1), me = game!.me;
    const y = (w: number) => (H * (me === "w" ? 100 - w : w) / 100).toFixed(1), x = (i: number) => (W * i / n).toFixed(1);
    const top = white.map((w, i) => `${x(i)},${y(w)}`).join(" L");
    return `<svg class="evalgraph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("evalGraphLabel")}">
      <rect width="${W}" height="${H}" fill="#2A2A2A"/><path d="M0,${H} L${top} L${W},${H} Z" fill="#F4F1EA"/>
      <line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#888" stroke-dasharray="3 3"/>
      ${moments.map(m => `<circle class="kd" data-km="${m.i}" cx="${x(m.i + 1)}" cy="${y(white[m.i + 1])}" r="5.5" fill="var(--l-${m.label})" stroke="#fff" stroke-width="1.5"/>`).join("")}</svg>`;
  }

  function walk(r: Reviewed[], at: number) {
    board?.destroy();
    root.innerHTML = `<div class="screen cardscreen">${bar}
      <div class="frame"><div class="boardwrap" data-board></div></div>
      ${cardHTML({ cls: "revcard", body: `<div class="revnote" data-note aria-live="polite"></div><p class="coachline revwhy" data-whyline aria-live="polite" hidden></p>` })}
      <div class="revmoves" data-moves>${r.map((m, i) => `${i % 2 ? "" : `<i>${num(i / 2 + 1)}.</i>`}<button class="mv ${m.label}" data-i="${i}">${m.san}</button>`).join("")}</div>
      <div class="actions pin">
        <button class="btn ghost" data-prev aria-label="${t("back")}">${icon("chevronLeft")}</button>
        <button class="btn ghost" data-better hidden>${t("showBetter")}</button>
        <button class="btn ghost" data-why hidden>${t("showWhy")}</button>
        <button class="btn" data-next aria-label="${t("next")}">${icon("arrowRight")}</button></div>
      <div class="anatools">
        <button class="btn gold" data-retry hidden>${icon("again")} ${t("retryMoment")}</button>
        <button class="btn ghost" data-ana>${icon("search")} ${t("anaOpen")}</button></div></div>`;
    board = new Board(root.querySelector("[data-board]")!, { flip: game!.me === "b" });
    const retryBtn = root.querySelector<HTMLButtonElement>("[data-retry]")!;
    root.querySelector<HTMLButtonElement>("[data-ana]")!.onclick = () => { openInAnalysis(fens[0], game!.uci, at + 1); go("#/analysis"); };
    // turn your own mistake into a puzzle: find a move within 50 centipawns of Stockfish's best (chess review 2026-10-04)
    retryBtn.onclick = () => retry(r, at);
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(game!.back);
    const better = root.querySelector<HTMLButtonElement>("[data-better]")!;
    // "Show why": the engine's best line against the move played, animated 2-4 plies, then back to the position
    const whyBtn = root.querySelector<HTMLButtonElement>("[data-why]")!, whyLine = root.querySelector<HTMLElement>("[data-whyline]")!;
    const pvs = new Map<number, string[]>();   // the engine's line after each move, found once
    let whyRun = 0;
    const sleep = (ms: number) => new Promise<void>(res => setTimeout(res, ms));
    const stopWhy = () => { whyRun++; whyBtn.disabled = false; whyLine.hidden = true; };
    whyBtn.onclick = async () => {
      const run = ++whyRun, i = at, m = r[i], mark = (x: string): [Square, Square] => [x.slice(0, 2) as Square, x.slice(2, 4) as Square];
      const live = () => run === whyRun && alive && !!board;
      whyBtn.disabled = true; whyLine.hidden = false; whyLine.textContent = t("whyThinking");
      let pv = pvs.get(i);
      if (!pv) {
        try { pv = (await (await getEngine()).analyse(fens[i + 1], { depth: 12 })).pv; pvs.set(i, pv); }
        catch { if (live()) { whyLine.textContent = t("whyFail"); whyBtn.disabled = false; } return; }
      }
      if (!live()) return;
      const line = refutation(fens[i + 1], pv);
      if (!line.steps.length) { whyLine.textContent = t("whyNone"); whyBtn.disabled = false; return; }
      const text = t("whyLine").replace("{san}", m.san).replace("{line}", line.text);
      whyLine.textContent = text;
      showingBetter = false; better.textContent = t("showBetter");
      board!.set(placementFromFen(fens[i]), {}); await sleep(600); if (!live()) return;
      board!.set(placementFromFen(fens[i + 1]), { lastMove: mark(m.uci) }, mark(m.uci));
      for (const st of line.steps) {
        await sleep(950); if (!live()) return;
        board!.set(placementFromFen(st.fen), { lastMove: mark(st.uci) }, mark(st.uci));
      }
      await sleep(1400); if (!live()) return;
      show(i);                                  // back to the game's position; the explanation stays up
      whyLine.hidden = false; whyLine.textContent = text;
      whyBtn.disabled = false;
    };
    const show = (i: number, showBetter = false) => {
      if (i !== at) stopWhy();
      at = Math.max(0, Math.min(r.length - 1, i));
      const m = r[at], weak = m.drop >= 10 && m.best;
      if (showBetter && weak) {
        board!.set(placementFromFen(fens[at]), { arrows: [[m.best.slice(0, 2) as Square, m.best.slice(2, 4) as Square]] });
      } else {
        board!.set(placementFromFen(fens[at + 1]), { lastMove: [m.uci.slice(0, 2) as Square, m.uci.slice(2, 4) as Square] });
      }
      const whose = m.by === game!.me ? (game!.meName ? tx(game!.meName) : t("you")) : tx(game!.botName);
      // a plain-words note on every move: what it did, and for a weak move what went wrong and the better move.
      // The Young look keeps two sentences (what it did, the better move) and drops the percentages.
      const young = store.get().look === "young", note = moveNote(fens[at], m, words, pieceWord), lines = young ? shortNote(note) : [...note.what, ...note.why];
      const own = m.label === "brilliant" || m.label === "great" ? reasonText(m, words, pieceWord) : null;
      const head = weak ? t("reviewChanceOnly").replace("{a}", num(Math.round(m.before))).replace("{b}", num(Math.round(m.after)))
        : t(m.label === "book" ? "mn_book" : m.label === "good" ? "reviewGood" : "reviewBest");
      root.querySelector("[data-note]")!.innerHTML = `<b class="tag ${m.label}">${lbl(m.label)}</b> ${num(Math.floor(at / 2) + 1)}${m.by === "w" ? "." : "…"} ${m.san} · ${whose}
        ${young && lines.length ? "" : `<p>${head}</p>`}
        ${[...(own ? [own] : []), ...lines].map(x => `<p class="coachline">${tx(x)}</p>`).join("")}`;
      whyBtn.hidden = !weak;
      better.hidden = !weak; better.textContent = showBetter ? t("showPlayed") : t("showBetter");
      retryBtn.hidden = !(weak && m.by === game!.me);
      root.querySelectorAll(".revmoves .mv").forEach(b => b.classList.toggle("on", +(b as HTMLElement).dataset.i! === at));
      root.querySelector(".revmoves .mv.on")?.scrollIntoView({ inline: "center", block: "nearest" });
    };
    let showingBetter = false;
    root.querySelector<HTMLButtonElement>("[data-prev]")!.onclick = () => { showingBetter = false; show(at - 1); };
    root.querySelector<HTMLButtonElement>("[data-next]")!.onclick = () => { showingBetter = false; show(at + 1); };
    better.onclick = () => { stopWhy(); showingBetter = !showingBetter; show(at, showingBetter); };
    root.querySelectorAll<HTMLButtonElement>(".revmoves .mv").forEach(b => b.onclick = () => { showingBetter = false; show(+b.dataset.i!); });
    show(at);
  }

  function retry(r: Reviewed[], at: number) {
    board?.destroy(); board = null;
    const m = r[at];
    root.innerHTML = `<div class="screen cardscreen">${bar}
      <div class="frame"><div class="boardwrap" data-board></div></div>
      <div class="extra" data-extra></div>
      ${cardHTML({ status: `<div class="status" data-status></div>`, body: `<div class="bubble" data-say aria-live="polite"></div>` })}
      <div class="actions pin"><button class="btn" data-done disabled>${t("continue")}</button></div></div>`;
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => walk(r, at);
    board = new Board(root.querySelector("[data-board]")!, {});
    const bubble = root.querySelector<HTMLElement>("[data-say]")!, done = root.querySelector<HTMLButtonElement>("[data-done]")!;
    const stop = runExercise({ kind: "engineBest", fen: fens[at], tolerance: 50,
      prompt: { en: `In the game you played ${m.san}. Find a better move.`, pa: `ਖੇਡ ਵਿੱਚ ਤੁਸੀਂ ${m.san} ਚੱਲੀ ਸੀ। ਬਿਹਤਰ ਚਾਲ ਲੱਭੋ।` } }, {
      board, extra: root.querySelector("[data-extra]")!,
      say: (text, tone = "info") => { bubble.innerHTML = (tone === "info" ? "" : icon(tone, "tone")) + text; bubble.className = `bubble ${tone === "info" ? "" : tone}`; },
      status: html => { root.querySelector("[data-status]")!.innerHTML = html; },
      done: () => { done.disabled = false; done.focus(); },
    });
    done.onclick = () => { stop(); walk(r, at); };
  }

  return teardown;
}
