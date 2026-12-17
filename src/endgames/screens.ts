// "Learn all the endgames" (DECISIONS #148, steps changed by #149): the grouped list (#/endgames), one endgame
// (#/endgames/<id>) and its steps (#/endgames/<id>/idea | yourself | test), and the review (#/endgames/review).
// The user's order: PLAY THE IDEA five times with the computer showing every move (five different positions: the position,
// its mirror images and Stockfish-proved extras), then PLAY IT YOURSELF (the Endgame ladder's runner, with the hint and
// "Watch me do it"), then the TEST (the same runner with no help, on a position you have not just played). Passing all
// three opens the next endgame; they open one at a time, in order.
import { Chess } from "chess.js";
import { Board } from "../chess/board";
import { pieceHTML } from "../chess/pieces";
import { type Square, placementFromFen } from "../chess/types";
import { coachHTML, type Mood } from "../coach";
import { EG_GROUPS, ENDGAMES, endgameById, type Endgame } from "../content/endgames";
import { num, t, tx } from "../i18n";
import { icon } from "../icons";
import { checkSquare, runExercise } from "../lesson/exercises";
import { forLook } from "../lesson/help";
import { sound } from "../sound";
import { store } from "../store";
import { cardHTML } from "../ui/ccard";
import { bannerHTML } from "../ui/banner";
import { confetti } from "../celebrate";
import * as P from "./progress";
import { runGuided } from "./guided";
import { ideaLines, testPosition, withRoom } from "./variants";

type Go = (h: string) => void;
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
    const learnt = P.learnt(e.id), open = P.isOpen(e.id);
    const bars = P.STEPS.map(s => `<i class="${P.stepDone(e.id, s) ? "on" : ""}"></i>`).join("");
    if (!open) return `<button class="botcard mrow locked" data-locked aria-disabled="true" title="${t("egLockedRow")}">${mini(e)}
      <span class="grow"><b>${tx(e.title)}</b><small>${icon("lock")} ${t("egLockedRow")}</small></span></button>`;
    return `<button class="botcard mrow ${learnt ? "learnt" : ""}" data-e="${e.id}">${mini(e)}
      <span class="grow"><b>${tx(e.title)}${learnt ? ` <span class="mtick" aria-label="${t("matesLearntTick")}">${icon("check")}</span>` : ""}</b><small>${claimTag(e)} ${tx(e.about)}</small>
        <span class="mbars" role="img" aria-label="${t("egBarsLabel")}">${bars}</span></span>${icon("arrowRight", "go")}</button>`;
  };
  root.innerHTML = `<div class="screen mateshub hasbanner">${bar(t("egAllTitle"), "#/")}
    ${bannerHTML("endgames", t("egAllTitle"))}
    <p class="muted">${t("egAllAbout")}</p>
    <div class="mhead"><b>${fill(t("egAllLearnt"), { n: num(n), m: num(total) })}</b>
      <div class="ubar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${Math.round((n / Math.max(1, total)) * 100)}%"></i></div></div>
    ${cards ? `<button class="botcard" data-review><span class="grow"><b>${t("egReviewTitle")}</b><small>${due ? fill(t("matesDueN"), { n: num(due) }) : t("matesReviewNone")}</small></span>${icon("arrowRight", "go")}</button>` : ""}
    ${EG_GROUPS.map(g => { const list = ENDGAMES.filter(e => e.group === g.group); return list.length ? `<h2 class="sec">${tx(g.title)}</h2><div class="botlist">${list.map(row).join("")}</div>` : ""; }).join("")}
  </div>`;
  wireBack(root, go);
  root.querySelectorAll<HTMLButtonElement>("[data-e]").forEach(b => b.onclick = () => go(`#/endgames/${b.dataset.e}`));
  root.querySelectorAll<HTMLButtonElement>("[data-locked]").forEach(b => b.onclick = () => void b.animate([{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], 250));
  root.querySelector<HTMLButtonElement>("[data-review]")?.addEventListener("click", () => go("#/endgames/review"));
}

// ---------- one endgame ----------
export function endgamePage(root: HTMLElement, id: string, go: Go): () => void {
  const e = endgameById(id);
  if (!e || !P.isOpen(id)) { go("#/endgames"); return () => {}; }
  const first = P.STEPS.find(s => !P.stepDone(id, s));
  const step = (s: P.EgStep, n: number, title: string, sub: string) =>
    `<button class="li ${P.stepDone(id, s) ? "done" : s === first ? "current" : ""}" data-step="${s}"><span class="ring"><span>${P.stepDone(id, s) ? icon("check") : num(n)}</span></span>
      <span class="grow"><b>${title}</b><small>${sub}</small></span>${icon("play")}</button>`;
  const inReview = !!store.get().endgames?.cards[P.cardKey(id)];
  root.innerHTML = `<div class="screen matespage">${bar(tx(e.title), "#/endgames")}
    <p class="muted">${claimTag(e)} ${tx(e.goal)}</p>
    <div class="frame"><div class="boardwrap" data-board></div></div>
    <div class="lslist">
      ${step("idea", 1, t("egIdea"), fill(t("egIdeaSub"), { n: num(P.ideaCount(id)), m: num(P.IDEA_N) }))}
      ${step("yourself", 2, e.claim === "win" ? t("egPlayWin") : t("egPlayHold"), t("egPlaySub"))}
      ${step("test", 3, t("egTest"), t("egTestSub"))}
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
  if (!e || !P.isOpen(id)) { go("#/endgames"); return () => {}; }
  if (step === "idea") return ideaStep(root, e, go);
  if (step === "yourself") return playStep(root, e, go, review ? "review" : "yourself");
  if (step === "test") return playStep(root, e, go, "test");
  go(`#/endgames/${id}`);
  return () => {};
}

/** Play the idea: five guided positions in a row; the first explains the idea with the slides' words. */
function ideaStep(root: HTMLElement, e: Endgame, go: Go): () => void {
  const list = ideaLines(e, P.IDEA_N);
  let at = Math.min(P.ideaCount(e.id), P.IDEA_N - 1), stop: (() => void) | null = null, board: Board | null = null;
  const teardown = () => { stop?.(); stop = null; board?.destroy(); board = null; };
  const render = () => {
    teardown();
    root.innerHTML = `<div class="screen matespage cardscreen">${bar(tx(e.title), `#/endgames/${e.id}`)}
      <div class="progressdots">${list.map((_, i) => `<i class="${i < at ? "done" : i === at ? "on" : ""}"></i>`).join("")}</div>
      <p class="status"><b>${fill(t("egIdeaOf"), { n: num(at + 1), m: num(list.length) })}</b></p>
      <div class="frame"><div class="boardwrap" data-board></div></div>
      ${cardHTML({ title: tx(e.title), status: `<div class="status"><span data-status></span></div>`, body: `<div class="bubble" data-say aria-live="polite"></div>` })}
      <div class="actions pin" data-actions></div></div>`;
    wireBack(root, go);
    board = new Board(root.querySelector("[data-board]")!, { coords: true });
    const bubble = root.querySelector<HTMLElement>("[data-say]")!;
    const say = (html: string, tone: "ok" | "no" | "info" = "info") => { bubble.innerHTML = (tone === "info" ? "" : icon(tone, "tone")) + html; bubble.className = `bubble ${tone === "info" ? "" : tone}`; };
    const intro = tx(e.learn[Math.min(at, e.learn.length - 1)].text);
    stop = runGuided({ board, say: (h, tone) => say(tone === "ok" || tone === "no" ? h : `${intro}<br><b>${h}</b>`, tone), status: h => { root.querySelector("[data-status]")!.innerHTML = h; } }, e.ex, list[at], ok => {
      const actions = root.querySelector<HTMLElement>("[data-actions]")!;
      if (!ok) {   // should not happen when the shown moves are played; offer the same position again
        say(t("guideAgain"), "no");
        actions.innerHTML = `<button class="btn" data-again>${t("retry")}</button>`;
        actions.querySelector<HTMLButtonElement>("[data-again]")!.onclick = render;
        return;
      }
      P.markDone(e.id, `i${at + 1}`); sound.correct();
      const last = at >= list.length - 1;
      if (last) P.markDone(e.id, "idea");
      say(last ? t("egIdeaDone") : fill(t("egIdeaOne"), { n: num(at + 1), m: num(list.length) }), "ok");
      actions.innerHTML = `<button class="btn" data-next>${last ? `${e.claim === "win" ? t("egPlayWin") : t("egPlayHold")} ${icon("arrowRight")}` : t("egIdeaNext")}</button>`;
      actions.querySelector<HTMLButtonElement>("[data-next]")!.onclick = () => { if (last) go(`#/endgames/${e.id}/yourself`); else { at++; render(); } };
    });
  };
  render();
  return teardown;
}

/** Play it: the Endgame ladder's engineVs runner, with the coach, the hint and "Watch me do it". */
function playStep(root: HTMLElement, e: Endgame, go: Go, mode: "yourself" | "test" | "review"): () => void {
  const look = store.get().look, review = mode === "review", test = mode === "test", back = review ? "#/endgames/review" : `#/endgames/${e.id}`;
  // the test: no hint, no "Watch me do it", and a position the learner did not just play
  const ex = withRoom(e, test ? { ...e.ex, fen: testPosition(e) } : e.ex);
  root.innerHTML = `<div class="screen matespage cardscreen">${bar(tx(e.title), back)}
    <div class="frame"><div class="boardwrap" data-board></div></div>
    <div class="extra" data-extra></div>
    ${cardHTML({ title: tx(e.title), status: `<div class="status" data-status></div>`, body: `<div class="av" data-av>${coachHTML(look)}</div><div class="bubble" data-say aria-live="polite"></div>` })}
    ${test ? `<p class="note">${t("egTestNote")}</p>` : ""}
    <div class="actions pin">
      ${test ? "" : `<button class="btn ghost" data-hint>${icon("hint")} ${t("hint")}</button>`}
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
  root.querySelector<HTMLButtonElement>("[data-hint]")?.addEventListener("click", () => { if (e.ex.hint) say(tx(e.ex.hint)); });
  const cleanup = runExercise(test ? ex : forLook(ex, look), {
    board, extra: root.querySelector("[data-extra]")!, say,
    status: html => { root.querySelector("[data-status]")!.innerHTML = html; },
    done: mistakes => { finished = mistakes; watchBtn.hidden = true; btn.disabled = false; btn.focus(); },
    offerWatch: test ? undefined : run => {
      watchBtn.hidden = false;
      watchBtn.onclick = async () => { watched = true; watchBtn.disabled = true; try { await run(); } finally { watchBtn.disabled = false; } };
    },
  });
  btn.onclick = () => {
    const clean = finished === 0 && !watched;
    if (review) { P.reviewed(e.id, clean); go("#/endgames/review"); return; }
    if (!test) { P.markDone(e.id, "yourself"); go(`#/endgames/${e.id}/test`); return; }
    P.markDone(e.id, "test"); P.joinReview(e.id);
    sound.complete();
    root.innerHTML = `<div class="screen donescreen"><div class="complete">
      <div class="trophy">${icon("trophy")}</div><h1>${t("egPassed")}</h1><p>${tx(e.title)}</p>
      ${nextAfter(e) ? `<p class="note">${icon("lock")} ${fill(t("egUnlocked"), { n: tx(nextAfter(e)!.title) })}</p>` : ""}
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
  root.querySelectorAll<HTMLButtonElement>("[data-r]").forEach(b => b.onclick = () => go(`#/endgames/${b.dataset.r}/yourself?review`));
  return () => {};
}
