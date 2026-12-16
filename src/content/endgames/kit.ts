// The shape of an endgame in "Learn all the endgames" (DECISIONS #148), shared by the group files and the catalogue.
import type { Text } from "../../lesson/types";
import { rungById, type Rung } from "../ladder";

export type EgGroup = "mates" | "pawns" | "rooks" | "queens" | "minors" | "draws";
export const EG_GROUPS: { group: EgGroup; title: Text }[] = [
  { group: "mates", title: { en: "Basic mates", pa: "ਮੁੱਢਲੀਆਂ ਮਾਤਾਂ" } },
  { group: "pawns", title: { en: "Pawn endings", pa: "ਪਿਆਦਿਆਂ ਦੀ ਅੰਤਲੀ ਖੇਡ" } },
  { group: "rooks", title: { en: "Rook endings", pa: "ਹਾਥੀ ਦੀ ਅੰਤਲੀ ਖੇਡ" } },
  { group: "queens", title: { en: "Queen endings", pa: "ਰਾਣੀ ਦੀ ਅੰਤਲੀ ਖੇਡ" } },
  { group: "minors", title: { en: "Bishops and knights", pa: "ਊਠ ਅਤੇ ਘੋੜੇ" } },
  { group: "draws", title: { en: "Draws and fortresses", pa: "ਬਰਾਬਰੀ ਅਤੇ ਕਿਲ੍ਹੇ" } },
];

export interface Endgame extends Rung {
  group: EgGroup;
  /** One line in plain words, for the list. */
  about: Text;
}

/** An Endgame ladder rung, reused as it is in the catalogue (the ladder keeps its own stars; this keeps the steps). */
export function fromLadder(id: string, group: EgGroup, about: Text): Endgame {
  const r = rungById(id);
  if (!r) throw new Error(`no ladder rung "${id}"`);
  return { ...r, group, about };
}

