// Mirror images of a position (DECISIONS #149): chess is unchanged by swapping the a- and h-sides of the board (when no
// castling right is left: castling is the one rule that is not symmetric) and by swapping the colours (turning the board
// round, White for Black). So a proved position's mirror images are proved too: the same result with the same method,
// which is how "Play the idea" gets five different positions of one idea. Pure; tested in test/symmetry.test.ts.

export type Sym = "id" | "mirror" | "swap" | "both";
export const SYMS: Sym[] = ["id", "mirror", "swap", "both"];

const FILES = "abcdefgh";
const mFile = (f: string) => FILES[7 - FILES.indexOf(f)];
const sRank = (r: string) => String(9 - +r);

/** A square under the symmetry. */
export function mapSquare(sq: string, s: Sym): string {
  let f = sq[0], r = sq[1];
  if (s === "mirror" || s === "both") f = mFile(f);
  if (s === "swap" || s === "both") r = sRank(r);
  return f + r;
}
/** A UCI move under the symmetry (a promotion letter is kept: the colour is in the piece, not the letter). */
export const mapUci = (uci: string, s: Sym) => mapSquare(uci.slice(0, 2), s) + mapSquare(uci.slice(2, 4), s) + uci.slice(4);

/** A FEN under the symmetry, or null when it cannot be mirrored (a castling right is still there and the a-h mirror is asked). */
export function mapFen(fen: string, s: Sym): string | null {
  if (s === "id") return fen;
  const [board, turn, castle, ep, half = "0", full = "1"] = fen.split(" ");
  const mirror = s === "mirror" || s === "both", swap = s === "swap" || s === "both";
  if (mirror && castle !== "-") return null;
  let rows = board.split("/");
  if (mirror) rows = rows.map(r => [...r].reverse().join(""));
  if (swap) rows = rows.reverse().map(r => [...r].map(c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(""));
  const t = swap ? (turn === "w" ? "b" : "w") : turn;
  const c = castle === "-" ? "-" : swap ? [...castle].map(x => (x === x.toUpperCase() ? x.toLowerCase() : x.toUpperCase())).sort((a, b) => (a === a.toUpperCase() ? 0 : 1) - (b === b.toUpperCase() ? 0 : 1) || "KQkq".indexOf(a) - "KQkq".indexOf(b)).join("") : castle;
  const e = ep === "-" ? "-" : mapSquare(ep, s);
  return `${rows.join("/")} ${t} ${c} ${e} ${half} ${full}`;
}
