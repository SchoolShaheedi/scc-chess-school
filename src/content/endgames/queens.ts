// Learn all the endgames (DECISIONS #148): the queen endings group. Each entry has the Endgame ladder's shape (2-3 slides and an
// "engineVs" position) and is proved by Stockfish in test/endgames.test.ts (ENDGAME_PROOF=1). ALL TEXT DRAFT.
import { fromLadder, type Endgame } from "./kit";

export const D = 14;   // both sides at depth 14, as the ladder and its proofs

export const EG_QUEENS: Endgame[] = [
  fromLadder("queen-centre", "queens", { en: "Queen against a pawn on the seventh: bring your king, check by check.", pa: "ਸੱਤਵੀਂ ਕਤਾਰ ਦੇ ਪਿਆਦੇ ਵਿਰੁੱਧ ਰਾਣੀ: ਸ਼ਹਿ ਦੇ-ਦੇ ਕੇ ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਲਿਆਓ।" }),
  fromLadder("queen-knight", "queens", { en: "The same method works against a knight pawn.", pa: "ਇਹੀ ਤਰੀਕਾ ਘੋੜੇ ਵਾਲੇ ਪਿਆਦੇ ਵਿਰੁੱਧ ਵੀ ਕੰਮ ਕਰਦਾ ਹੈ।" }),
  fromLadder("queen-bishop-pawn", "queens", { en: "A bishop pawn on the seventh can save the game with a stalemate trick.", pa: "ਸੱਤਵੀਂ ਕਤਾਰ ਦਾ ਊਠ ਵਾਲਾ ਪਿਆਦਾ ਖੜੋਤ ਦੀ ਚਾਲ ਨਾਲ ਖੇਡ ਬਚਾ ਸਕਦਾ ਹੈ।" }),
  {
    id: "queen-rook-pawn", group: "queens", claim: "draw",
    title: { en: "Queen against a rook pawn: the draw", pa: "ਰਾਣੀ ਬਨਾਮ ਕਿਨਾਰੇ ਦਾ ਪਿਆਦਾ: ਬਰਾਬਰੀ" },
    about: { en: "A rook pawn on the seventh and the stalemate trick hold a draw against a queen.", pa: "ਸੱਤਵੀਂ ਕਤਾਰ ਦਾ ਕਿਨਾਰੇ ਵਾਲਾ ਪਿਆਦਾ ਅਤੇ ਖੜੋਤ ਦੀ ਚਾਲ ਰਾਣੀ ਵਿਰੁੱਧ ਬਰਾਬਰੀ ਬਚਾ ਲੈਂਦੇ ਹਨ।" },
    goal: { en: "Hold a draw with a rook pawn against a queen, using stalemate.", pa: "ਕਿਨਾਰੇ ਦੇ ਪਿਆਦੇ ਨਾਲ ਰਾਣੀ ਵਿਰੁੱਧ ਖੜੋਤ ਦੀ ਚਾਲ ਨਾਲ ਬਰਾਬਰੀ ਬਚਾਓ।" },
    learn: [
      { text: { en: "You have the rook pawn on a2, with your king beside it. The edge of the board is your friend: your king can sit in the corner, and the queen has few ways to attack.", pa: "ਤੁਹਾਡੇ ਕੋਲ a2 'ਤੇ ਕਿਨਾਰੇ ਦਾ ਪਿਆਦਾ ਹੈ, ਅਤੇ ਬਾਦਸ਼ਾਹ ਉਸ ਦੇ ਕੋਲ ਹੈ। ਬਿਸਾਤ ਦਾ ਕਿਨਾਰਾ ਤੁਹਾਡਾ ਸਾਥੀ ਹੈ: ਬਾਦਸ਼ਾਹ ਕੋਨੇ ਵਿੱਚ ਬੈਠ ਸਕਦਾ ਹੈ, ਅਤੇ ਰਾਣੀ ਕੋਲ ਹਮਲੇ ਦੇ ਥੋੜ੍ਹੇ ਰਾਹ ਹਨ।" },
        board: { fen: "8/8/8/8/5Q2/6K1/pk6/8 b - - 0 1", flip: true, highlights: ["a2", "b2", "a1"] } },
      { text: { en: "If their queen takes away every square, it is a stalemate and the game is a draw. Stay on the edge, close to the pawn, and look for the stalemate again and again.", pa: "ਜੇ ਉਨ੍ਹਾਂ ਦੀ ਰਾਣੀ ਹਰ ਖਾਨਾ ਰੋਕ ਦੇਵੇ, ਤਾਂ ਖੜੋਤ ਹੋ ਜਾਂਦੀ ਹੈ ਅਤੇ ਖੇਡ ਬਰਾਬਰ ਰਹਿੰਦੀ ਹੈ। ਕਿਨਾਰੇ 'ਤੇ ਪਿਆਦੇ ਦੇ ਨੇੜੇ ਰਹੋ, ਅਤੇ ਖੜੋਤ ਮੁੜ-ਮੁੜ ਲੱਭੋ।" },
        board: { fen: "8/8/8/8/5Q2/6K1/pk6/8 b - - 0 1", flip: true, arrows: [["b2", "b1"]] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/8/5Q2/6K1/pk6/8 b - - 0 1", goal: "hold", maxMoves: 8, depth: D,
      prompt: { en: "Hold the draw: do not let White win.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: ਚਿੱਟੇ ਨੂੰ ਜਿੱਤਣ ਨਾ ਦਿਓ।" },
      hint: { en: "Keep your king beside the pawn, near the edge (Kb1 or Kc2).", pa: "ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਪਿਆਦੇ ਦੇ ਕੋਲ ਕਿਨਾਰੇ ਦੇ ਨੇੜੇ ਰੱਖੋ (Kb1 ਜਾਂ Kc2)।" } },
  },
  fromLadder("queen-rook", "queens", { en: "Queen beats rook: split the king and rook with a fork.", pa: "ਰਾਣੀ ਹਾਥੀ ਨੂੰ ਹਰਾਉਂਦੀ ਹੈ: ਦੋਹਰੇ ਵਾਰ ਨਾਲ ਬਾਦਸ਼ਾਹ ਅਤੇ ਹਾਥੀ ਨੂੰ ਵੱਖ ਕਰੋ।" }),
];
