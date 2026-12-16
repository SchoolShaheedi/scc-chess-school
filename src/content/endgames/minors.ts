// Learn all the endgames (DECISIONS #148): the bishops and knights group. Each entry has the Endgame ladder's shape (2-3 slides and an
// "engineVs" position) and is proved by Stockfish in test/endgames.test.ts (ENDGAME_PROOF=1). ALL TEXT DRAFT.
import { type Endgame } from "./kit";

export const D = 14;   // both sides at depth 14, as the ladder and its proofs

export const EG_MINORS: Endgame[] = [
  {
    id: "wrong-bishop", group: "minors", claim: "draw",
    title: { en: "The wrong bishop and a rook pawn", pa: "ਗ਼ਲਤ ਰੰਗ ਦਾ ਊਠ ਅਤੇ ਕਿਨਾਰੇ ਦਾ ਪਿਆਦਾ" },
    about: { en: "A bishop and a rook pawn cannot win if the bishop is the wrong colour: reach the corner and hold.", pa: "ਜੇ ਊਠ ਗ਼ਲਤ ਰੰਗ ਦਾ ਹੋਵੇ ਤਾਂ ਊਠ ਅਤੇ ਕਿਨਾਰੇ ਦਾ ਪਿਆਦਾ ਜਿੱਤ ਨਹੀਂ ਸਕਦੇ: ਕੋਨੇ ਤੱਕ ਪਹੁੰਚੋ ਅਤੇ ਡਟੇ ਰਹੋ।" },
    goal: { en: "Draw against a bishop and a rook pawn by hiding your king in the corner.", pa: "ਆਪਣੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੋਨੇ ਵਿੱਚ ਲੁਕਾ ਕੇ ਊਠ ਅਤੇ ਕਿਨਾਰੇ ਦੇ ਪਿਆਦੇ ਵਿਰੁੱਧ ਬਰਾਬਰੀ ਬਚਾਓ।" },
    learn: [
      { text: { en: "White's pawn is on the h-file and will queen on h8, a dark square. But White's bishop runs on light squares, so it can never cover h8. That is the wrong bishop.", pa: "ਚਿੱਟੇ ਦਾ ਪਿਆਦਾ h ਖੜ੍ਹੀ ਕਤਾਰ 'ਤੇ ਹੈ ਅਤੇ h8 'ਤੇ ਰਾਣੀ ਬਣੇਗਾ, ਜੋ ਗੂੜ੍ਹਾ ਖਾਨਾ ਹੈ। ਪਰ ਚਿੱਟੇ ਦਾ ਊਠ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ ਚੱਲਦਾ ਹੈ, ਇਸ ਲਈ ਉਹ h8 ਨੂੰ ਕਦੇ ਨਹੀਂ ਛੂਹ ਸਕਦਾ। ਇਹੀ ਗ਼ਲਤ ਰੰਗ ਦਾ ਊਠ ਹੈ।" },
        board: { fen: "8/5k2/8/6KP/p7/8/4B3/8 b - - 0 1", highlights: ["h8"] } },
      { text: { en: "Take your king to h8 or g8. Once it sits in the corner, the pawn cannot pass, and any move White makes either blocks or stalemates. You are Black.", pa: "ਆਪਣੇ ਬਾਦਸ਼ਾਹ ਨੂੰ h8 ਜਾਂ g8 'ਤੇ ਲੈ ਜਾਓ। ਜਦੋਂ ਉਹ ਕੋਨੇ ਵਿੱਚ ਬੈਠ ਜਾਵੇ, ਪਿਆਦਾ ਲੰਘ ਨਹੀਂ ਸਕਦਾ, ਅਤੇ ਚਿੱਟੇ ਦੀ ਹਰ ਚਾਲ ਜਾਂ ਰਾਹ ਰੋਕਦੀ ਹੈ ਜਾਂ ਖੜੋਤ ਕਰਵਾ ਦਿੰਦੀ ਹੈ। ਤੁਸੀਂ ਕਾਲੇ ਹੋ।" },
        board: { fen: "7k/7P/6K1/8/8/8/8/B7 w - - 0 1", highlights: ["h8", "g8"] } },
    ],
    ex: { kind: "engineVs", fen: "8/5k2/8/6KP/p7/8/4B3/8 b - - 0 1", goal: "hold", maxMoves: 14, depth: D,
      prompt: { en: "Hold the draw: do not let the h-pawn queen on h8.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: h ਪਿਆਦੇ ਨੂੰ h8 'ਤੇ ਰਾਣੀ ਨਾ ਬਣਨ ਦਿਓ।" },
      hint: { en: "Walk the king to the corner: Kg7, then Kh8 or Kg8. Your own a-pawn can wait.", pa: "ਬਾਦਸ਼ਾਹ ਨੂੰ ਕੋਨੇ ਵੱਲ ਲੈ ਜਾਓ: Kg7, ਫਿਰ Kh8 ਜਾਂ Kg8। ਤੁਹਾਡਾ ਆਪਣਾ a ਪਿਆਦਾ ਉਡੀਕ ਕਰ ਸਕਦਾ ਹੈ।" } },
  },
  {
    id: "bishop-vs-pawns", group: "minors", claim: "draw",
    title: { en: "Bishop against pawns: stop them on one colour", pa: "ਊਠ ਬਨਾਮ ਪਿਆਦੇ: ਇੱਕ ਰੰਗ 'ਤੇ ਰੋਕੋ" },
    about: { en: "A bishop can stop pawns that stand on its own colour, even from far away.", pa: "ਊਠ ਆਪਣੇ ਰੰਗ ਦੇ ਖਾਨਿਆਂ 'ਤੇ ਖੜ੍ਹੇ ਪਿਆਦਿਆਂ ਨੂੰ ਦੂਰੋਂ ਵੀ ਰੋਕ ਸਕਦਾ ਹੈ।" },
    goal: { en: "Stop both pawns with your bishop.", pa: "ਆਪਣੇ ਊਠ ਨਾਲ ਦੋਵੇਂ ਪਿਆਦੇ ਰੋਕੋ।" },
    learn: [
      { text: { en: "Your bishop runs on light squares. Both black pawns, on e6 and b3, also stand on light squares, so your bishop can attack them both and every square they step on.", pa: "ਤੁਹਾਡਾ ਊਠ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ ਚੱਲਦਾ ਹੈ। ਕਾਲੇ ਦੇ ਦੋਵੇਂ ਪਿਆਦੇ, e6 ਅਤੇ b3 'ਤੇ, ਵੀ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ ਹਨ, ਇਸ ਲਈ ਤੁਹਾਡਾ ਊਠ ਦੋਵਾਂ 'ਤੇ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਹਰ ਕਦਮ 'ਤੇ ਹਮਲਾ ਕਰ ਸਕਦਾ ਹੈ।" },
        board: { fen: "4K3/8/4p3/8/6B1/1p6/8/2k5 w - - 0 1", highlights: ["e6", "b3"], arrows: [["g4", "e6"]] } },
      { text: { en: "Take one pawn, then swing the bishop across to the other one. Keep the bishop on a long diagonal, far from their king, so it cannot be chased away.", pa: "ਇੱਕ ਪਿਆਦਾ ਮਾਰੋ, ਫਿਰ ਊਠ ਨੂੰ ਦੂਜੇ ਵੱਲ ਲੈ ਜਾਓ। ਊਠ ਨੂੰ ਲੰਮੀ ਤਿਰਛੀ ਲਕੀਰ 'ਤੇ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਬਾਦਸ਼ਾਹ ਤੋਂ ਦੂਰ ਰੱਖੋ, ਤਾਂ ਜੋ ਉਸ ਨੂੰ ਭਜਾਇਆ ਨਾ ਜਾ ਸਕੇ।" },
        board: { fen: "4K3/8/8/4B3/8/1p6/8/2k5 b - - 0 1", arrows: [["e5", "b2"]] } },
    ],
    ex: { kind: "engineVs", fen: "4K3/8/4p3/8/6B1/1p6/8/2k5 w - - 0 1", goal: "hold", maxMoves: 14, depth: D,
      prompt: { en: "Hold the draw: do not let either pawn queen.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: ਕਿਸੇ ਵੀ ਪਿਆਦੇ ਨੂੰ ਰਾਣੀ ਨਾ ਬਣਨ ਦਿਓ।" },
      hint: { en: "Take the e-pawn first: Bxe6.", pa: "ਪਹਿਲਾਂ e ਪਿਆਦਾ ਮਾਰੋ: Bxe6।" } },
  },
  {
    id: "knight-vs-rook-pawn", group: "minors", claim: "draw",
    title: { en: "Knight against a rook pawn", pa: "ਘੋੜਾ ਬਨਾਮ ਕਿਨਾਰੇ ਦਾ ਪਿਆਦਾ" },
    about: { en: "A knight is slow near the edge. Move it with a check before the pawn takes it.", pa: "ਕਿਨਾਰੇ ਕੋਲ ਘੋੜਾ ਹੌਲੀ ਹੁੰਦਾ ਹੈ। ਪਿਆਦੇ ਦੇ ਮਾਰਨ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਨੂੰ ਸ਼ਹਿ ਦੇ ਕੇ ਹਟਾਓ।" },
    goal: { en: "Stop the pawn by winning it with your knight.", pa: "ਆਪਣੇ ਘੋੜੇ ਨਾਲ ਪਿਆਦਾ ਜਿੱਤ ਕੇ ਉਸ ਨੂੰ ਰੋਕੋ।" },
    learn: [
      { text: { en: "A knight next to the edge has few squares. Here the black pawn on a2 attacks your knight on b1, and it is one step from queening. A lazy move loses.", pa: "ਕਿਨਾਰੇ ਕੋਲ ਘੋੜੇ ਲਈ ਥੋੜ੍ਹੇ ਖਾਨੇ ਹੁੰਦੇ ਹਨ। ਇੱਥੇ a2 ਦਾ ਕਾਲਾ ਪਿਆਦਾ ਤੁਹਾਡੇ b1 ਦੇ ਘੋੜੇ 'ਤੇ ਹਮਲਾ ਕਰਦਾ ਹੈ, ਅਤੇ ਰਾਣੀ ਬਣਨ ਤੋਂ ਇੱਕ ਕਦਮ ਦੂਰ ਹੈ। ਢਿੱਲੀ ਚਾਲ ਹਾਰ ਦਿੰਦੀ ਹੈ।" },
        board: { fen: "8/8/8/1K6/8/8/p7/1N1k4 w - - 0 1", highlights: ["a2", "b1"] } },
      { text: { en: "Jump to c3 with check. The knight attacks both the king and the pawn. The king must move, and then the knight takes the pawn.", pa: "ਸ਼ਹਿ ਦੇ ਕੇ c3 'ਤੇ ਛਾਲ ਮਾਰੋ। ਘੋੜਾ ਬਾਦਸ਼ਾਹ ਅਤੇ ਪਿਆਦੇ ਦੋਵਾਂ 'ਤੇ ਹਮਲਾ ਕਰਦਾ ਹੈ। ਬਾਦਸ਼ਾਹ ਨੂੰ ਹਟਣਾ ਪੈਂਦਾ ਹੈ, ਫਿਰ ਘੋੜਾ ਪਿਆਦਾ ਮਾਰ ਲੈਂਦਾ ਹੈ।" },
        board: { fen: "8/8/8/1K6/8/8/p7/1N1k4 w - - 0 1", arrows: [["b1", "c3"], ["c3", "a2"]] } },
    ],
    ex: { kind: "engineVs", fen: "8/8/8/1K6/8/8/p7/1N1k4 w - - 0 1", goal: "hold", maxMoves: 10, depth: D,
      prompt: { en: "Hold the draw: stop the a-pawn from queening.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: a ਪਿਆਦੇ ਨੂੰ ਰਾਣੀ ਬਣਨ ਤੋਂ ਰੋਕੋ।" },
      hint: { en: "Check with the knight: Nc3+.", pa: "ਘੋੜੇ ਨਾਲ ਸ਼ਹਿ ਦਿਓ: Nc3+।" } },
  },
  {
    id: "opposite-bishops", group: "minors", claim: "draw",
    title: { en: "Opposite-coloured bishops: the fortress", pa: "ਵੱਖ-ਵੱਖ ਰੰਗਾਂ ਦੇ ਊਠ: ਕਿਲ੍ਹਾ" },
    about: { en: "Bishops of different colours never meet, so even two pawns down you can often hold the draw.", pa: "ਵੱਖ-ਵੱਖ ਰੰਗਾਂ ਦੇ ਊਠ ਇੱਕ-ਦੂਜੇ ਨੂੰ ਨਹੀਂ ਮਿਲਦੇ, ਇਸ ਲਈ ਦੋ ਪਿਆਦੇ ਘੱਟ ਹੋ ਕੇ ਵੀ ਅਕਸਰ ਬਰਾਬਰੀ ਬਚ ਜਾਂਦੀ ਹੈ।" },
    goal: { en: "Draw two pawns down by keeping your bishop in front of their pawns.", pa: "ਆਪਣੇ ਊਠ ਨੂੰ ਉਨ੍ਹਾਂ ਦੇ ਪਿਆਦਿਆਂ ਦੇ ਸਾਹਮਣੇ ਰੱਖ ਕੇ ਦੋ ਪਿਆਦੇ ਘੱਟ ਹੋਣ 'ਤੇ ਵੀ ਬਰਾਬਰੀ ਬਚਾਓ।" },
    learn: [
      { text: { en: "Your bishop is on dark squares and theirs is on light squares. Their bishop can never attack yours, and yours can never attack theirs. Their extra pawns are not enough on their own.", pa: "ਤੁਹਾਡਾ ਊਠ ਗੂੜ੍ਹੇ ਖਾਨਿਆਂ 'ਤੇ ਹੈ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ। ਉਨ੍ਹਾਂ ਦਾ ਊਠ ਤੁਹਾਡੇ 'ਤੇ ਕਦੇ ਹਮਲਾ ਨਹੀਂ ਕਰ ਸਕਦਾ, ਨਾ ਹੀ ਤੁਹਾਡਾ ਉਨ੍ਹਾਂ 'ਤੇ। ਉਨ੍ਹਾਂ ਦੇ ਵਾਧੂ ਪਿਆਦੇ ਇਕੱਲੇ ਕਾਫ਼ੀ ਨਹੀਂ।" },
        board: { fen: "3b4/3k3B/8/1K2P3/5P2/8/8/8 b - - 0 1", highlights: ["d8", "h7"] } },
      { text: { en: "Put your bishop on a long diagonal that attacks their pawns, and keep your king in front of them. Never let your own bishop get pushed off the diagonal.", pa: "ਆਪਣੇ ਊਠ ਨੂੰ ਲੰਮੀ ਤਿਰਛੀ ਲਕੀਰ 'ਤੇ ਰੱਖੋ ਜੋ ਉਨ੍ਹਾਂ ਦੇ ਪਿਆਦਿਆਂ 'ਤੇ ਹਮਲਾ ਕਰੇ, ਅਤੇ ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਉਨ੍ਹਾਂ ਦੇ ਸਾਹਮਣੇ ਰੱਖੋ। ਆਪਣੇ ਊਠ ਨੂੰ ਕਦੇ ਉਸ ਲਕੀਰ ਤੋਂ ਧੱਕਿਆ ਨਾ ਜਾਣ ਦਿਓ।" },
        board: { fen: "3b4/3k3B/8/1K2P3/5P2/8/8/8 b - - 0 1", arrows: [["d8", "h4"]] } },
    ],
    ex: { kind: "engineVs", fen: "3b4/3k3B/8/1K2P3/5P2/8/8/8 b - - 0 1", goal: "hold", maxMoves: 15, depth: D,
      prompt: { en: "Hold the draw: do not let the two pawns march through.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: ਦੋਵਾਂ ਪਿਆਦਿਆਂ ਨੂੰ ਅੱਗੇ ਨਾ ਲੰਘਣ ਦਿਓ।" },
      hint: { en: "Put the bishop on the long diagonal: Bh4.", pa: "ਊਠ ਨੂੰ ਲੰਮੀ ਤਿਰਛੀ ਲਕੀਰ 'ਤੇ ਰੱਖੋ: Bh4।" } },
  },
  {
    id: "good-vs-bad-bishop", group: "minors", claim: "win",
    title: { en: "Good bishop against bad bishop", pa: "ਚੰਗਾ ਊਠ ਬਨਾਮ ਮਾੜਾ ਊਠ" },
    about: { en: "A bishop hemmed in by its own pawns is bad. Use your free bishop to win.", pa: "ਜੋ ਊਠ ਆਪਣੇ ਹੀ ਪਿਆਦਿਆਂ ਵਿੱਚ ਘਿਰਿਆ ਹੋਵੇ ਉਹ ਮਾੜਾ ਹੈ। ਆਪਣੇ ਖੁੱਲ੍ਹੇ ਊਠ ਨਾਲ ਜਿੱਤੋ।" },
    goal: { en: "Win by pushing the pawn on the side their bad bishop cannot guard.", pa: "ਉਸ ਪਾਸੇ ਪਿਆਦਾ ਧੱਕ ਕੇ ਜਿੱਤੋ ਜਿੱਥੇ ਉਨ੍ਹਾਂ ਦਾ ਮਾੜਾ ਊਠ ਰਾਖੀ ਨਹੀਂ ਕਰ ਸਕਦਾ।" },
    learn: [
      { text: { en: "Black's pawns stand on light squares, the same colour as Black's bishop. They block it in, so it is a bad bishop. Your bishop runs on dark squares and sees the whole board.", pa: "ਕਾਲੇ ਦੇ ਪਿਆਦੇ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ ਹਨ, ਕਾਲੇ ਦੇ ਊਠ ਦੇ ਰੰਗ ਦੇ। ਉਹ ਉਸ ਨੂੰ ਘੇਰ ਲੈਂਦੇ ਹਨ, ਇਸ ਲਈ ਇਹ ਮਾੜਾ ਊਠ ਹੈ। ਤੁਹਾਡਾ ਊਠ ਗੂੜ੍ਹੇ ਖਾਨਿਆਂ 'ਤੇ ਚੱਲਦਾ ਹੈ ਅਤੇ ਸਾਰੇ ਬਿਸਾਤ ਨੂੰ ਵੇਖਦਾ ਹੈ।" },
        board: { fen: "8/5p2/4p1p1/KP1pBb2/8/1P1P3P/4k3/8 w - - 0 1", highlights: ["f5", "e5"] } },
      { text: { en: "Their bishop cannot get across to stop your b-pawn, because b8 is a dark square. Push the pawn and it queens.", pa: "ਉਨ੍ਹਾਂ ਦਾ ਊਠ ਤੁਹਾਡੇ b ਪਿਆਦੇ ਨੂੰ ਰੋਕਣ ਲਈ ਪਾਰ ਨਹੀਂ ਆ ਸਕਦਾ, ਕਿਉਂਕਿ b8 ਗੂੜ੍ਹਾ ਖਾਨਾ ਹੈ। ਪਿਆਦਾ ਧੱਕੋ ਅਤੇ ਉਹ ਰਾਣੀ ਬਣ ਜਾਂਦਾ ਹੈ।" },
        board: { fen: "8/5p2/4p1p1/KP1pBb2/8/1P1P3P/4k3/8 w - - 0 1", arrows: [["b5", "b8"]] } },
    ],
    ex: { kind: "engineVs", fen: "8/5p2/4p1p1/KP1pBb2/8/1P1P3P/4k3/8 w - - 0 1", goal: "promote", maxMoves: 10, depth: D,
      prompt: { en: "Win: queen your b-pawn.", pa: "ਜਿੱਤੋ: ਆਪਣੇ b ਪਿਆਦੇ ਨੂੰ ਰਾਣੀ ਬਣਾਓ।" },
      hint: { en: "Just push it: b6, b7, b8.", pa: "ਬੱਸ ਇਸ ਨੂੰ ਅੱਗੇ ਧੱਕੋ: b6, b7, b8।" } },
  },
  {
    id: "knight-vs-bishop", group: "minors", claim: "win",
    title: { en: "Knight against bishop: when the knight is better", pa: "ਘੋੜਾ ਬਨਾਮ ਊਠ: ਜਦੋਂ ਘੋੜਾ ਚੰਗਾ ਹੋਵੇ" },
    about: { en: "When the pawns are locked, a knight can jump over them and a bad bishop cannot.", pa: "ਜਦੋਂ ਪਿਆਦੇ ਜੁੜੇ ਹੋਣ, ਘੋੜਾ ਉਨ੍ਹਾਂ ਉੱਤੋਂ ਟੱਪ ਜਾਂਦਾ ਹੈ ਅਤੇ ਮਾੜਾ ਊਠ ਨਹੀਂ ਟੱਪ ਸਕਦਾ।" },
    goal: { en: "Win by using your knight and king where the bishop cannot reach.", pa: "ਆਪਣਾ ਘੋੜਾ ਅਤੇ ਬਾਦਸ਼ਾਹ ਉੱਥੇ ਵਰਤ ਕੇ ਜਿੱਤੋ ਜਿੱਥੇ ਊਠ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦਾ।" },
    learn: [
      { text: { en: "The pawns are locked and Black's pawns are on light squares, the same colour as Black's bishop. The bishop has almost no moves. A knight does not mind locked pawns, it jumps.", pa: "ਪਿਆਦੇ ਜੁੜੇ ਹੋਏ ਹਨ ਅਤੇ ਕਾਲੇ ਦੇ ਪਿਆਦੇ ਕਾਲੇ ਊਠ ਵਾਲੇ ਹਲਕੇ ਖਾਨਿਆਂ 'ਤੇ ਹਨ। ਊਠ ਕੋਲ ਲਗਭਗ ਕੋਈ ਚਾਲ ਨਹੀਂ। ਘੋੜੇ ਨੂੰ ਜੁੜੇ ਪਿਆਦਿਆਂ ਦੀ ਪਰਵਾਹ ਨਹੀਂ, ਉਹ ਟੱਪ ਜਾਂਦਾ ਹੈ।" },
        board: { fen: "5k2/5p1b/4p1p1/1P1p1K2/2P1P3/8/2N1P3/8 w - - 0 1", highlights: ["h7", "c2"] } },
      { text: { en: "Walk your king in, and let the knight head for the weak pawns. The bishop is stuck guarding them, so it cannot do both jobs.", pa: "ਆਪਣਾ ਬਾਦਸ਼ਾਹ ਅੰਦਰ ਲੈ ਜਾਓ, ਅਤੇ ਘੋੜੇ ਨੂੰ ਕਮਜ਼ੋਰ ਪਿਆਦਿਆਂ ਵੱਲ ਭੇਜੋ। ਊਠ ਉਨ੍ਹਾਂ ਦੀ ਰਾਖੀ ਵਿੱਚ ਬੱਝਿਆ ਹੈ, ਇਸ ਲਈ ਉਹ ਦੋਵੇਂ ਕੰਮ ਨਹੀਂ ਕਰ ਸਕਦਾ।" },
        board: { fen: "5k2/5p1b/4p1p1/1P1p1K2/2P1P3/8/2N1P3/8 w - - 0 1", arrows: [["f5", "f6"], ["c2", "b4"]] } },
    ],
    ex: { kind: "engineVs", fen: "5k2/5p1b/4p1p1/1P1p1K2/2P1P3/8/2N1P3/8 w - - 0 1", goal: "promote", maxMoves: 20, depth: D,
      prompt: { en: "Win: get a pawn through to a new queen.", pa: "ਜਿੱਤੋ: ਇੱਕ ਪਿਆਦਾ ਲੰਘਾ ਕੇ ਨਵੀਂ ਰਾਣੀ ਬਣਾਓ।" },
      hint: { en: "Step the king in with Kf6.", pa: "ਬਾਦਸ਼ਾਹ ਨੂੰ Kf6 ਨਾਲ ਅੰਦਰ ਲੈ ਜਾਓ।" } },
  },
  {
    id: "two-knights", group: "minors", claim: "win",
    title: { en: "Two knights: mate only in the corner", pa: "ਦੋ ਘੋੜੇ: ਸ਼ਹਿ-ਮਾਤ ਸਿਰਫ਼ ਕੋਨੇ ਵਿੱਚ" },
    about: { en: "Two knights cannot mate a bare king that runs away, but they do mate a king that is already cornered.", pa: "ਦੋ ਘੋੜੇ ਭੱਜਦੇ ਇਕੱਲੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦੇ, ਪਰ ਕੋਨੇ ਵਿੱਚ ਫਸੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਕਰ ਸਕਦੇ ਹਨ।" },
    goal: { en: "Checkmate a cornered king with two knights.", pa: "ਦੋ ਘੋੜਿਆਂ ਨਾਲ ਕੋਨੇ ਵਿੱਚ ਫਸੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
    learn: [
      { text: { en: "A king and two knights cannot force checkmate against a lone king that stays in the open. The defender can always escape. So the knights must wait for a mistake, or catch a king that is already in the corner.", pa: "ਬਾਦਸ਼ਾਹ ਅਤੇ ਦੋ ਘੋੜੇ ਖੁੱਲ੍ਹੇ ਵਿੱਚ ਰਹਿਣ ਵਾਲੇ ਇਕੱਲੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਜ਼ਬਰਦਸਤੀ ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦੇ। ਬਚਾਅ ਕਰਨ ਵਾਲਾ ਹਮੇਸ਼ਾ ਬਚ ਨਿਕਲ ਸਕਦਾ ਹੈ। ਇਸ ਲਈ ਘੋੜਿਆਂ ਨੂੰ ਗ਼ਲਤੀ ਦੀ ਉਡੀਕ ਕਰਨੀ ਪੈਂਦੀ ਹੈ, ਜਾਂ ਕੋਨੇ ਵਿੱਚ ਪਹੁੰਚ ਚੁੱਕੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਫੜਨਾ ਪੈਂਦਾ ਹੈ।" },
        board: { fen: "k2K4/8/4N3/1N6/8/7p/8/8 w - - 0 1", highlights: ["a8"] } },
      { text: { en: "Here Black's king is on a8 and your king stands close. First take away the last squares: Kc8. Black only has a pawn move left. Then a knight jumps in for mate.", pa: "ਇੱਥੇ ਕਾਲੇ ਦਾ ਬਾਦਸ਼ਾਹ a8 'ਤੇ ਹੈ ਅਤੇ ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਨੇੜੇ ਹੈ। ਪਹਿਲਾਂ ਆਖ਼ਰੀ ਖਾਨੇ ਖੋਹ ਲਓ: Kc8। ਕਾਲੇ ਕੋਲ ਸਿਰਫ਼ ਪਿਆਦੇ ਦੀ ਚਾਲ ਬਚਦੀ ਹੈ। ਫਿਰ ਇੱਕ ਘੋੜਾ ਟੱਪ ਕੇ ਸ਼ਹਿ-ਮਾਤ ਕਰਦਾ ਹੈ।" },
        board: { fen: "k1K5/8/4N3/1N6/8/8/7p/8 w - - 0 1", arrows: [["e6", "c7"]] } },
    ],
    ex: { kind: "engineVs", fen: "k2K4/8/4N3/1N6/8/7p/8/8 w - - 0 1", goal: "mate", maxMoves: 5, depth: D,
      prompt: { en: "Win: checkmate the king in the corner.", pa: "ਜਿੱਤੋ: ਕੋਨੇ ਵਿੱਚ ਬਾਦਸ਼ਾਹ ਨੂੰ ਸ਼ਹਿ-ਮਾਤ ਕਰੋ।" },
      hint: { en: "Play Kc8, then Nc7 is mate.", pa: "Kc8 ਚੱਲੋ, ਫਿਰ Nc7 ਸ਼ਹਿ-ਮਾਤ ਹੈ।" } },
  },
];
