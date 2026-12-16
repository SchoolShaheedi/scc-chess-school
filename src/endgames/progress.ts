// Progress in "Learn all the endgames" (DECISIONS #148), kept in `store.endgames` and merged by src/merge.ts like the checkmates.
//   done[id]  the steps done: "see" (the slides), "watch" (the computer played it), "play" (you won it, or held the draw)
//   cards["eg:<id>"]  the spaced-review card; an endgame joins the review once you have played it
// The review boxes are the openings' (src/openings/srs.ts): 1, 3, 7, 14, 30 days. Pure over the store, no DOM.
import { ENDGAMES, type Endgame } from "../content/endgames";
import { isDue, newCard, review, type Card } from "../openings/srs";
import { store, today } from "../store";

export const STEPS = ["see", "watch", "play"] as const;
export type EgStep = (typeof STEPS)[number];
export const cardKey = (id: string) => `eg:${id}`;
const empty = () => ({ done: {}, cards: {} } as NonNullable<ReturnType<typeof store.get>["endgames"]>);

export const doneKeys = (id: string): string[] => store.get().endgames?.done[id] ?? [];
export const stepDone = (id: string, s: EgStep) => doneKeys(id).includes(s);
export function markDone(id: string, key: EgStep) {
  const e = store.get().endgames ?? empty(), have = e.done[id] ?? [];
  if (!have.includes(key)) store.set({ endgames: { ...e, done: { ...e.done, [id]: [...have, key] } } });
}
/** Learnt: seen, watched and played (won, or the draw held). */
export const learnt = (id: string) => STEPS.every(s => stepDone(id, s));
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
