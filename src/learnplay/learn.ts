// Learn & play (DECISIONS #139): the pure part, DOM-free and tested in test/learnplay.test.ts.
// You pick an opening from the course and a level; the computer answers at that level, keeping to the opening's own
// line while you do. On every turn two moves are suggested (#142): gold for the opening's move or the best (named
// Checkmate, Brilliant, Great or Best), silver for a second one nearly as good; after your move a meter, a coloured
// strip, a badge and the coach say how it went.
import type { Text } from "../lesson/types";
import { BOTS, type Bot } from "../bots/bots";
import { COURSE, type CourseOpening } from "../content/course";
import { label as gradeLabel, whiteWin } from "../review/grade";
import type { Score } from "../engine/uci";

export type Level = "easy" | "medium" | "hard" | "veryhard" | "expert" | "master";
export const LEVEL_IDS: Level[] = ["easy", "medium", "hard", "veryhard", "expert", "master"];

const bot = (id: string) => BOTS.find(b => b.id === id)!;
/** Six levels up to ~3000 (DECISIONS #144, the user's pick). Easy and Medium are Chakor and Cheeta as they are; the
 *  others are the bots with their pictures and names, set stronger here. The ratings are targets like every bot's
 *  (bots.ts), not measured: Master is the engine at full strength with a deep search, which plays well above 2800.
 *  `temp` must stay above 0 (chooseMove divides by it). */
export const LEVELS: Record<Level, Bot> = {
  easy: bot("kesri"),
  medium: bot("ghorsavaar"),
  hard: { ...bot("teer"), rating: 1500, depth: 8, spread: 4, temp: 55, careless: 0.03 },
  veryhard: { ...bot("bhediya"), rating: 2000, depth: 11, spread: 2, temp: 18, careless: 0.002 },
  expert: { ...bot("baaz"), rating: 2500, depth: 14, spread: 2, temp: 4, careless: 0 },
  master: { ...bot("bagh"), rating: 3000, depth: 16, spread: 2, temp: 1, careless: 0 },
};

/** The clocks Learn & play offers (DECISIONS #145): the same ids as the bot game's, so its clock code runs them. */
export const LEARN_CLOCKS = ["none", "10", "5", "3+2"] as const;
export type LearnClock = typeof LEARN_CLOCKS[number];

export const learnOpening = (id: string): CourseOpening | undefined => COURSE.find(o => o.id === id);

/** The opening's line, while the game is still on it: the next move and the course's note for it. */
export function bookNext(o: CourseOpening, played: string[]): { san: string; note?: Text } | null {
  const line = o.main.moves;
  if (played.length >= line.length) return null;
  for (let i = 0; i < played.length; i++) if (played[i] !== line[i]) return null;
  return { san: line[played.length], note: o.main.notes[played.length] };
}

/** Your chance of winning, 0..100, from a score given for the side to move. */
export const myWin = (score: Score, sideToMove: "w" | "b", me: "w" | "b") => {
  const w = whiteWin(score, sideToMove === "w");
  return me === "w" ? w : 100 - w;
};

export type LearnLabel = "brilliant" | "great" | "book" | "best" | "good" | "inaccuracy" | "mistake" | "blunder";
/** A great move (DECISIONS #141, like chess.com's): the best move is at least this many points of win chance better
 *  than the second best, so it is the one strong move. A star shows it, and playing it is graded Great. */
export const GREAT_GAP = 15;
export const isGreatSpot = (gap: number) => gap >= GREAT_GAP;
/** The second suggestion (DECISIONS #142) is shown when it is nearly as good as the first: within this many points. */
export const ALSO_GOOD = 10;
/** Grade your move from your win chance before and after it (the Game Review's thresholds, DECISIONS #73).
 *  A move of the opening's own line is "book" unless it threw away 10 points or more. */
export function gradeMove(before: number, after: number, playedBest: boolean, inBook: boolean, gap = 0, sacrifice = false): { label: LearnLabel; drop: number } {
  const drop = Math.max(0, before - after);
  if (inBook && drop < 10) return { label: "book", drop };
  if (playedBest && isGreatSpot(gap)) return { label: sacrifice ? "brilliant" : "great", drop };
  return { label: gradeLabel(drop, playedBest), drop };
}
/** Mistakes and blunders pause the game with "Try again" (the user's pick, 2026-12-01). */
export const pauses = (l: LearnLabel) => l === "mistake" || l === "blunder";

/** Mate for the side to move, in moves (1 = mate now), or null. */
export const mateIn = (s: Score): number | null => (s.mate !== undefined && s.mate > 0 ? s.mate : null);

