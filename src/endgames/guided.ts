// "Play the idea" for an endgame (DECISIONS #149, #150): the learner plays a FIXED, proved line with every move of theirs
// shown (the green box on the square to go to, the piece to move glowing, as in the checkmates' "Do it with help"); the
// other side's replies are part of the line and play themselves. The lines are worked out ahead of time with a deeper
// search than a phone can afford (test/eg-lines.build.test.ts → src/content/endgame-lines.json), because following the
// phone engine's own best moves could shuffle into a draw by repetition in a won king-and-pawn ending. No engine runs here.
import { Chess, type Square as CjSquare } from "chess.js";
import type { Board } from "../chess/board";
import { placementFromFen, type Square } from "../chess/types";
import { num, t } from "../i18n";
import { checkSquare, refusal } from "../lesson/exercises";
import type { EngineVsExercise } from "../lesson/types";
import { sound } from "../sound";

export interface GuidedEnv { board: Board; say(html: string, tone?: "ok" | "no" | "info"): void; status(html: string): void }
export interface GuidedLine { fen: string; moves: string[] }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Plays one guided line. `done(true)` is called once, when the line is played to its end (the goal met, or the draw held). */
export function runGuided(env: GuidedEnv, ex: EngineVsExercise, line: GuidedLine, done: (ok: boolean) => void): () => void {
  const g = new Chess(line.fen), me = g.turn();
  let alive = true, busy = true, i = 0, mine = 0, last: [Square, Square] | undefined;
  const total = line.moves.filter((_, k) => k % 2 === 0).length;   // the learner is to move at the start of every line
  const want = () => (i < line.moves.length && g.turn() === me ? line.moves[i] : null);
  const draw = (anim = false) => {
    const w = !busy ? want() : null;
    const marks = w ? { best: [w.slice(2, 4) as Square], glow: [w.slice(0, 2) as Square] } : {};
    env.board.set(placementFromFen(g.fen()), { lastMove: last, check: checkSquare(g), ...marks }, anim ? last : undefined);
  };
  const count = () => env.status(ex.goal === "hold" ? `${t("movesLeft")} <b>${num(Math.max(0, total - mine))}</b>` : `${t("guideMoves")} <b>${num(mine)}</b>`);
  const play = (uci: string) => {
    const mv = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    last = [mv.from as Square, mv.to as Square]; i++; sound[mv.captured ? "capture" : "move"](); draw(true);
  };
  async function next() {
    busy = true; draw();
    while (alive && i < line.moves.length && g.turn() !== me) { await wait(650); if (!alive) return; play(line.moves[i]); }
    if (!alive) return;
    if (i >= line.moves.length) { busy = true; draw(); done(true); return; }
    busy = false; draw(); env.say(t("guideYourMove"));
  }
  env.board.setFlip(me === "b");
  env.board.interact({
    canPick: s => { if (busy) return t("engineThinking"); const p = g.get(s as CjSquare); return p && p.color === me ? true : t("whyNotYours"); },
    targets: s => g.moves({ square: s as CjSquare, verbose: true }).map(m => m.to as Square),
    onTap: () => {},
    onMove: (from, to) => {
      const w = want();
      if (busy || !w) return;
      const legal = g.moves({ square: from as CjSquare, verbose: true }).filter(m => m.to === to);
      if (!legal.length) { env.board.shake(to); env.say(refusal(g.fen(), from, to), "no"); return; }
      if (from + to !== w.slice(0, 4)) { env.board.shake(to); sound.wrong(); env.say(t("guideFollow"), "no"); return; }
      busy = true; mine++; play(w); count();
      env.say(t("guideGood"), "ok");
      void next();
    },
  });
  draw(); count();
  void next();
  return () => { alive = false; env.board.setFlip(false); };
}
