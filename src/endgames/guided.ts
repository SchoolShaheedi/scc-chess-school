// "Play the idea" for an endgame (DECISIONS #149): the learner plays the position with the computer showing every move
// (the green box on the square to go to, the piece to move glowing, as in the checkmates' "Do it with help"); the other
// side answers with Stockfish's best move. The learner must play the shown move. It ends when the goal is met (mate,
// promotion, the pieces gone) or, for a draw, when the moves run out or a draw by rule comes.
import { Chess, type Square as CjSquare } from "chess.js";
import type { Board } from "../chess/board";
import { engineGoalMet } from "../chess/rules";
import { placementFromFen, type Square } from "../chess/types";
import { getEngine } from "../engine/browser";
import { num, t } from "../i18n";
import { checkSquare, refusal } from "../lesson/exercises";
import type { EngineVsExercise } from "../lesson/types";
import { sound } from "../sound";

export interface GuidedEnv { board: Board; say(html: string, tone?: "ok" | "no" | "info"): void; status(html: string): void }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Plays one guided position. `done(ok)` is called once: ok = the goal was met (or the draw held). */
export function runGuided(env: GuidedEnv, ex: EngineVsExercise, fen: string, done: (ok: boolean) => void): () => void {
  const g = new Chess(fen), me = g.turn(), depth = Math.min(ex.depth ?? 14, 14);
  let alive = true, busy = true, want: string | null = null, moves = 0, last: [Square, Square] | undefined, finished = false;
  const draw = (anim = false) => {
    const marks = want && !busy ? { best: [want.slice(2, 4) as Square], glow: [want.slice(0, 2) as Square] } : {};
    env.board.set(placementFromFen(g.fen()), { lastMove: last, check: checkSquare(g), ...marks }, anim ? last : undefined);
  };
  const count = () => env.status(`${t("movesLeft")} <b>${num(Math.max(0, ex.maxMoves - moves))}</b>`);
  const end = (ok: boolean) => { if (finished) return; finished = true; busy = true; want = null; draw(); done(ok); };
  const best = async () => { const a = await getEngine().analyse(g.fen(), { depth, movetime: 4000 }); return a.best && a.best.length >= 4 ? a.best : null; };

  /** After any move: is it over? */
  const over = (mv: { color: string; promotion?: string } & Parameters<typeof engineGoalMet>[3]): boolean => {
    if (g.isCheckmate()) { end(mv.color === me); return true; }
    if (g.isGameOver()) { end(ex.goal === "hold"); return true; }
    if (mv.color === me && ex.goal !== "hold" && engineGoalMet(g, me, ex.goal, mv)) { end(true); return true; }
    if (ex.goal === "wipe" && engineGoalMet(g, me, "wipe")) { end(true); return true; }
    if (mv.color === me && moves >= ex.maxMoves) { end(ex.goal === "hold"); return true; }
    return false;
  };
  /** Their move (if it is theirs), then show the learner's next move. */
  async function next() {
    busy = true; want = null; draw();
    try {
      if (g.turn() !== me) {
        await wait(500); if (!alive) return;
        const r = await best(); if (!alive || !r) return;
        const mv = g.move({ from: r.slice(0, 2), to: r.slice(2, 4), promotion: r[4] });
        last = [mv.from as Square, mv.to as Square]; sound[mv.captured ? "capture" : "move"](); draw(true);
        if (over(mv)) return;
      }
      const w = await best(); if (!alive) return;
      if (!w) { end(ex.goal === "hold"); return; }
      want = w; busy = false; draw();
      env.say(t("guideYourMove"));
    } catch { if (alive) { env.say(t("whyFail"), "no"); busy = false; } }
  }
  env.board.setFlip(me === "b");
  env.board.interact({
    canPick: s => { if (busy || finished) return t("engineThinking"); const p = g.get(s as CjSquare); return p && p.color === me ? true : t("whyNotYours"); },
    targets: s => g.moves({ square: s as CjSquare, verbose: true }).map(m => m.to as Square),
    onTap: () => {},
    onMove: (from, to) => {
      if (busy || finished || !want) return;
      const legal = g.moves({ square: from as CjSquare, verbose: true }).filter(m => m.to === to);
      if (!legal.length) { env.board.shake(to); env.say(refusal(g.fen(), from, to), "no"); return; }
      if (from + to !== want.slice(0, 4)) { env.board.shake(to); sound.wrong(); env.say(t("guideFollow"), "no"); return; }
      const mv = g.move({ from, to, promotion: want[4] ?? legal[0].promotion }); moves++;
      last = [from, to]; sound[mv.captured ? "capture" : "move"](); want = null; busy = true; draw(true); count();
      env.say(t("guideGood"), "ok");
      if (!over(mv)) void next();
    },
  });
  draw(); count();
  void next();
  return () => { alive = false; env.board.setFlip(false); };
}
