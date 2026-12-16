// Progress in "Learn all the endgames" (DECISIONS #148), kept in `store.endgames` and merged by src/merge.ts like the checkmates.
//   done[id]  the steps done (#149, the user's order): "i1".."i5" each guided position of "Play the idea", then "idea"
//             (all five), "yourself" (won or held with help at hand), "test" (won or held with no help)
//   cards["eg:<id>"]  the spaced-review card; an endgame joins the review once you have played it
// The review boxes are the openings' (src/openings/srs.ts): 1, 3, 7, 14, 30 days. Pure over the store, no DOM.
import { ENDGAMES, type Endgame } from "../content/endgames";
import { isDue, newCard, review, type Card } from "../openings/srs";
import { store, today, unlockAll } from "../store";

export const STEPS = ["idea", "yourself", "test"] as const;
/** How many guided positions "Play the idea" asks for (the user: "make it do it five times"). */
export const IDEA_N = 5;
export type EgStep = (typeof STEPS)[number];
export const cardKey = (id: string) => `eg:${id}`;
const empty = () => ({ done: {}, cards: {} } as NonNullable<ReturnType<typeof store.get>["endgames"]>);

export const doneKeys = (id: string): string[] => store.get().endgames?.done[id] ?? [];
export const stepDone = (id: string, s: EgStep) => doneKeys(id).includes(s);
export function markDone(id: string, key: EgStep | `i${number}`) {
  const e = store.get().endgames ?? empty(), have = e.done[id] ?? [];
  if (!have.includes(key)) store.set({ endgames: { ...e, done: { ...e.done, [id]: [...have, key] } } });
}
/** How many guided positions are done. */
export const ideaCount = (id: string) => doneKeys(id).filter(k => /^i\d$/.test(k)).length;
/** Passed: played the idea five times, played it yourself, and passed the test. Passing opens the next endgame. */
export const learnt = (id: string) => STEPS.every(s => stepDone(id, s));
/** Open: the first endgame, any passed one, or the one right after a passed one (#149: one at a time, in order). */
export function isOpen(id: string): boolean {
  if (unlockAll()) return true;
  const i = ENDGAMES.findIndex(e => e.id === id);
  return i <= 0 || learnt(id) || learnt(ENDGAMES[i - 1].id);
}
export const learntCount = () => ENDGAMES.filter(e => learnt(e.id)).length;

/** Joins the review (once, the first time the endgame is played to the end). */
export function joinReview(id: string) {
  const e = store.get().endgames ?? empty();
  if (e.cards[cardKey(id)]) return;
  store.set({ endgames: { ...e, cards: { ...e.cards, [cardKey(id)]: newCard(today()) } } });
}
export const myCards = (): { eg: Endgame; card: Card }[] =>
  ENDGAMES.flatMap(eg => { const c = store.get().endgames?.cards[cardKey(eg.id)]; return c ? [{ eg, card: c }] : []; });
export const dueEndgames = () => myCards().filter(x => isDue(x.card, today()));
export const dueCount = () => dueEndgames().length;
/** A finished review: played cleanly moves it up a box, a slip (failed tries or "Watch me do it") sends it back to tomorrow. */
export function reviewed(id: string, clean: boolean) {
  const e = store.get().endgames ?? empty(), c = e.cards[cardKey(id)] ?? newCard(today());
  store.set({ endgames: { ...e, cards: { ...e.cards, [cardKey(id)]: review(c, clean, today()) } } });
}
