// Learn all the endgames (DECISIONS #148): the basic mates group. Each entry has the Endgame ladder's shape (2-3 slides and an
// "engineVs" position) and is proved by Stockfish in test/endgames.test.ts (ENDGAME_PROOF=1). ALL TEXT DRAFT.
import { fromLadder, type Endgame } from "./kit";

export const D = 14;   // both sides at depth 14, as the ladder and its proofs

export const EG_MATES: Endgame[] = [
  {
    id: "queen-mate", group: "mates", claim: "win",
    title: { en: "King and queen mate", pa: "ਬਾਦਸ਼ਾਹ ਅਤੇ ਰਾਣੀ ਦੀ ਸ਼ਹਿ-ਮਾਤ" },
    about: { en: "Fence their king in with the queen, bring your king, then mate.", pa: "ਰਾਣੀ ਨਾਲ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਘੇਰੋ, ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਲਿਆਓ, ਫਿਰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    goal: { en: "Checkmate with a queen and your king.", pa: "ਰਾਣੀ ਅਤੇ ਬਾਦਸ਼ਾਹ ਨਾਲ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    learn: [
      { text: { en: "Their king stands in the middle. Your queen is a fence: keep her a knight's jump away, so she takes squares from their king and is never in reach. Each move, the fence gets smaller.", pa: "ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਵਿਚਕਾਰ ਖੜ੍ਹਾ ਹੈ। ਤੁਹਾਡੀ ਰਾਣੀ ਇੱਕ ਵਾੜ ਹੈ: ਉਸ ਨੂੰ ਘੋੜੇ ਦੀ ਛਾਲ ਜਿੰਨੀ ਦੂਰ ਰੱਖੋ, ਤਾਂ ਜੋ ਉਹ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਤੋਂ ਖਾਨੇ ਖੋਹੇ ਪਰ ਉਸ ਦੀ ਪਹੁੰਚ ਵਿੱਚ ਨਾ ਆਵੇ। ਹਰ ਚਾਲ ਨਾਲ ਵਾੜ ਛੋਟੀ ਹੁੰਦੀ ਜਾਂਦੀ ਹੈ।" },
        board: { fen: "8/8/8/3k4/8/8/8/1Q2K3 w - - 0 1", arrows: [["b1", "b3"]], highlights: ["d5"], crosses: ["e4"] } },
      { text: { en: "When their king is on the edge, walk your king up beside it. Then the queen gives the last check, guarded by your king. Never put the queen next to their king without that guard, and watch for a stalemate.", pa: "ਜਦੋਂ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਕਿਨਾਰੇ 'ਤੇ ਹੋਵੇ, ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਉਸ ਦੇ ਕੋਲ ਲੈ ਜਾਓ। ਫਿਰ ਰਾਣੀ ਆਖ਼ਰੀ ਸ਼ਹਿ ਦਿੰਦੀ ਹੈ, ਤੁਹਾਡੇ ਬਾਦਸ਼ਾਹ ਦੀ ਰਾਖੀ ਹੇਠ। ਇਸ ਰਾਖੀ ਤੋਂ ਬਿਨਾਂ ਰਾਣੀ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਦੇ ਕੋਲ ਨਾ ਰੱਖੋ, ਅਤੇ ਖੜੋਤ ਤੋਂ ਬਚੋ।" },
        board: { fen: "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", arrows: [["g1", "g7"]], highlights: ["g7"] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/3k4/8/8/8/1Q2K3 w - - 0 1", goal: "mate", maxMoves: 11, depth: D,
      prompt: { en: "Win: checkmate their king. Keep the queen safe, and do not stalemate.", pa: "ਜਿੱਤੋ: ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ। ਰਾਣੀ ਨੂੰ ਬਚਾ ਕੇ ਰੱਖੋ, ਅਤੇ ਖੜੋਤ ਤੋਂ ਬਚੋ।" },
      hint: { en: "Never put the queen next to their king (Qe4+ loses her). Bring your king up (Kd2) and fence them in.", pa: "ਰਾਣੀ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਦੇ ਕੋਲ ਨਾ ਰੱਖੋ (Qe4+ ਨਾਲ ਰਾਣੀ ਮਾਰੀ ਜਾਂਦੀ ਹੈ)। ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਅੱਗੇ ਲਿਆਓ (Kd2) ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਘੇਰੋ।" } },
  },
  {
    id: "rook-mate", group: "mates", claim: "win",
    title: { en: "King and rook mate", pa: "ਬਾਦਸ਼ਾਹ ਅਤੇ ਹਾਥੀ ਦੀ ਸ਼ਹਿ-ਮਾਤ" },
    about: { en: "Cut their king off with the rook, take the opposition, give mate on the edge.", pa: "ਹਾਥੀ ਨਾਲ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੱਟੋ, ਆਹਮੋ-ਸਾਹਮਣਾ ਲਓ, ਕਿਨਾਰੇ 'ਤੇ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    goal: { en: "Checkmate with a rook and your king.", pa: "ਹਾਥੀ ਅਤੇ ਬਾਦਸ਼ਾਹ ਨਾਲ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    learn: [
      { text: { en: "The rook alone cannot mate: your king must help. The rook cuts the board in two, so their king may only live on one side. Then your king walks up and faces theirs.", pa: "ਇਕੱਲਾ ਹਾਥੀ ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦਾ: ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਮਦਦ ਕਰੇਗਾ। ਹਾਥੀ ਬਿਸਾਤ ਨੂੰ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡਦਾ ਹੈ, ਇਸ ਲਈ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਸਿਰਫ਼ ਇੱਕ ਪਾਸੇ ਰਹਿ ਸਕਦਾ ਹੈ। ਫਿਰ ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਅੱਗੇ ਜਾ ਕੇ ਉਨ੍ਹਾਂ ਦੇ ਸਾਹਮਣੇ ਖੜ੍ਹਾ ਹੁੰਦਾ ਹੈ।" },
        board: { fen: "8/8/8/3k4/8/8/8/2R1K3 w - - 0 1", highlights: ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"], arrows: [["e1", "d2"]] } },
      { text: { en: "Take the opposition, then the rook checks from far away along the edge. Their king has no way out: that is mate. Keep the rook a long way from their king, or it is lost.", pa: "ਆਹਮੋ-ਸਾਹਮਣਾ ਲਓ, ਫਿਰ ਹਾਥੀ ਦੂਰੋਂ ਕਿਨਾਰੇ ਦੀ ਕਤਾਰ ਵਿੱਚ ਸ਼ਹਿ ਦਿੰਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਕੋਲ ਨਿਕਲਣ ਦਾ ਰਾਹ ਨਹੀਂ ਰਹਿੰਦਾ: ਇਹੀ ਸ਼ਹਿ-ਮਾਤ ਹੈ। ਹਾਥੀ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਤੋਂ ਦੂਰ ਰੱਖੋ, ਨਹੀਂ ਤਾਂ ਉਹ ਮਾਰਿਆ ਜਾਵੇਗਾ।" },
        board: { fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", arrows: [["h1", "h8"]], highlights: ["h8"] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/3k4/8/8/8/2R1K3 w - - 0 1", goal: "mate", maxMoves: 29, depth: D,
      prompt: { en: "Win: checkmate their king. Never leave the rook where their king can take it.", pa: "ਜਿੱਤੋ: ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ। ਹਾਥੀ ਨੂੰ ਉੱਥੇ ਨਾ ਛੱਡੋ ਜਿੱਥੋਂ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਉਸ ਨੂੰ ਮਾਰ ਸਕੇ।" },
      hint: { en: "Keep the rook far away (Rc2 or Rc7), then walk the king up (Kd2).", pa: "ਹਾਥੀ ਨੂੰ ਦੂਰ ਰੱਖੋ (Rc2 ਜਾਂ Rc7), ਫਿਰ ਬਾਦਸ਼ਾਹ ਨੂੰ ਅੱਗੇ ਲਿਆਓ (Kd2)।" } },
  },
  {
    id: "two-rooks-mate", group: "mates", claim: "win",
    title: { en: "Two rooks: the ladder mate", pa: "ਦੋ ਹਾਥੀ: ਪੌੜੀ ਵਾਲੀ ਸ਼ਹਿ-ਮਾਤ" },
    about: { en: "Two rooks climb the board like a ladder, one check after another, until mate.", pa: "ਦੋ ਹਾਥੀ ਪੌੜੀ ਵਾਂਗ ਬਿਸਾਤ 'ਤੇ ਚੜ੍ਹਦੇ ਹਨ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਸ਼ਹਿ, ਜਦ ਤੱਕ ਸ਼ਹਿ-ਮਾਤ ਨਾ ਹੋ ਜਾਵੇ।" },
    goal: { en: "Checkmate with two rooks.", pa: "ਦੋ ਹਾਥੀਆਂ ਨਾਲ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    learn: [
      { text: { en: "Two rooks do not need the king. One rook checks along a rank, and the other rook stands one rank beyond it so their king cannot step across. Then the rooks swap jobs.", pa: "ਦੋ ਹਾਥੀਆਂ ਨੂੰ ਬਾਦਸ਼ਾਹ ਦੀ ਲੋੜ ਨਹੀਂ। ਇੱਕ ਹਾਥੀ ਲੇਟਵੀਂ ਕਤਾਰ ਵਿੱਚ ਸ਼ਹਿ ਦਿੰਦਾ ਹੈ, ਅਤੇ ਦੂਜਾ ਹਾਥੀ ਉਸ ਤੋਂ ਅਗਲੀ ਕਤਾਰ ਵਿੱਚ ਖੜ੍ਹਾ ਹੁੰਦਾ ਹੈ ਤਾਂ ਜੋ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਉਸ ਪਾਰ ਨਾ ਜਾ ਸਕੇ। ਫਿਰ ਹਾਥੀ ਆਪਣੇ ਕੰਮ ਬਦਲ ਲੈਂਦੇ ਹਨ।" },
        board: { fen: "8/8/8/3k4/8/8/7R/K1R5 w - - 0 1", arrows: [["h2", "h5"]], highlights: ["h5"] } },
      { text: { en: "Each check pushes their king one rank nearer the edge, like climbing a ladder. At the edge the last rook checks, and the other rook closes the next rank: mate.", pa: "ਹਰ ਸ਼ਹਿ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਇੱਕ ਕਤਾਰ ਕਿਨਾਰੇ ਵੱਲ ਧੱਕਦੀ ਹੈ, ਜਿਵੇਂ ਪੌੜੀ ਚੜ੍ਹੀਦੀ ਹੈ। ਕਿਨਾਰੇ 'ਤੇ ਆਖ਼ਰੀ ਹਾਥੀ ਸ਼ਹਿ ਦਿੰਦਾ ਹੈ, ਅਤੇ ਦੂਜਾ ਹਾਥੀ ਅਗਲੀ ਕਤਾਰ ਬੰਦ ਕਰ ਦਿੰਦਾ ਹੈ: ਸ਼ਹਿ-ਮਾਤ।" },
        board: { fen: "k7/8/1R6/8/8/8/8/6RK w - - 0 1", arrows: [["g1", "a1"]], highlights: ["a1"] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/3k4/8/8/7R/K1R5 w - - 0 1", goal: "mate", maxMoves: 8, depth: D, slip: 700,
      prompt: { en: "Win: checkmate their king with the two rooks. Never let their king take a rook.", pa: "ਜਿੱਤੋ: ਦੋ ਹਾਥੀਆਂ ਨਾਲ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ। ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੋਈ ਹਾਥੀ ਮਾਰਨ ਨਾ ਦਿਓ।" },
      hint: { en: "Keep both rooks far from their king, and check along one rank at a time (Rh5+).", pa: "ਦੋਵੇਂ ਹਾਥੀ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਤੋਂ ਦੂਰ ਰੱਖੋ, ਅਤੇ ਇੱਕ ਵੇਲੇ ਇੱਕ ਕਤਾਰ ਵਿੱਚ ਸ਼ਹਿ ਦਿਓ (Rh5+)।" } },
  },
  {
    id: "two-bishops-mate", group: "mates", claim: "win",
    title: { en: "Two bishops mate", pa: "ਦੋ ਊਠਾਂ ਦੀ ਸ਼ਹਿ-ਮਾਤ" },
    about: { en: "Two bishops side by side make a wall; your king helps drive theirs into a corner.", pa: "ਦੋ ਊਠ ਨਾਲ-ਨਾਲ ਖੜ੍ਹ ਕੇ ਕੰਧ ਬਣਾਉਂਦੇ ਹਨ; ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੋਨੇ ਵੱਲ ਧੱਕਦਾ ਹੈ।" },
    goal: { en: "Checkmate with two bishops and your king.", pa: "ਦੋ ਊਠਾਂ ਅਤੇ ਬਾਦਸ਼ਾਹ ਨਾਲ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    learn: [
      { text: { en: "You have one bishop of each colour. Put them side by side on neighbouring diagonals: together they make a wall that their king cannot cross. Walk the wall forward and your king comes behind.", pa: "ਤੁਹਾਡੇ ਕੋਲ ਹਰ ਰੰਗ ਦਾ ਇੱਕ ਊਠ ਹੈ। ਉਨ੍ਹਾਂ ਨੂੰ ਨਾਲ-ਨਾਲ ਦੀਆਂ ਤਿਰਛੀਆਂ ਲਕੀਰਾਂ 'ਤੇ ਰੱਖੋ: ਮਿਲ ਕੇ ਉਹ ਇੱਕ ਕੰਧ ਬਣਾਉਂਦੇ ਹਨ ਜੋ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਪਾਰ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਕੰਧ ਨੂੰ ਅੱਗੇ ਤੋਰੋ ਅਤੇ ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਪਿੱਛੇ-ਪਿੱਛੇ ਆਉਂਦਾ ਹੈ।" },
        board: { fen: "8/8/8/3k4/8/2BB4/4K3/8 w - - 0 1", highlights: ["c3", "d3"], arrows: [["e2", "e3"]] } },
      { text: { en: "The wall pushes their king into a corner. The last bishop move gives check, guarded by your king, and the other bishop closes the last square: mate. A bishop next to their king with no guard is lost.", pa: "ਕੰਧ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੋਨੇ ਵਿੱਚ ਧੱਕ ਦਿੰਦੀ ਹੈ। ਆਖ਼ਰੀ ਊਠ ਦੀ ਚਾਲ ਸ਼ਹਿ ਦਿੰਦੀ ਹੈ, ਤੁਹਾਡੇ ਬਾਦਸ਼ਾਹ ਦੀ ਰਾਖੀ ਹੇਠ, ਅਤੇ ਦੂਜਾ ਊਠ ਆਖ਼ਰੀ ਖਾਨਾ ਬੰਦ ਕਰ ਦਿੰਦਾ ਹੈ: ਸ਼ਹਿ-ਮਾਤ। ਬਿਨਾਂ ਰਾਖੀ ਦੇ ਬਾਦਸ਼ਾਹ ਦੇ ਕੋਲ ਖੜ੍ਹਾ ਊਠ ਮਾਰਿਆ ਜਾਂਦਾ ਹੈ।" },
        board: { fen: "7k/5K2/7B/8/8/3B4/8/8 w - - 0 1", arrows: [["h6", "g7"]], highlights: ["g7", "h7"] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1", goal: "mate", maxMoves: 31, depth: D, slip: 150,
      prompt: { en: "Win: checkmate their king with the two bishops. Keep both bishops safe.", pa: "ਜਿੱਤੋ: ਦੋ ਊਠਾਂ ਨਾਲ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ। ਦੋਵੇਂ ਊਠ ਬਚਾ ਕੇ ਰੱਖੋ।" },
      hint: { en: "Bring your king up first (Kd2), and keep the bishops side by side.", pa: "ਪਹਿਲਾਂ ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਅੱਗੇ ਲਿਆਓ (Kd2), ਅਤੇ ਊਠਾਂ ਨੂੰ ਨਾਲ-ਨਾਲ ਰੱਖੋ।" } },
  },
  fromLadder("bishop-knight", "mates", { en: "The hardest basic mate: drive the king to a corner of the bishop's colour.", pa: "ਸਭ ਤੋਂ ਔਖੀ ਮੁੱਢਲੀ ਮਾਤ: ਬਾਦਸ਼ਾਹ ਨੂੰ ਊਠ ਦੇ ਰੰਗ ਵਾਲੇ ਕੋਨੇ ਵਿੱਚ ਲੈ ਜਾਓ।" }),
];
