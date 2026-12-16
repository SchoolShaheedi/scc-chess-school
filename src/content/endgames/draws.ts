// Learn all the endgames (DECISIONS #148): the draws and fortresses group. Each entry has the Endgame ladder's shape (2-3 slides and an
// "engineVs" position) and is proved by Stockfish in test/endgames.test.ts (ENDGAME_PROOF=1). ALL TEXT DRAFT.
import { type Endgame } from "./kit";

export const D = 14;   // both sides at depth 14, as the ladder and its proofs

export const EG_DRAWS: Endgame[] = [
  {
    id: "stalemate-trick", group: "draws", claim: "draw",
    title: { en: "Stalemate: save a lost game", pa: "ਖੜੋਤ: ਹਾਰੀ ਹੋਈ ਖੇਡ ਬਚਾਓ" },
    about: { en: "A whole queen down, you can still draw if you give your rook away at the right moment.", pa: "ਪੂਰੀ ਰਾਣੀ ਘੱਟ ਹੋਣ 'ਤੇ ਵੀ ਠੀਕ ਵੇਲੇ ਹਾਥੀ ਦੇ ਕੇ ਬਰਾਬਰੀ ਮਿਲ ਸਕਦੀ ਹੈ।" },
    goal: { en: "Force a stalemate when you are losing.", pa: "ਹਾਰਦੇ ਹੋਏ ਖੜੋਤ ਕਰਵਾਓ।" },
    learn: [
      { text: { en: "Stalemate: it is your turn, you are not in check, but you have no legal move. The game is a draw. Look at your king on a8. Every square next to it is covered by the black queen.", pa: "ਖੜੋਤ: ਤੁਹਾਡੀ ਵਾਰੀ ਹੈ, ਸ਼ਹਿ ਨਹੀਂ ਹੈ, ਪਰ ਤੁਹਾਡੇ ਕੋਲ ਕੋਈ ਜਾਇਜ਼ ਚਾਲ ਨਹੀਂ। ਖੇਡ ਬਰਾਬਰੀ 'ਤੇ ਖ਼ਤਮ ਹੁੰਦੀ ਹੈ। ਆਪਣਾ ਬਾਦਸ਼ਾਹ a8 'ਤੇ ਵੇਖੋ। ਉਸ ਦੇ ਨਾਲ ਦੇ ਸਾਰੇ ਖਾਨੇ ਕਾਲੀ ਰਾਣੀ ਦੀ ਮਾਰ ਹੇਠ ਹਨ।" },
        board: { fen: "K7/2q2k2/8/8/8/8/6R1/8 w - - 0 1", highlights: ["a7", "b7", "b8"] } },
      { text: { en: "Only your rook can still move. So give it away: Rg7+ forces the black king to take it, and now you have no moves at all. Stalemate.", pa: "ਹੁਣ ਸਿਰਫ਼ ਤੁਹਾਡਾ ਹਾਥੀ ਚੱਲ ਸਕਦਾ ਹੈ। ਇਸ ਲਈ ਜਾਣ-ਬੁੱਝ ਕੇ ਹਾਥੀ ਦੇ ਦਿਓ: Rg7+ ਨਾਲ ਕਾਲੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਉਸ ਨੂੰ ਮਾਰਨਾ ਪੈਂਦਾ ਹੈ, ਤੇ ਫਿਰ ਤੁਹਾਡੇ ਕੋਲ ਕੋਈ ਚਾਲ ਨਹੀਂ ਬਚਦੀ। ਖੜੋਤ।" },
        board: { fen: "K7/2q2k2/8/8/8/8/6R1/8 w - - 0 1", arrows: [["g2", "g7"]] } },
      { text: { en: "Stalemate is the lost side's best friend. When you are losing, ask: can I leave myself with no moves?", pa: "ਖੜੋਤ ਹਾਰਨ ਵਾਲੇ ਦੀ ਸਭ ਤੋਂ ਵੱਡੀ ਮਦਦ ਹੈ। ਜਦੋਂ ਤੁਸੀਂ ਹਾਰ ਰਹੇ ਹੋਵੋ, ਪੁੱਛੋ: ਕੀ ਮੈਂ ਆਪਣੇ ਕੋਲ ਕੋਈ ਚਾਲ ਨਾ ਛੱਡਾਂ?" },
        board: { fen: "K7/6k1/8/8/8/8/8/8 w - - 0 1", highlights: ["a8"] } },
    ],
    ex: { kind: "engineVs", fen: "K7/2q2k2/8/8/8/8/6R1/8 w - - 0 1", goal: "hold", maxMoves: 6, depth: D,
      prompt: { en: "You are White and a queen down. Save the game: make it a stalemate.", pa: "ਤੁਸੀਂ ਚਿੱਟੇ ਹੋ ਅਤੇ ਰਾਣੀ ਘੱਟ ਹੈ। ਖੇਡ ਬਚਾਓ: ਖੜੋਤ ਕਰਵਾਓ।" },
      hint: { en: "Give the rook away with a check: Rg7+.", pa: "ਸ਼ਹਿ ਦੇ ਕੇ ਹਾਥੀ ਦੇ ਦਿਓ: Rg7+।" } },
  },
  {
    id: "insufficient-material", group: "draws", claim: "draw",
    title: { en: "Nobody can win", pa: "ਕੋਈ ਨਹੀਂ ਜਿੱਤ ਸਕਦਾ" },
    about: { en: "A king alone, or a king with one bishop or one knight, cannot checkmate. Trade into that.", pa: "ਇਕੱਲਾ ਬਾਦਸ਼ਾਹ, ਜਾਂ ਬਾਦਸ਼ਾਹ ਨਾਲ ਇੱਕ ਊਠ ਜਾਂ ਇੱਕ ਘੋੜਾ, ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦੇ। ਉੱਥੇ ਤੱਕ ਮੋਹਰੇ ਬਦਲੋ।" },
    goal: { en: "Trade down to a position where nobody can checkmate.", pa: "ਮੋਹਰੇ ਬਦਲ ਕੇ ਅਜਿਹੀ ਹਾਲਤ ਬਣਾਓ ਜਿੱਥੇ ਕੋਈ ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦਾ।" },
    learn: [
      { text: { en: "Some positions are drawn because there is not enough left to checkmate. A bare king, or a king with just one bishop or one knight, can never mate. When this happens the game ends at once, as a draw.", pa: "ਕੁਝ ਹਾਲਤਾਂ ਬਰਾਬਰੀ ਹੁੰਦੀਆਂ ਹਨ ਕਿਉਂਕਿ ਸ਼ਹਿ-ਮਾਤ ਲਈ ਮੋਹਰੇ ਹੀ ਨਹੀਂ ਬਚੇ। ਇਕੱਲਾ ਬਾਦਸ਼ਾਹ, ਜਾਂ ਬਾਦਸ਼ਾਹ ਨਾਲ ਸਿਰਫ਼ ਇੱਕ ਊਠ ਜਾਂ ਇੱਕ ਘੋੜਾ, ਕਦੇ ਸ਼ਹਿ-ਮਾਤ ਨਹੀਂ ਕਰ ਸਕਦੇ। ਇਸ ਤਰ੍ਹਾਂ ਹੋਣ 'ਤੇ ਖੇਡ ਉਸੇ ਵੇਲੇ ਬਰਾਬਰੀ 'ਤੇ ਖ਼ਤਮ ਹੁੰਦੀ ਹੈ।" },
        board: { fen: "8/4k3/8/4K3/8/8/8/8 w - - 0 1", highlights: ["e5", "e7"] } },
      { text: { en: "You are White and your king is in check from the rook. You are down a rook for a bishop, but you can take the rook. Then the black king takes your bishop, and only two bare kings are left.", pa: "ਤੁਸੀਂ ਚਿੱਟੇ ਹੋ ਅਤੇ ਤੁਹਾਡੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਹਾਥੀ ਦੀ ਸ਼ਹਿ ਹੈ। ਤੁਹਾਡੇ ਕੋਲ ਹਾਥੀ ਦੇ ਮੁਕਾਬਲੇ ਸਿਰਫ਼ ਊਠ ਹੈ, ਪਰ ਤੁਸੀਂ ਹਾਥੀ ਨੂੰ ਮਾਰ ਸਕਦੇ ਹੋ। ਫਿਰ ਕਾਲਾ ਬਾਦਸ਼ਾਹ ਤੁਹਾਡਾ ਊਠ ਮਾਰੇਗਾ ਅਤੇ ਸਿਰਫ਼ ਦੋ ਇਕੱਲੇ ਬਾਦਸ਼ਾਹ ਬਚਣਗੇ।" },
        board: { fen: "4k3/4B3/8/3Kr3/8/8/8/8 w - - 0 1", arrows: [["d5", "e5"]] } },
    ],
    ex: { kind: "engineVs", fen: "4k3/4B3/8/3Kr3/8/8/8/8 w - - 0 1", goal: "hold", maxMoves: 6, depth: D,
      prompt: { en: "Draw: trade everything off, so that nobody can checkmate.", pa: "ਬਰਾਬਰੀ ਕਰੋ: ਸਾਰੇ ਮੋਹਰੇ ਬਦਲ ਲਓ ਤਾਂ ਜੋ ਕੋਈ ਸ਼ਹਿ-ਮਾਤ ਨਾ ਕਰ ਸਕੇ।" },
      hint: { en: "Your king can take the rook: Kxe5.", pa: "ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ ਹਾਥੀ ਨੂੰ ਮਾਰ ਸਕਦਾ ਹੈ: Kxe5।" } },
  },
  {
    id: "perpetual-check", group: "draws", claim: "draw",
    title: { en: "Perpetual check", pa: "ਲਗਾਤਾਰ ਸ਼ਹਿ" },
    about: { en: "Behind in material, you can still draw by checking the king again and again.", pa: "ਮੋਹਰਿਆਂ ਵਿੱਚ ਪਿੱਛੇ ਹੋਣ 'ਤੇ ਵੀ ਬਾਦਸ਼ਾਹ ਨੂੰ ਵਾਰ-ਵਾਰ ਸ਼ਹਿ ਦੇ ਕੇ ਬਰਾਬਰੀ ਮਿਲ ਸਕਦੀ ਹੈ।" },
    goal: { en: "Draw by giving check again and again.", pa: "ਵਾਰ-ਵਾਰ ਸ਼ਹਿ ਦੇ ਕੇ ਬਰਾਬਰੀ ਕਰੋ।" },
    learn: [
      { text: { en: "You are Black with a queen against two rooks. You cannot win, but their king is out in the open. A queen can chase it with check after check.", pa: "ਤੁਸੀਂ ਕਾਲੇ ਹੋ, ਤੁਹਾਡੀ ਇੱਕ ਰਾਣੀ ਹੈ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਦੋ ਹਾਥੀ। ਤੁਸੀਂ ਜਿੱਤ ਨਹੀਂ ਸਕਦੇ, ਪਰ ਉਨ੍ਹਾਂ ਦਾ ਬਾਦਸ਼ਾਹ ਖੁੱਲ੍ਹੇ ਵਿੱਚ ਹੈ। ਰਾਣੀ ਸ਼ਹਿ ਤੋਂ ਬਾਅਦ ਸ਼ਹਿ ਦੇ ਕੇ ਉਸ ਦਾ ਪਿੱਛਾ ਕਰ ਸਕਦੀ ਹੈ।" },
        board: { fen: "q3k3/8/8/5K2/8/2R5/2R5/8 b - - 0 1", flip: true, highlights: ["f5"] } },
      { text: { en: "Qd5+, then if Kf4, Qd4+, and the king has to go back. Their rooks never get time to help. The same checks come round again and again, and the game is drawn.", pa: "Qd5+, ਫਿਰ ਜੇ Kf4 ਹੋਵੇ ਤਾਂ Qd4+, ਅਤੇ ਬਾਦਸ਼ਾਹ ਨੂੰ ਪਿੱਛੇ ਹਟਣਾ ਪੈਂਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਦੇ ਹਾਥੀਆਂ ਨੂੰ ਮਦਦ ਕਰਨ ਦਾ ਵੇਲਾ ਹੀ ਨਹੀਂ ਮਿਲਦਾ। ਉਹੀ ਸ਼ਹਿਆਂ ਵਾਰ-ਵਾਰ ਆਉਂਦੀਆਂ ਹਨ ਅਤੇ ਖੇਡ ਬਰਾਬਰੀ 'ਤੇ ਖ਼ਤਮ ਹੁੰਦੀ ਹੈ।" },
        board: { fen: "4k3/8/8/3q1K2/8/2R5/2R5/8 w - - 0 1", flip: true, arrows: [["d5", "d4"]] } },
    ],
    ex: { kind: "engineVs", fen: "q3k3/8/8/5K2/8/2R5/2R5/8 b - - 0 1", goal: "hold", maxMoves: 12, depth: D,
      prompt: { en: "Hold the draw: keep giving check with your queen.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: ਆਪਣੀ ਰਾਣੀ ਨਾਲ ਸ਼ਹਿ ਦਿੰਦੇ ਰਹੋ।" },
      hint: { en: "Start with Qd5+.", pa: "Qd5+ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ।" } },
  },
  {
    id: "fortress", group: "draws", claim: "draw",
    title: { en: "The fortress", pa: "ਕਿਲ੍ਹਾ" },
    about: { en: "A wall the stronger side cannot break: stay inside it and do nothing.", pa: "ਇੱਕ ਅਜਿਹੀ ਕੰਧ ਜਿਸ ਨੂੰ ਤਾਕਤਵਰ ਪਾਸਾ ਤੋੜ ਨਹੀਂ ਸਕਦਾ: ਉਸ ਦੇ ਅੰਦਰ ਰਹੋ ਅਤੇ ਹੋਰ ਕੁਝ ਨਾ ਕਰੋ।" },
    goal: { en: "Keep your fortress and draw against the queen.", pa: "ਆਪਣਾ ਕਿਲ੍ਹਾ ਬਣਾਈ ਰੱਖੋ ਅਤੇ ਰਾਣੀ ਦੇ ਵਿਰੁੱਧ ਬਰਾਬਰੀ ਬਚਾਓ।" },
    learn: [
      { text: { en: "Sometimes the stronger side has the queen but still cannot get in. Here your king, rook and bishop sit tight on the back ranks, and your pawns guard each other.", pa: "ਕਈ ਵਾਰ ਤਾਕਤਵਰ ਪਾਸੇ ਕੋਲ ਰਾਣੀ ਹੁੰਦੀ ਹੈ ਪਰ ਫਿਰ ਵੀ ਉਹ ਅੰਦਰ ਨਹੀਂ ਆ ਸਕਦਾ। ਇੱਥੇ ਤੁਹਾਡਾ ਬਾਦਸ਼ਾਹ, ਹਾਥੀ ਅਤੇ ਊਠ ਪਿਛਲੀਆਂ ਕਤਾਰਾਂ ਵਿੱਚ ਡਟੇ ਹਨ, ਅਤੇ ਤੁਹਾਡੇ ਪਿਆਦੇ ਇੱਕ-ਦੂਜੇ ਦੀ ਰਾਖੀ ਕਰਦੇ ਹਨ।" },
        board: { fen: "2k5/br3ppp/8/8/8/8/Q3K3/8 b - - 0 1", flip: true, highlights: ["a7", "b7", "c8"] } },
      { text: { en: "Your only job is to keep the wall in one piece. Make small waiting moves and never step out to grab something.", pa: "ਤੁਹਾਡਾ ਇੱਕੋ ਕੰਮ ਇਹ ਕੰਧ ਸਾਬਤ ਰੱਖਣਾ ਹੈ। ਛੋਟੀਆਂ ਉਡੀਕ ਵਾਲੀਆਂ ਚਾਲਾਂ ਚੱਲੋ ਅਤੇ ਕੁਝ ਮਾਰਨ ਲਈ ਕਦੇ ਬਾਹਰ ਨਾ ਨਿਕਲੋ।" },
        board: { fen: "2k5/br3ppp/8/8/8/8/Q3K3/8 b - - 0 1", flip: true, arrows: [["c8", "d8"]] } },
    ],
    ex: { kind: "engineVs", fen: "2k5/br3ppp/8/8/8/8/Q3K3/8 b - - 0 1", goal: "hold", maxMoves: 14, depth: D,
      prompt: { en: "Hold the draw: keep your wall together.", pa: "ਬਰਾਬਰੀ ਬਚਾਓ: ਆਪਣੀ ਕੰਧ ਨੂੰ ਜੁੜੀ ਰੱਖੋ।" },
      hint: { en: "Make a quiet move such as Kd8 and keep the rook and bishop where they are.", pa: "ਸ਼ਾਂਤ ਚਾਲ ਚੱਲੋ, ਜਿਵੇਂ Kd8, ਅਤੇ ਹਾਥੀ ਤੇ ਊਠ ਆਪਣੀ ਥਾਂ 'ਤੇ ਰੱਖੋ।" } },
  },
];
