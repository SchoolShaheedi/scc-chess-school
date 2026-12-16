// "Learn all the endgames" (DECISIONS #148), the same look as "Learn all the checkmates" (#137): the grouped list
// (#/endgames), one endgame (#/endgames/<id>) with its steps (#/endgames/<id>/see | watch | play), and the review
// (#/endgames/review). See = the 2-3 slides; Watch = Stockfish plays BOTH sides from the position at the app's depth,
// slowly, so the method is seen working; Play = the Endgame ladder's "engineVs" runner (help ladder, hint, "Watch me do it").
import { Chess } from "chess.js";
import { Board } from "../chess/board";
import { pieceHTML } from "../chess/pieces";
import { type Square, placementFromFen } from "../chess/types";
import { engineGoalMet } from "../chess/rules";
import { coachHTML, type Mood } from "../coach";
import { EG_GROUPS, ENDGAMES, endgameById, type Endgame } from "../content/endgames";
import { getEngine, stopEngine } from "../engine/browser";
import { num, t, tx } from "../i18n";
import { icon } from "../icons";
import { checkSquare, runExercise } from "../lesson/exercises";
import { forLook } from "../lesson/help";
import { sound } from "../sound";
import { store } from "../store";
import { confetti } from "../celebrate";
import * as P from "./progress";

type Go = (h: string) => void;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const fill = (s: string, vars: Record<string, string>) => Object.entries(vars).reduce((a, [k, v]) => a.replace(`{${k}}`, v), s);
const sideOf = (e: Endgame) => new Chess(e.ex.fen).turn();

const bar = (title: string, back: string) =>
  `<div class="lessonbar"><button class="iconbtn" data-back data-to="${back}" aria-label="${t("back")}">${icon("chevronLeft")}</button><h1 class="grow">${title}</h1></div>`;
const wireBack = (root: HTMLElement, go: Go) => root.querySelectorAll<HTMLButtonElement>("[data-back]").forEach(b => b.onclick = () => go(b.dataset.to!));

/** A small picture of the starting position, the learner's side at the bottom. */
function mini(e: Endgame): string {
  const b = placementFromFen(e.ex.fen), flip = sideOf(e) === "b";
  let out = "";
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const rank = flip ? r + 1 : 8 - r, file = flip ? 7 - f : f, s = "abcdefgh"[file] + rank, p = b[s as Square];
    out += `<div class="${(file + rank) % 2 ? "l" : "d"}">${p ? pieceHTML(p) : ""}</div>`;
  }
  return `<span class="thumb mini" aria-hidden="true">${out}</span>`;
}
const claimTag = (e: Endgame) => `<span class="egclaim ${e.claim}">${e.claim === "win" ? t("egWin") : t("egHold")}</span>`;

// ---------- the list ----------
export function endgamesHub(root: HTMLElement, go: Go) {
  const n = P.learntCount(), total = ENDGAMES.length, due = P.dueCount(), cards = P.myCards().length;
  const row = (e: Endgame) => {
    const learnt = P.learnt(e.id);
    const bars = P.STEPS.map(s => `<i class="${P.stepDone(e.id, s) ? "on" : ""}"></i>`).join("");
    return `<button class="botcard mrow ${learnt ? "learnt" : ""}" data-e="${e.id}">${mini(e)}
      <span class="grow"><b>${tx(e.title)}${learnt ? ` <span class="mtick" aria-label="${t("matesLearntTick")}">${icon("check")}</span>` : ""}</b><small>${claimTag(e)} ${tx(e.about)}</small>
        <span class="mbars" role="img" aria-label="${t("egBarsLabel")}">${bars}</span></span>${icon("arrowRight", "go")}</button>`;
  };
  root.innerHTML = `<div class="screen mateshub">${bar(t("egAllTitle"), "#/")}
    <p class="muted">${t("egAllAbout")}</p>
    <div class="mhead"><b>${fill(t("egAllLearnt"), { n: num(n), m: num(total) })}</b>
      <div class="ubar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${Math.round((n / Math.max(1, total)) * 100)}%"></i></div></div>
    ${cards ? `<button class="botcard" data-review><span class="grow"><b>${t("egReviewTitle")}</b><small>${due ? fill(t("matesDueN"), { n: num(due) }) : t("matesReviewNone")}</small></span>${icon("arrowRight", "go")}</button>` : ""}
    ${EG_GROUPS.map(g => { const list = ENDGAMES.filter(e => e.group === g.group); return list.length ? `<h2 class="sec">${tx(g.title)}</h2><div class="botlist">${list.map(row).join("")}</div>` : ""; }).join("")}
  </div>`;
  wireBack(root, go);
  root.querySelectorAll<HTMLButtonElement>("[data-e]").forEach(b => b.onclick = () => go(`#/endgames/${b.dataset.e}`));
  root.querySelector<HTMLButtonElement>("[data-review]")?.addEventListener("click", () => go("#/endgames/review"));
}

// ---------- one endgame ----------
export function endgamePage(root: HTMLElement, id: string, go: Go): () => void {
  const e = endgameById(id);
  if (!e) { go("#/endgames"); return () => {}; }
  const first = P.STEPS.find(s => !P.stepDone(id, s));
  const step = (s: P.EgStep, n: number, title: string, sub: string) =>
    `<button class="li ${P.stepDone(id, s) ? "done" : s === first ? "current" : ""}" data-step="${s}"><span class="ring"><span>${P.stepDone(id, s) ? icon("check") : num(n)}</span></span>
      <span class="grow"><b>${title}</b><small>${sub}</small></span>${icon("play")}</button>`;
  const inReview = !!store.get().endgames?.cards[P.cardKey(id)];
  root.innerHTML = `<div class="screen matespage">${bar(tx(e.title), "#/endgames")}
    <p class="muted">${claimTag(e)} ${tx(e.goal)}</p>
    <div class="frame"><div class="boardwrap" data-board></div></div>
    <div class="lslist">
      ${step("see", 1, t("egSee"), t("egSeeSub"))}
      ${step("watch", 2, t("egWatch"), t("egWatchSub"))}
      ${step("play", 3, e.claim === "win" ? t("egPlayWin") : t("egPlayHold"), t("egPlaySub"))}
      <button class="li ${inReview ? "done" : ""}" data-review><span class="ring"><span>${inReview ? icon("check") : num(4)}</span></span>
        <span class="grow"><b>${t("matesReview")}</b><small>${inReview ? t("matesReviewIn") : t("egReviewSub")}</small></span>${icon("arrowRight")}</button>
    </div></div>`;
  wireBack(root, go);
  const board = new Board(root.querySelector("[data-board]")!, {});
  board.setFlip(sideOf(e) === "b");
  board.set(placementFromFen(e.ex.fen), { check: checkSquare(new Chess(e.ex.fen)) });
  root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(b => b.onclick = () => go(`#/endgames/${id}/${b.dataset.step}`));
  root.querySelector<HTMLButtonElement>("[data-review]")!.onclick = () => go("#/endgames/review");
  return () => { board.setFlip(false); board.destroy(); };
}

// ---------- a step ----------
export function runEndgame(root: HTMLElement, id: string, step: string, go: Go, review = false): () => void {
  const e = endgameById(id);
  if (!e) { go("#/endgames"); return () => {}; }
  if (step === "see") return seeStep(root, e, go);
  if (step === "watch") return watchStep(root, e, go);
  if (step === "play") return playStep(root, e, go, review);
  go(`#/endgames/${id}`);
  return () => {};
}

/** See it: the slides, as the Endgame ladder shows them. */
function seeStep(root: HTMLElement, e: Endgame, go: Go): () => void {
  let at = 0, board: Board | null = null;
  const render = () => {
    board?.destroy();
    const s = e.learn[at], last = at === e.learn.length - 1;
    root.innerHTML = `<div class="screen matespage">${bar(tx(e.title), `#/endgames/${e.id}`)}
      <p class="slidetext">${tx(s.text)}</p>
      <div class="frame"><div class="boardwrap" data-board></div></div>
      <div class="progressdots">${e.learn.map((_, i) => `<i class="${i < at ? "done" : i === at ? "on" : ""}"></i>`).join("")}</div>
      <div class="actions">${at > 0 ? `<button class="btn ghost" data-prev>${t("back")}</button>` : ""}
        <button class="btn" data-next>${last ? `${t("egWatch")} ${icon("arrowRight")}` : t("next")}</button></div></div>`;
    wireBack(root, go);
    const d = s.board ?? {};
    board = new Board(root.querySelector("[data-board]")!, { coords: d.coords ?? true, flip: d.flip ?? sideOf(e) === "b" });
    board.set(d.fen ? placementFromFen(d.fen) : d.pieces ?? {}, { arrows: d.arrows, highlights: d.highlights, dots: d.dots, crosses: d.crosses, stars: d.stars });
    root.querySelector<HTMLButtonElement>("[data-prev]")?.addEventListener("click", () => { at--; render(); });
    root.querySelector<HTMLButtonElement>("[data-next]")!.onclick = () => {
      if (!last) { at++; render(); return; }
      P.markDone(e.id, "see"); go(`#/endgames/${e.id}/watch`);
    };
  };
  render();
  return () => { board?.destroy(); board = null; };
}

/** Watch it: Stockfish plays both sides, slowly, until the goal is met (or, for a draw, until the last move). */
function watchStep(root: HTMLElement, e: Endgame, go: Go): () => void {
  let alive = true;
  const me = sideOf(e);
  root.innerHTML = `<div class="screen matespage">${bar(tx(e.title), `#/endgames/${e.id}`)}
    <div class="coach"><div class="bubble" data-say aria-live="polite">${t("egWatchIntro")}</div></div>
    <div class="frame"><div class="boardwrap" data-board></div></div>
    <p class="status" data-status></p>
    <div class="actions"><button class="btn" data-next disabled>${e.claim === "win" ? t("egPlayWin") : t("egPlayHold")} ${icon("arrowRight")}</button></div></div>`;
  wireBack(root, go);
  const board = new Board(root.querySelector("[data-board]")!, { coords: true });
  board.setFlip(me === "b");
  const g = new Chess(e.ex.fen), say = (s: string) => { root.querySelector("[data-say]")!.textContent = s; };
  const status = (s: string) => { root.querySelector("[data-status]")!.textContent = s; };
  board.set(placementFromFen(g.fen()), { check: checkSquare(g) });
  const next = root.querySelector<HTMLButtonElement>("[data-next]")!;
  next.onclick = () => go(`#/endgames/${e.id}/play`);
  (async () => {
    await wait(900);
    const depth = e.ex.depth ?? 14;
    let moves = 0, ended = false;
    try {
      while (alive && !ended && moves < e.ex.maxMoves) {
        const a = await getEngine().analyse(g.fen(), { depth, movetime: 4000 });
        if (!alive || !a.best || a.best.length < 4) break;
        const mine = g.turn() === me;
        const mv = g.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] });
        if (mine) moves++;
        board.set(placementFromFen(g.fen()), { lastMove: [mv.from as Square, mv.to as Square], check: checkSquare(g) }, [mv.from as Square, mv.to as Square]);
        status(fill(t("egWatchMove"), { n: num(moves), m: num(e.ex.maxMoves) }));
        if (g.isGameOver() || (e.ex.goal !== "hold" && mine && engineGoalMet(g, me, e.ex.goal, mv))) ended = true;
        await wait(1100);
      }
    } catch { /* no engine: the slides and the play step still teach it */ }
    if (!alive) return;
    say(e.claim === "win" ? t("egWatchDoneWin") : t("egWatchDoneHold"));
    P.markDone(e.id, "watch"); next.disabled = false; next.focus();
  })();
  return () => { alive = false; stopEngine(); board.setFlip(false); board.destroy(); };
}

/** Play it: the Endgame ladder's engineVs runner, with the coach, the hint and "Watch me do it". */
function playStep(root: HTMLElement, e: Endgame, go: Go, review: boolean): () => void {
  const look = store.get().look, back = review ? "#/endgames/review" : `#/endgames/${e.id}`;
  root.innerHTML = `<div class="screen matespage">${bar(tx(e.title), back)}
    <div class="coach"><div class="av" data-av>${coachHTML(look)}</div><div class="bubble" data-say aria-live="polite"></div></div>
    <div class="frame"><div class="boardwrap" data-board></div></div>
    <div class="status" data-status></div>
    <div class="extra" data-extra></div>
    <div class="actions">
      <button class="btn ghost" data-hint>${icon("hint")} ${t("hint")}</button>
      <button class="btn ghost" data-watch hidden>${icon("play")} ${t("watchMe")}</button>
      <button class="btn" data-continue disabled>${t("continue")}</button>
    </div></div>`;
  wireBack(root, go);
  const bubble = root.querySelector<HTMLElement>("[data-say]")!, av = root.querySelector<HTMLElement>("[data-av]")!;
  const btn = root.querySelector<HTMLButtonElement>("[data-continue]")!, watchBtn = root.querySelector<HTMLButtonElement>("[data-watch]")!;
  const board = new Board(root.querySelector("[data-board]")!, { coords: true });
  const say = (text: string, tone: "ok" | "no" | "info" = "info") => {
    bubble.innerHTML = (tone === "info" ? "" : icon(tone, "tone")) + text; bubble.className = `bubble ${tone === "info" ? "" : tone}`;
    if (tone === "ok") sound.correct(); else if (tone === "no") sound.wrong();
    const mood: Mood = tone === "ok" ? "happy" : tone === "no" ? "oops" : "neutral";
    if (look !== "adult") av.innerHTML = coachHTML(look, mood);
  };
  let watched = false, finished = 0;
  root.querySelector<HTMLButtonElement>("[data-hint]")!.onclick = () => { if (e.ex.hint) say(tx(e.ex.hint)); };
  const cleanup = runExercise(forLook(e.ex, look), {
    board, extra: root.querySelector("[data-extra]")!, say,
    status: html => { root.querySelector("[data-status]")!.innerHTML = html; },
    done: mistakes => { finished = mistakes; watchBtn.hidden = true; btn.disabled = false; btn.focus(); },
    offerWatch: run => {
      watchBtn.hidden = false;
      watchBtn.onclick = async () => { watched = true; watchBtn.disabled = true; try { await run(); } finally { watchBtn.disabled = false; } };
    },
  });
  btn.onclick = () => {
    const clean = finished === 0 && !watched;
    if (review) { P.reviewed(e.id, clean); go("#/endgames/review"); return; }
    P.markDone(e.id, "play"); P.joinReview(e.id);
    sound.complete();
    root.innerHTML = `<div class="screen donescreen"><div class="complete">
      <div class="trophy">${icon("trophy")}</div><h1>${e.claim === "win" ? t("egDoneWin") : t("egDoneHold")}</h1><p>${tx(e.title)}</p>
      ${look !== "adult" ? `<div class="av doneav">${coachHTML(look, "cheer")}</div>` : ""}</div>
      <div class="actions" style="flex-direction:column">
        ${nextAfter(e) ? `<button class="btn wide gold" data-nexteg>${t("egNextOne")} ${icon("arrowRight")}</button>` : ""}
        <button class="btn ghost wide" data-list>${t("egBackToList")}</button></div></div>`;
    if (clean) confetti(root.querySelector(".screen")!);
    const n = nextAfter(e);
    root.querySelector<HTMLButtonElement>("[data-nexteg]")?.addEventListener("click", () => go(`#/endgames/${n!.id}`));
    root.querySelector<HTMLButtonElement>("[data-list]")!.onclick = () => go("#/endgames");
  };
  return () => { cleanup(); board.destroy(); };
}
const nextAfter = (e: Endgame) => ENDGAMES.slice(ENDGAMES.indexOf(e) + 1).find(x => !P.learnt(x.id));

// ---------- the review ----------
export function reviewEndgames(root: HTMLElement, go: Go): () => void {
  const due = P.dueEndgames();
  if (!due.length) {
    root.innerHTML = `<div class="screen matespage">${bar(t("egReviewTitle"), "#/endgames")}
      <div class="hero"><div class="trophy light">${icon("check")}</div><h1>${t("matesReviewNone")}</h1></div></div>`;
    wireBack(root, go);
    return () => {};
  }
  root.innerHTML = `<div class="screen matespage">${bar(t("egReviewTitle"), "#/endgames")}
    <p class="muted">${fill(t("matesDueN"), { n: num(due.length) })}</p>
    <div class="botlist">${due.map(({ eg }) => `<button class="botcard mrow" data-r="${eg.id}">${mini(eg)}<span class="grow"><b>${tx(eg.title)}</b><small>${claimTag(eg)} ${tx(eg.about)}</small></span>${icon("play", "go")}</button>`).join("")}</div></div>`;
  wireBack(root, go);
  root.querySelectorAll<HTMLButtonElement>("[data-r]").forEach(b => b.onclick = () => go(`#/endgames/${b.dataset.r}/play?review`));
  return () => {};
}
