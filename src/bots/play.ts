// Play a bot (DECISIONS #69): the bot list, the colour choice, a full game, and the result.
// Takebacks and a hint arrow only against the first three bots. A game started from the Level 1 test
// records the test as passed when the learner wins (DECISIONS #53, #69).
import { Chess, type Square as CjSquare } from "chess.js";
import { Board } from "../chess/board";
import { placementFromFen, type Square } from "../chess/types";
import { confetti } from "../celebrate";
import { getEngine, stopEngine } from "../engine/browser";
import type { Uci } from "../engine/uci";
import { movesN, num, t, tx } from "../i18n";
import { icon } from "../icons";
import { checkSquare, refusal } from "../lesson/exercises";
import { captured, flagOutcome, movesFor, positionAt, premoveTargets, premovesOn, promotion } from "../play/gamekit";
import { type Clock, flagged, fmt, newClock, press, remaining, undoTurn } from "../play/clock";
import { saveGame } from "../play/history";
import { OFFLINE_APP } from "../native";
import { shareButton, wireShare } from "../play/share";
import { announceEnd, END_PAUSE, kindOf } from "../play/gameover";
import { gameMenuButton, wireGameMenu } from "../play/gamesettings";
import { readMove } from "../puzzles/notation";
import { moveFormHTML, refusalText } from "../puzzles/notationscreens";
import { pieceHTML } from "../chess/pieces";
import type { PieceCode } from "../chess/types";
import { myAvatarHTML } from "../me/family";
import { sound } from "../sound";
import { store } from "../store";
import { tabbar } from "../tabbar";
import { setLastGame } from "../review/screen";
import { copyText, pgnOf } from "../play/pgn";
import { type Bot, BOTS, botMove, epicFace, epicFaceMood, epicHero, nextOpponent } from "./bots";
import { goodMove, hanging } from "./gamecoach";
import { isSacrifice } from "../review/insights";
import { findTrap } from "./traps";
import { countChecks, letsOpponentWin, ODDS, oddsFen, type Odds, type Variant, VARIANTS, variantChoice, variantWinner } from "./variants";
import { courseOpening } from "../content/course";
import { commentary, type Threat } from "./commentary";
import { coachHTML, type Mood } from "../coach";
import { ask } from "../ui/dialog";
import type { CourseOpening } from "../content/course";
import { ALSO_GOOD, bookNext, gradeMove, isGreatSpot, type LearnLabel, LEVELS, type Level, mateIn, myWin, pauses } from "../learnplay/learn";
import type { Analysis, Score } from "../engine/uci";
import { cardHTML } from "../ui/ccard";
import { bannerHTML } from "../ui/banner";

const art = (b: Bot, mood: "neutral" | "win" | "lose") => b.art ? `<img class="botart" src="${b.art}-${mood}.webp" alt="">` : `<img class="botart" src="${epicFaceMood(b.id, mood)}" alt="">`;   // #156: the warrior's happy / bowing face on a result
/** Clean Champion (#151): the warrior's face on the player bar, its hero on the colour screen; a level boss keeps its own picture. */
const faceArt = (b: Bot) => b.art ? art(b, "neutral") : `<img class="botart" src="${epicFace(b.id)}" alt="">`;
const heroArt = (b: Bot) => b.art ? art(b, "neutral") : `<img class="botart herobig" src="${epicHero(b.id)}" alt="">`;
const fill = (s: string, b: Bot) => s.replace("{bot}", tx(b.name));
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** Learn & play: how long the suggestions wait after your turn starts (DECISIONS #143, the user: "3 or 4 seconds"). */
const HINT_DELAY = 3500;
/** Learn & play's grade badges and strip marks (DECISIONS #141), in the Game Review's colours. */
const BADGE: Record<string, string> = { brilliant: "!!", great: "!", book: "≡", best: "★", good: "✓", inaccuracy: "?!", mistake: "?", blunder: "??" };

export function botList(root: HTMLElement, go: (h: string) => void) {
  // DECISIONS #94 (trial A): one big "your next opponent" card, the other bots as a row of faces, and the other
  // ways to play folded into one row of chips
  const s = store.get(), young = s.look === "young";
  const next = nextOpponent(s.rating.r, s.stats.botWins);
  const beaten = (b: Bot) => s.stats.botWins[b.id] > 0;
  const chip = (attr: string, ic: Parameters<typeof icon>[0], label: string) => `<button class="waychip" ${attr}>${icon(ic)}<span>${label}</span>${icon("chevronRight")}</button>`;
  root.innerHTML = `<div class="screen tabbed hasbanner">
    <div class="lessonbar"><button class="iconbtn" data-home aria-label="${t("back")}">${icon("chevronLeft")}</button>
      <h1 class="grow">${t("tabPlay")}</h1></div>
    ${bannerHTML("play", t("tabPlay"))}
    <div class="oppcard">
      <img class="opphero" src="${epicHero(next.id)}" alt="" data-hide-on-error>
      <div class="oppbody">
        <small class="oppkick">${t("nextOpponent")}</small>
        <h2>${tx(next.name)} <small>~${num(next.rating)}</small></h2>
        <p>${tx(next.about)}</p>
        <button class="btn gold" data-bot="${next.id}">${icon("play")} ${t("playNow")}</button>
      </div>
    </div>
    ${young ? "" : `<p class="note ratingnote">${t("ratingLabel")}: <b>${num(s.rating.r)}</b></p>`}
    <div class="mtiles two playtiles">
    <button class="playcard coachcard" data-coachplay><span class="rushicon">${icon("hint")}</span>
      <span class="grow"><b>${t("playCoachTitle")}</b><small>${t("playCoachSub")}</small></span>${icon("arrowRight")}</button>
    <button class="playcard powercard" data-power><span class="orbgem card"><img class="gp" src="art/pieces/cburnett/wQ.svg" alt=""></span>
      <span class="grow"><b>${t("powerTitle")}</b><small>${t("powerCardSub")}</small></span>${icon("arrowRight")}</button>
    </div>
    <h2 class="sec">${t("allBots")}</h2>
    <div class="botfaces">${BOTS.map(b => `<button class="botface ${b.id === next.id ? "on" : ""} ${beaten(b) ? "won" : ""}" data-bot="${b.id}"
      aria-label="${tx(b.name)} ~${num(b.rating)}${beaten(b) ? `, ${t("beatenWord")}` : ""}"><img class="botart" src="${epicFace(b.id)}" alt="">
      ${beaten(b) ? `<i class="tick">${icon("check")}</i>` : ""}<span>${tx(b.name)}</span><small>~${num(b.rating)}</small></button>`).join("")}</div>
    <h2 class="sec">${t("otherWays")}</h2>
    <div class="ways">
      ${OFFLINE_APP ? "" : chip("data-online", "users", t("onlineTitle"))}
      ${chip("data-friend", "swords", t("friendTitle"))}
      ${young ? "" : chip("data-tourney", "trophy", t("tnTitle"))}
      ${chip("data-analysis", "search", t("anaTitle"))}
      ${chip("data-master", "book", t("mgTitle"))}
    </div></div>${tabbar("play")}`;
  root.querySelector<HTMLButtonElement>("[data-home]")!.onclick = () => go("#/");
  root.querySelectorAll<HTMLButtonElement>("[data-bot]").forEach(b => b.onclick = () => go(`#/play/${b.dataset.bot}`));
  root.querySelector<HTMLButtonElement>("[data-friend]")!.onclick = () => go("#/play/friend");
  root.querySelector<HTMLButtonElement>("[data-online]")?.addEventListener("click", () => go("#/online"));
  root.querySelector<HTMLButtonElement>("[data-tourney]")?.addEventListener("click", () => go("#/tourney"));
  root.querySelector<HTMLButtonElement>("[data-analysis]")!.onclick = () => go("#/analysis");
  root.querySelector<HTMLButtonElement>("[data-master]")!.onclick = () => go("#/master");
  root.querySelector<HTMLButtonElement>("[data-power]")!.onclick = () => go("#/power");
  root.querySelector<HTMLButtonElement>("[data-coachplay]")!.onclick = () => go(`#/play/${next.id}/coach`);
}

/** Play a bot from any position (the analysis board's "Play from here"): you take the side to move. */
export function playFrom(root: HTMLElement, bot: Bot, fen: string, go: (h: string) => void, opts?: { me?: "w" | "b"; back?: string }): () => void {
  return game(root, bot, opts?.me ?? new Chess(fen).turn(), go, opts?.back ?? "#/analysis", undefined, undefined, fen);
}

/** Colour choice (and a clock), then the game. `testLevel` = this game is that level's test. */
export function playBot(root: HTMLElement, bot: Bot, go: (h: string) => void, testLevel?: number, race?: number, coachMode = false): () => void {
  let cleanup = () => {};
  const back = testLevel ? "#/" : "#/play";
  const timed = !testLevel && !race && !coachMode;   // a level test and a coached game are always untimed
  const special = timed;   // odds and variants: only in a plain game (not a level test, a race or Play vs Coach)
  botOdds = "none"; botVariant = "none";
  const render = () => {
    root.innerHTML = `<div class="screen">
    <div class="lessonbar"><button class="iconbtn" data-back aria-label="${t("back")}">${icon("chevronLeft")}</button>
      <h1 class="grow">${testLevel ? fill(t("botTestTitle"), bot) : coachMode ? t("playCoachTitle") : tx(bot.name)}</h1></div>
    <div class="botintro">${heroArt(bot)}<h2>${tx(bot.name)} <small>~${num(bot.rating)}</small></h2><p>${tx(bot.about)}</p>
      ${race ? `<p class="raceline">${icon("target")} ${t("raceRule").replace("{n}", num(race)).replace("{bot}", tx(bot.name))}</p>` : ""}
      ${coachMode ? `<p class="helpline">${icon("ok")} ${t("playCoachSub")}</p><p class="note">${t("coachModeNote")}</p>` : `<p class="helpline">${icon(bot.help ? "ok" : "lock")} ${t(bot.help && testLevel ? "helpTest" : bot.help ? "helpOn" : "helpOff")}</p>`}</div>
    ${special ? `<h2 class="sec">${t("oddsTitle")}</h2>
    <div class="seg" role="group">${ODDS.map(o => `<button data-odds="${o}" aria-pressed="${botOdds === o}">${o === "none" ? t("oddsNone") : oddsName(o).replace(/^\p{Ll}/u, c => c.toUpperCase())}</button>`).join("")}</div>
    ${botOdds !== "none" ? `<p class="note">${t("oddsNote").replace("{bot}", tx(bot.name)).replace("{piece}", oddsPiece(botOdds))}</p>` : ""}
    <h2 class="sec">${t("variantTitle")}</h2>
    <div class="seg" role="group">${VARIANTS.map(v => `<button data-variant="${v}" aria-pressed="${botVariant === v}">${t(VARIANT_KEY[v])}</button>`).join("")}</div>
    ${botVariant !== "none" ? `<p class="helpline">${icon("target")} ${t(botVariant === "koth" ? "kothRule" : "threeRule")}</p><p class="note">${t("variantNote").replace("{bot}", tx(bot.name))}</p>` : ""}` : ""}
    ${timed ? `<h2 class="sec">${t("clockTitle")}</h2>
    <div class="seg tcs" role="group">${TCS.map(([id, m, inc]) => `<button data-tc="${id}" aria-pressed="${botTc === id}">${id === "none" ? t("clockNone") : inc ? `${num(m)} + ${num(inc)}` : `${num(m)} ${t("minutes")}`}</button>`).join("")}</div>
    ${botTc !== "none" && bot.help ? `<p class="note">${t("timedNoHelp")}</p>` : ""}` : ""}
    <h2 class="sec">${t("chooseColour")}</h2>
    <div class="seg colours" role="group">${(["w", "random", "b"] as const).map(c =>
      `<button data-c="${c}"><span class="kingdot ${c}"></span>${t(c === "w" ? "colourWhite" : c === "b" ? "colourBlack" : "colourRandom")}</button>`).join("")}</div>
  </div>`;
    root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => go(back);
    // odds and a variant do not mix: each one is its own kind of game
    root.querySelectorAll<HTMLButtonElement>("[data-odds]").forEach(b => b.onclick = () => { botOdds = b.dataset.odds as Odds; if (botOdds !== "none") botVariant = "none"; render(); });
    root.querySelectorAll<HTMLButtonElement>("[data-variant]").forEach(b => b.onclick = () => { botVariant = b.dataset.variant as Variant; if (botVariant !== "none") botOdds = "none"; render(); });
    root.querySelectorAll<HTMLButtonElement>("[data-tc]").forEach(b => b.onclick = () => { botTc = b.dataset.tc!; render(); });
    root.querySelectorAll<HTMLButtonElement>("[data-c]").forEach(b => b.onclick = () => {
      const c = b.dataset.c === "random" ? (Math.random() < .5 ? "w" : "b") : b.dataset.c as "w" | "b";
      const odds = special ? botOdds : "none", variant = special ? botVariant : "none";
      cleanup = game(root, bot, c, go, back, testLevel, race, odds === "none" ? undefined : oddsFen(odds, c === "w" ? "b" : "w"), timed ? botTc : "none", coachMode,
        undefined, { odds, variant });
    });
  };
  render();
  return () => cleanup();
}

// DECISIONS #84: the clocks offered against a bot (untimed stays the default: it is the best way to learn)
const TCS: [string, number, number][] = [["none", 0, 0], ["10", 10, 0], ["5", 5, 0], ["3+2", 3, 2]];
let botTc = "none";
// Play variety: the odds and the variant picked on the setup screen (reset each time the screen opens)
let botOdds: Odds = "none", botVariant: Variant = "none";
const VARIANT_KEY = { none: "variantStd", koth: "variantKoth", threecheck: "variantThree" } as const;
const ODDS_PIECE = { pawn: ["f", "P"], knight: ["b", "N"], rook: ["a", "R"] } as const;
const oddsName = (o: Exclude<Odds, "none">) => t(`pc${ODDS_PIECE[o][1]}` as Parameters<typeof t>[0]);
/** "f-pawn", "b-knight", "a-rook": the piece the bot gives. */
const oddsPiece = (o: Exclude<Odds, "none">) => `${ODDS_PIECE[o][0]}-${oddsName(o)}`;

/** Learn & play (DECISIONS #139): the chosen opening against the chosen level, with the meter, star moves and grades. */
export function playLearn(root: HTMLElement, opening: CourseOpening, level: Level, go: (h: string) => void, tc = "none"): () => void {
  return game(root, LEVELS[level], opening.side, go, "#/learnplay", undefined, undefined, undefined, tc, false, undefined, undefined, { opening });
}

/** A level's boss, round 3 (DECISIONS #109): a real game against the hero, as White, no take-backs, unrated. */
export function playBoss(root: HTMLElement, bot: Bot, go: (h: string) => void, back: string, onDone: (r: "won" | "lost" | "draw") => void): () => void {
  return game(root, bot, "w", go, back, undefined, undefined, undefined, "none", false, onDone);
}

function game(root: HTMLElement, bot: Bot, me: "w" | "b", go: (h: string) => void, back: string, testLevel?: number, race?: number, startFen?: string, tc = "none", coachMode = false,
  bossDone?: (r: "won" | "lost" | "draw") => void, special?: { odds: Odds; variant: Variant }, learn?: { opening: CourseOpening }): () => void {
  const g = startFen ? new Chess(startFen) : new Chess();
  // odds and variant games are unrated, like Play vs Coach (DECISIONS #108), and do not count as a bot win
  const odds = special?.odds ?? "none", variant = special?.variant ?? "none", unrated = odds !== "none" || variant !== "none";
  const vstate = () => ({ variant, checks: countChecks(g.history({ verbose: true })) });
  const them: "w" | "b" = me === "w" ? "b" : "w";
  let busy = false, alive = true, over = false, timer = 0;
  // the engine failed and the bot played a random legal move at least once: the game is practice, never rated
  let botFailed = false;
  // DECISIONS #84: a premove queued while the bot thinks, and the move being looked at (null = the live game)
  let pre: [Square, Square] | null = null, view: number | null = null;
  // Insights (DECISIONS #113): your thinking time per move, by ply; your turn starts when the bot's move lands
  const times: (number | null)[] = [];
  let turnAt = Date.now();
  // a game with a take-back or a hint, or a capture race, doesn't move the playing rating (full check 2026-10-08)
  // a game with the coach explaining every move (DECISIONS #108) is unrated, like one with take-backs
  let helped = coachMode || !!learn;   // Learn & play is unrated too
  const tcDef = TCS.find(x => x[0] === tc);
  // the clock is charged from the side that moved first, so a game from a set position starts the right clock
  let clock: Clock | null = tcDef && tcDef[1] ? { ...newClock(tcDef[1], tcDef[2]), turn: g.turn() } : null;
  const help = (bot.help && !clock) || !!learn;   // take-backs and hints would make a clock meaningless; Learn & play always lets you go back (#144)
  const hintOk = help && variant === "none";   // Stockfish's hint knows only standard chess
  // DECISIONS #94: no coach for the 16+ look, unless they asked for one (Play vs Coach, #108)
  const lookOf = store.get().look, coached = lookOf !== "adult" || coachMode || !!learn;
  root.innerHTML = `<div class="screen cardscreen">
    <div class="lessonbar"><button class="iconbtn" data-back aria-label="${t("back")}">${icon("chevronLeft")}</button>
      <h1 class="grow">${tx(bot.name)} <small>~${num(bot.rating)}</small></h1></div>
    ${unrated ? `<p class="note vline" data-vline></p>` : ""}
    ${learn ? `<div class="lmeter" data-lmeter role="meter" aria-label="${t("lpMeterLabel")}" aria-valuemin="0" aria-valuemax="100"></div>` : ""}
    <div class="pbar" data-top></div>
    <div class="frame"><div class="boardwrap" data-board></div><div class="overcard" data-card hidden></div>${learn ? `<div class="lpause" data-lpause hidden></div>` : ""}</div>
    <div class="pbar" data-bottom></div>
    ${coached ? cardHTML({ cls: "gcoach", body: `${learn ? `<div class="lpstrip" data-lpstrip aria-live="polite" hidden></div>` : ""}<div class="av" data-cav></div><div class="bubble" data-csay aria-live="polite"></div>` }) : ""}
    ${learn ? `<div class="coachbtns"><button class="btn ghost" data-lphide>${t("lpHide")}</button></div>` : ""}
    ${coachMode ? `<div class="coachbtns"><button class="btn ghost" data-cshow>${t("coachShow")}</button><button class="btn ghost" data-cquiet>${t("coachQuiet")}</button></div>` : ""}
    <p class="gstate" data-state aria-live="polite"></p>
    <div class="moverow"><button class="iconbtn" data-prev aria-label="${t("movePrev")}">${icon("chevronLeft")}</button>
      <div class="movelist grow" data-moves></div>
      <button class="iconbtn" data-next aria-label="${t("moveNext")}">${icon("chevronRight")}</button></div>
    ${store.get().typeMoves ? moveFormHTML(t("gsKeysPlay")) : ""}
    <div class="extra" data-extra></div>
    <div class="actions pin" data-acts>
      ${help ? `<button class="btn ghost" data-undo>${icon("again")} ${t("takeback")}</button>` : ""}
      ${hintOk && !testLevel && !learn ? `<button class="btn ghost" data-hint>${icon("hint")} ${t("hint")}</button>` : ""}
      <button class="btn ghost" data-resign>${t("resign")}</button>
    </div></div>`;
  const board = new Board(root.querySelector("[data-board]")!, { flip: me === "b", game: true });
  root.querySelector(".screen")?.classList.add("gamescreen");   // DECISIONS #110 (look C): games are black and gold
  root.querySelector<HTMLElement>(".screen")!.dataset.botgame = "1";   // DECISIONS #128: the wide panel's tabs are for this game only
  if (startFen) root.querySelector<HTMLElement>(".screen")!.dataset.setpos = "1";
  if (learn) root.querySelector<HTMLElement>(".screen")!.dataset.learn = "1";   // the wide panel opens on its Coach tab   // its moves do not start from the usual position
  root.querySelector(".lessonbar")!.insertAdjacentHTML("beforeend", gameMenuButton());   // DECISIONS #115
  wireGameMenu(root, board, coachMode);
  const extra = root.querySelector<HTMLElement>("[data-extra]")!;
  const stateEl = root.querySelector<HTMLElement>("[data-state]")!;
  const say = (html: string) => { stateEl.innerHTML = html; };
  /** The coach speaks (key moments only); `null` lets the bubble go quiet again, keeping its space. */
  const coach = (text: string | null, mood: Mood = "happy", cls = "", html = false) => {
    if (!coached) return;
    const b = root.querySelector<HTMLElement>("[data-csay]")!;
    root.querySelector<HTMLElement>("[data-cav]")!.innerHTML = coachHTML(lookOf, text ? mood : "neutral");
    b.className = `bubble ${text ? cls : "quiet"}`;
    if (html) b.innerHTML = text ?? ""; else b.textContent = text ?? "";
  };
  // Play vs Coach (DECISIONS #108): the threat (red arrow) and the idea (green arrow, on request) for the live position
  let threatArrow: [Square, Square][] = [], ideaArrow: [Square, Square][] = [], showIdea = false, quiet = false, said = -1;
  const pcName = (type: string) => t(`pc${type.toUpperCase()}` as Parameters<typeof t>[0]);
  const ctx = { board, extra, say: () => {}, status: () => {}, done: () => {} };

  /** The two player bars (DECISIONS #84, chess.com's layout): picture, name, what they have taken, the clock. */
  function bars() {
    const vl = root.querySelector<HTMLElement>("[data-vline]");
    if (vl) {
      const ck = vstate().checks;
      vl.textContent = variant === "koth" ? t("kothLine")
        : variant === "threecheck" ? t("threeLine").replace("{a}", num(ck[me])).replace("{b}", num(ck[them])).replace("{bot}", tx(bot.name))
        : t("oddsLine").replace("{bot}", tx(bot.name)).replace("{piece}", oddsPiece(odds as Exclude<Odds, "none">));
    }
    const c = captured(g), now = Date.now();
    const caps = (by: "w" | "b") => c[by].map(p => `<span class="cp">${pieceHTML(`${by === "w" ? "b" : "w"}${p.toUpperCase()}` as PieceCode)}</span>`).join("");
    const lead = (side: "w" | "b") => { const l = side === "w" ? c.lead : -c.lead; return l > 0 ? `<span class="lead">+${num(l)}</span>` : ""; };
    const clk = (side: "w" | "b") => clock ? `<b class="clk ${clock.turn === side && clock.since !== null && !over ? "run" : ""} ${remaining(clock, side, now) < 20000 ? "low" : ""}">${fmt(remaining(clock, side, now))}</b>` : "";
    root.querySelector("[data-top]")!.innerHTML = `<span class="av">${over ? art(bot, lastResult === "won" ? "lose" : lastResult === "lost" ? "win" : "neutral") : faceArt(bot)}</span>
      <div class="grow"><b>${tx(bot.name)} <small>~${num(bot.rating)}</small></b><div class="caps">${caps(them)}${lead(them)}</div></div>${clk(them)}`;
    root.querySelector("[data-bottom]")!.innerHTML = `<span class="av">${myAvatarHTML()}</span>
      <div class="grow"><b>${t("you")}</b><div class="caps">${caps(me)}${lead(me)}</div></div>${clk(me)}`;
  }
  let lastResult: "won" | "lost" | "draw" | null = null;

  const show = (anim = false, arrows?: [Square, Square][]) => {
    const h = g.history({ verbose: true }), n = h.length, at = view ?? n;
    const p = positionAt(g, at);
    const live = view === null && coachMode && !over;
    board.set(placementFromFen(p.fen), { lastMove: p.last, check: at === n ? checkSquare(g) : undefined, premove: pre ?? undefined,
      arrows: arrows ?? (live && showIdea ? ideaArrow : undefined), threats: live && !quiet ? threatArrow : undefined,
      // DECISIONS #140 (trial C): the computer's last move keeps a gold trail until you move
      ...(view === null && !over && p.last && at > 0 && h[at - 1].color === them ? { trail: p.last as [Square, Square] } : {}),
      ...(learn && view === null && !over && star && starsOn ? { starMove: [star.from, star.to] as [Square, Square], ghost: { sq: star.to, piece: star.piece } } : {}),
      ...(learn && view === null && !over && star2 && starsOn ? { starMove2: star2 } : {}),
      // DECISIONS #141: your last move's grade as a badge on its square, while your piece is still there
      ...(learn && view === null && badge && g.get(badge.sq as CjSquare)?.color === me ? { decor: { [badge.sq]: `<span class="mbadge ${badge.label}" aria-hidden="true">${BADGE[badge.label]}</span>` } } : {}) },
      anim && view === null && p.last ? p.last : undefined);
    const list = root.querySelector<HTMLElement>("[data-moves]")!;
    const off = h[0]?.color === "b" ? 1 : 0;   // a game from a set position with Black to move numbers "1... e5"
    list.innerHTML = g.history().map((m, i) =>
      `${(i + off) % 2 ? "" : `<i>${num(Math.floor((i + off) / 2) + 1)}.</i>`}<button class="mv ${i === at - 1 && view !== null ? "on" : ""}" data-ply="${i + 1}">${m}</button>`).join(" ");
    list.querySelectorAll<HTMLButtonElement>("[data-ply]").forEach(b => b.onclick = () => look(+b.dataset.ply!));
    if (view === null) list.scrollLeft = 1e6; else list.querySelector(".mv.on")?.scrollIntoView({ block: "nearest", inline: "center" });
    root.querySelector<HTMLElement>("[data-board]")!.classList.toggle("past", view !== null);
    bars();
  };
  /** Step back through the game (chess.com's arrows under the board); the last move is the live game again. */
  const look = (n: number) => { const len = g.history().length; view = n >= len ? null : Math.max(0, n); show(); };
  // the capture race (Level 1 test): pieces taken by each side so far
  const taken = (by: "w" | "b") => g.history({ verbose: true }).filter(m => m.color === by && m.captured).length;
  const raceText = () => race ? ` <span class="race">${t("raceScore").replace("{a}", num(taken(me))).replace("{b}", num(taken(them))).replace("{n}", num(race)).replace("{bot}", tx(bot.name))}</span>` : "";
  const turnText = () => say((g.inCheck() ? `<b class="warn">${t("inCheckNow")}</b>` : `<b>${t("yourMove")}</b>`) + raceText());
  const tick = () => { if (clock) clock = press(clock, Date.now()); };

  /** Trap alert (DECISIONS #133 d): once per kind per game, in the first 20 plies, never giving the move. Only with
   *  a coach on screen: not the Young look (too much text), not focus mode, not Play vs Coach (it has its own words),
   *  not a set position, a boss or a race. */
  const trapSaid = new Set<string>();
  function trapAlert() {
    const s = store.get();
    if (!coached || lookOf === "young" || s.focusMode || coachMode || startFen || variant !== "none" || bossDone || race || over) return;
    const studied = (id: string) => (s.rep.course?.[id] ?? []).includes("win");
    const hit = findTrap(g.fen(), me, g.history().length, studied);
    if (!hit || trapSaid.has(hit.kind)) return;
    const o = courseOpening(hit.openingId); if (!o) return;
    trapSaid.add(hit.kind);
    coach(t(hit.kind === "walkin" ? "trapWalkin" : "trapBot").replace("{name}", tx(o.name)), hit.kind === "walkin" ? "think" : "cheer", hit.kind === "walkin" ? "no" : "ok");
  }

  async function reply() {
    busy = true; say(fill(t("botThinking"), bot));
    await wait(1000);   // DECISIONS #110, #140: your move lands (0.55s) and rests a moment before the bot answers
    const legal = g.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion ?? ""));
    // if the engine fails (a worker crash, low memory on an old phone) the bot still answers with a legal move,
    // rather than leaving the game "thinking" for ever with your pieces locked
    let mv: string;
    try {
      const eng = getEngine();   // fresh each time: a dead engine is replaced by a new one (engine/browser.ts)
      // Learn & play: while the game is still on the opening's line, the computer keeps to it
      const bk = learn ? bookNext(learn.opening, g.history()) : null;
      const bkMove = bk ? new Chess(g.fen()).move(bk.san, { strict: false }) : null;
      mv = bkMove ? bkMove.from + bkMove.to + (bkMove.promotion ?? "") : await botMove(eng, g.fen(), legal, bot, Math.random, g.history());
      // a variant: take a win, avoid letting you win next move (src/bots/variants.ts); the engine's other candidates are asked only when needed
      if (variant !== "none") {
        const vs = vstate();
        const ranked = letsOpponentWin(g.fen(), mv, vs) ? (await eng.candidates(g.fen(), { n: 8, depth: Math.max(2, Math.min(bot.depth, 8)) })).map(c => c.move) : [];
        mv = variantChoice(g.fen(), vs, mv, ranked, legal);
      }
    }
    catch { mv = legal[Math.floor(Math.random() * legal.length)]; botFailed = true; }
    if (!alive || over) return;   // resigned, out of time, or left while the bot was thinking: its move must not land
    // the clock ran out while the bot thought (or before it moved): no move lands and no increment is paid
    if (clock) { const f = flagged(clock, Date.now()); if (f) { checkEnd(false, f); bars(); return; } }
    g.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] }); tick(); turnAt = Date.now();
    const queued = pre; pre = null;
    busy = false; show(true);   // not busy BEFORE drawing, so your pieces are drawn as pick-up-able
    if (checkEnd()) return;
    turnText();
    trapAlert();
    void explain();
    void learnLook();
    // the premove plays at once if it is still legal (promoting to a queen, as premoves do); otherwise it is dropped
    if (queued && view === null && movesFor(g, queued[0], queued[1]).length) { await wait(120); if (alive && !over && !busy) await play(queued[0], queued[1], "q"); }
  }

  async function play(from: Square, to: Square, promo?: string) {
    const legal = movesFor(g, from, to);
    if (!legal.length) { board.shake(to); say(refusal(g.fen(), from, to)); return; }
    busy = true;
    const pr = legal[0].promotion ? promo ?? await promotion(ctx, me, legal[0].to as Square) : undefined;
    if (over) return;   // the clock ran out while the promotion choice was open
    if (clock) { const f = flagged(clock, Date.now()); if (f) { checkEnd(false, f); bars(); return; } }   // flagged but not yet noticed by the timer: the move is refused
    const before = new Set(hanging(g.fen(), me).map(h => h.sq));
    const sansBefore = g.history(), fenBefore = g.fen();
    times[g.history().length] = Date.now() - turnAt;
    star = null; star2 = null;   // Learn & play: the stars were for the move just made
    const m = g.move({ from: legal[0].from, to: legal[0].to, promotion: pr }); tick(); show(true);
    if (learn) {
      if (checkEnd()) return;
      // #147: the computer's clock waits while your move is graded or the Try again card is up
      if (clock) clock = { ...clock, since: null };
      const go = await judge(m, sansBefore, fenBefore);
      if (clock && !over) clock = { ...clock, since: Date.now() };
      if (go && !over) await reply();
      return;
    }
    if (!g.isGameOver()) {
      // a newly hanging piece outranks praise: warn only where a take-back is on, and never in a level test
      const fresh = help && !testLevel ? hanging(g.fen(), me).find(h => !before.has(h.sq) || h.sq === m.to) : undefined;
      if (fresh) coach(t("gcHang").replace("{piece}", pcName(fresh.type)).replace("{sq}", fresh.sq), "oops", "no");
      else if (goodMove(m)) coach(m.san.includes("+") ? t("gcCheck") : t("gcTake").replace("{piece}", pcName(m.captured!)), "cheer", "ok");
      else coach(null);
    }
    if (!checkEnd()) await reply();
  }

  // ---- Learn & play (DECISIONS #139) ----
  let star: { from: Square; to: Square; piece: PieceCode } | null = null, star2: [Square, Square] | null = null, starsOn = true, retrying = false;
  let badge: { sq: Square; label: LearnLabel } | null = null;
  let pauseDone: (() => void) | null = null;
  /** Your turn's look: the best move and its score, and how far ahead of the second best it is (win points, #141). */
  let prevLook: Promise<(Analysis & { ply: number; fen: string; gap: number; second?: { move: string; score: Score } }) | null> = Promise.resolve(null), gradeHTML = "";
  /** The strip at the top (#141): the grade of your move in its colour. */
  const strip = (label: LearnLabel | null, san = "") => {
    const el = root.querySelector<HTMLElement>("[data-lpstrip]"); if (!el) return;
    el.hidden = !label; if (!label) return;
    el.className = `lpstrip ${label}`;
    el.innerHTML = `<b>${BADGE[label]}</b> ${t(`lbl_${label}` as "lbl_best")} · ${esc(san)}`;
  };
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const pct = (x: number) => num(Math.round(x));
  function meter(mine: number) {
    const el = root.querySelector<HTMLElement>("[data-lmeter]"); if (!el) return;
    const m = Math.max(0, Math.min(100, mine));
    el.setAttribute("aria-valuenow", String(Math.round(m)));
    el.innerHTML = `<span>${t("you")} <b>${pct(m)}%</b></span><div class="hbar"><i style="width:${m}%"></i></div><span><b>${pct(100 - m)}%</b> ${tx(bot.name)}</span>`;
  }
  const sanOf = (fen: string, uci: string) => { try { return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san; } catch { return uci; } };
  /** Your turn: look at the position, set the meter, and maybe show a star move (the opening's own, a mate, or now and then the best). */
  async function learnLook() {
    if (!learn || over || g.turn() !== me) return;
    const ply = g.history().length, fen = g.fen();
    star = null; star2 = null;
    prevLook = (async () => {
      try {
        const c = await getEngine().candidates(fen, { n: 2, depth: 12, movetime: 5000 });
        if (!c.length) return null;
        const gap = c[1] ? myWin(c[0].score, me, me) - myWin(c[1].score, me, me) : 0;   // a forced move is never "great"
        return { best: c[0].move, score: c[0].score, pv: [c[0].move], ply, fen, gap, second: c[1] };
      } catch { return null; }
    })();
    const a = await prevLook;
    // #147: stale if the position changed, not just the move count (a take-back then a different move has the same count)
    if (!a) retrying = false;
    if (!alive || over || g.fen() !== fen || !a) return;
    meter(myWin(a.score, me, me));
    if (retrying) { retrying = false; return; }   // after "Try again" the hint is in the coach's words, not an arrow
    // DECISIONS #142: two suggestions every turn, the player chooses. Gold = the first (the opening's move while in its
    // line, else Stockfish's best, named Checkmate / Brilliant / Great / Best); silver = a second move, when it is nearly
    // as good (within ALSO_GOOD points), named Brilliant if it is a sacrifice, else "Also good".
    const bk = bookNext(learn.opening, g.history());
    const where = (u: string) => { const pc = new Chess(fen).get(u.slice(0, 2) as CjSquare); return (k: string) => t(k as "lpStarBest").replace("{piece}", pcName(pc?.type ?? "p")).replace("{sq}", u.slice(2, 4)); };
    let first: string | null = null, text = "", alt: { move: string; score: Score } | undefined, firstScore = a.score;
    if (bk) {
      const mv = new Chess(fen).move(bk.san, { strict: false });
      first = mv.from + mv.to + (mv.promotion ?? "");
      text = t("lpStarBook").replace("{name}", tx(learn.opening.name)).replace("{piece}", pcName(mv.piece)).replace("{sq}", mv.to) + (bk.note ? " " + tx(bk.note) : "");
      alt = a.best !== first ? { move: a.best, score: a.score } : a.second;
    } else if (a.best.length >= 4) {
      first = a.best;
      const n = mateIn(a.score);
      text = n ? (n === 1 ? t("lpMate1") : t("lpMateN").replace("{n}", num(n)))
        : isGreatSpot(a.gap) ? where(a.best)(isSacrifice(fen, a.best) ? "lpStarBrilliant" : "lpStarGreat")
        : where(a.best)("lpStarBest");
      alt = n ? undefined : a.second;
    }
    if (first && first.length >= 4) {
      const pc = new Chess(fen).get(first.slice(0, 2) as CjSquare)!;
      star = { from: first.slice(0, 2) as Square, to: first.slice(2, 4) as Square, piece: `${pc.color}${pc.type.toUpperCase()}` as PieceCode };
    }
    star2 = null;
    let altText = "";
    if (alt && alt.move.length >= 4 && alt.move !== first && myWin(alt.score, me, me) >= myWin(firstScore, me, me) - ALSO_GOOD) {
      star2 = [alt.move.slice(0, 2) as Square, alt.move.slice(2, 4) as Square];
      altText = where(alt.move)(isSacrifice(fen, alt.move) ? "lpStarBrilliant" : "lpStarAlso");
    }
    // DECISIONS #143: the hints wait HINT_DELAY from the start of your turn, so you think first; the grade shows at once
    const s1 = star, s2 = star2; star = null; star2 = null;
    if (gradeHTML) coach(gradeHTML, "happy", "", true);
    show();
    const left = HINT_DELAY - (Date.now() - turnAt);
    if (left > 0) await wait(left);
    if (!alive || over || g.history().length !== ply || retrying) return;
    star = s1; star2 = s2;
    const starLine = first && starsOn ? `<span class="starline">${esc(text)}</span>${altText ? `<br><span class="starline alt">${esc(altText)}</span>` : ""}` : "";
    if (gradeHTML || starLine) coach(`${gradeHTML}${gradeHTML && starLine ? "<br>" : ""}${starLine}`, starLine ? "cheer" : "happy", "", true);
    show();
  }
  /** After your move: grade it. Returns true to let the computer answer, false while the Try again card is up. */
  async function judge(m: { san: string; from: string; to: string; promotion?: string }, sansBefore: string[], fenBefore: string): Promise<boolean> {
    const prev = await prevLook;
    if (!learn || !prev || prev.ply !== sansBefore.length || prev.fen !== fenBefore || !alive || over) { gradeHTML = ""; return alive && !over; }
    coach(t("coachLooking"), "think");
    let a: Analysis;
    try { a = await getEngine().analyse(g.fen(), { depth: 12, movetime: 5000 }); } catch { gradeHTML = ""; coach(null); return alive && !over; }
    if (!alive || over) return false;
    const before = myWin(prev.score, me, me), after = myWin(a.score, them, me);
    const uci = m.from + m.to + (m.promotion ?? "");
    const inBook = bookNext(learn.opening, sansBefore)?.san === m.san;
    const { label } = gradeMove(before, after, uci === prev.best, inBook, prev.gap, uci === prev.best && isSacrifice(fenBefore, uci));
    meter(after);
    badge = { sq: m.to as Square, label }; strip(label, m.san); show();
    let why: string;
    if (label === "book") why = t("lpBookMove").replace("{name}", tx(learn.opening.name));
    else if (label === "great") why = t("lpGreatWhy");
    else if (label === "brilliant") why = t("lpBrilliantWhy");
    else if (label === "best" || label === "good") why = t(label === "best" ? "reviewBest" : "reviewGood");
    else {
      const theirMate = a.score.mate !== undefined && a.score.mate > 0;
      let took: { captured?: string; to: string } | null = null;
      try { took = a.best.length >= 4 ? new Chess(g.fen()).move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] }) : null; } catch { took = null; }
      why = theirMate ? t("lpWhyMate").replace("{bot}", tx(bot.name))
        : took?.captured ? t("lpWhyTake").replace("{bot}", tx(bot.name)).replace("{piece}", pcName(took.captured)).replace("{sq}", took.to)
        : t("lpWhyBetter").replace("{move}", sanOf(fenBefore, prev.best));
    }
    gradeHTML = `<b class="tag ${label}">${t(`lbl_${label}` as "lbl_best")}</b> ${esc(m.san)} · ${esc(why)}`;
    coach(gradeHTML, label === "blunder" || label === "mistake" ? "oops" : label === "inaccuracy" ? "think" : "cheer", "", true);
    if (label === "great" || label === "brilliant") sound.complete();
    // DECISIONS #144: after an Inaccuracy the Take back button glows, to invite another try (the game goes on)
    if (label === "inaccuracy") { const u = root.querySelector<HTMLElement>("[data-undo]"); u?.classList.remove("invite"); void u?.offsetWidth; u?.classList.add("invite"); }
    if (!pauses(label)) return true;
    // the Try again card (option C's pause): your chance before and after, a small hint from the better move, two buttons
    const best = (() => { try { return new Chess(fenBefore).move({ from: prev.best.slice(0, 2), to: prev.best.slice(2, 4), promotion: prev.best[4] }); } catch { return null; } })();
    const hint = !best ? "" : best.san.includes("+") || best.san.includes("#") ? t("lpHintCheck") : best.captured ? t("lpHintTake") : t("lpHintPiece").replace("{piece}", pcName(best.piece));
    const card = root.querySelector<HTMLElement>("[data-lpause]")!;
    card.innerHTML = `<b class="tag ${label}">${t(`lbl_${label}` as "lbl_best")}</b>
      <p>${esc(t("lpPauseBody").replace("{a}", pct(before)).replace("{b}", pct(after)))}</p>${hint ? `<p class="hint">${esc(hint)}</p>` : ""}
      <div class="two"><button class="btn gold" data-lptry>${t("lpTryAgain")}</button><button class="btn ghost" data-lpkeep>${t("lpKeep")}</button></div>`;
    card.hidden = false;
    return new Promise<boolean>(done => {
      card.querySelector<HTMLButtonElement>("[data-lptry]")!.onclick = () => {
        if (over || !alive) return;
        card.hidden = true; g.undo(); times.length = g.history().length; turnAt = Date.now();
        pre = null; view = null;   // #147: a premove queued for the old position must not fire in the new one
        if (clock) { clock = undoTurn(clock, Date.now()); clock = { ...clock, left: { ...clock.left, [me]: Math.max(0, clock.left[me] - clock.inc) }, since: Date.now() }; }
        gradeHTML = ""; retrying = true; busy = false; badge = null; strip(null); show(); turnText();
        coach(hint ? `<span class="starline">${esc(hint)}</span>` : null, "think", "", true);
        void learnLook(); done(false);
      };
      card.querySelector<HTMLButtonElement>("[data-lpkeep]")!.onclick = () => { card.hidden = true; done(alive && !over); };
      pauseDone = () => { card.hidden = true; done(false); };   // the game ended or was left while the card was up
    });
  }

  /** Play vs Coach: on your turn, the threat and the idea in one bubble, from facts (src/bots/commentary.ts). */
  async function explain() {
    if (!coachMode || quiet || over || g.turn() !== me) return;
    const ply = g.history().length;
    if (said === ply) return;
    said = ply; threatArrow = []; ideaArrow = []; showIdea = false;
    const showBtn = root.querySelector<HTMLButtonElement>("[data-cshow]")!;
    showBtn.textContent = t("coachShow"); showBtn.disabled = true;   // nothing to show until the coach has looked
    coach(t("coachLooking"), "think");
    let c;
    try { c = await commentary(getEngine(), g.fen(), ply); } catch { showBtn.disabled = false; return; }
    showBtn.disabled = false;
    if (!alive || over || g.history().length !== ply || quiet) return;   // you moved, or the game ended, while it looked
    const th: Threat = c.threat;
    const threatText = th.kind === "check" ? t("thrCheck") : th.kind === "mate" ? t("thrMate")
      : th.kind === "take" ? t("thrTake").replace("{piece}", pcName(th.piece)).replace("{sq}", th.sq) : t("thrNone");
    threatArrow = th.kind === "take" ? [[th.from, th.sq]] : th.kind === "check" || th.kind === "mate" ? [[th.from, th.to]] : [];
    if (c.idea) ideaArrow = [[c.idea.from, c.idea.to]];
    const ideaText = c.idea ? t(`idea_${c.idea.kind}` as Parameters<typeof t>[0]) : "";
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    coach(`${th.kind === "none" ? esc(threatText) : `<b class="warn">${esc(threatText)}</b>`} ${ideaText ? `<b class="idea">${esc(ideaText)}</b>` : ""}`,
      th.kind === "none" ? "happy" : "think", "", true);
    show();
  }

  /** Ends the game if it is over. `flag` = the side whose time ran out. */
  function checkEnd(resigned = false, flag?: "w" | "b"): boolean {
    if (over) return true;
    const raceWon = !!race && taken(me) >= race, raceLost = !!race && taken(them) >= race;
    const vw = variant === "none" ? null : variantWinner(g, variant, vstate().checks);
    if (!resigned && !flag && !g.isGameOver() && !raceWon && !raceLost && !vw) return false;
    over = true; clearInterval(timer);
    pauseDone?.(); pauseDone = null;   // #147: the Try again card never outlives the game
    // out of time loses, unless the other side has only its king: it could never mate, so it is a draw
    const flagDraw = !!flag && flagOutcome(g, flag) === "draw";
    const won = !resigned && !flagDraw && (vw === me || (!vw && g.isCheckmate() && g.turn() !== me) || (!g.isCheckmate() && raceWon) || flag === them);
    const lost = !won && !flagDraw && (resigned || vw === them || (!vw && g.isCheckmate() && g.turn() === me) || raceLost || flag === me);
    const how = resigned ? t("byResign") : flag ? t("byTime") : vw ? t(variant === "koth" ? "byKoth" : "byThreeCheck") : g.isCheckmate() ? t("byMate") : raceWon || raceLost ? t("byRace").replace("{n}", num(race!)) : g.isStalemate() ? t("byStalemate") : t("byRule");
    // a boss game is the hero's, not a bot's: it counts as practice, never as a bot win or for the rating
    if (bossDone || unrated || botFailed || learn) store.recordPractice();
    else store.recordGame(bot.id, won, helped || race ? undefined : bot.rating, won ? 1 : lost ? 0 : 0.5, clock ? tc : "none");
    if (won && testLevel) store.recordTest(testLevel, 1, true);
    lastResult = won ? "won" : lost ? "lost" : "draw";
    bossDone?.(lastResult);
    coach(t(won ? "gcWon" : lost ? "gcLost" : "gcDraw"), won ? "cheer" : lost ? "think" : "happy", won ? "ok" : "");
    // a variant game is not saved: Game Review and Insights judge by standard chess, which would mislead
    if (variant === "none") saveGame({ at: new Date().toISOString(), opp: bot.name, oppRating: bot.rating, me, result: lastResult, tc: clock ? tc : undefined, uci: uciOf(), startFen,
      ms: uciOf().map((_, i) => times[i] ?? null), ...(odds !== "none" || botFailed ? { unrated: true } : {}) });
    // DECISIONS #117: the badges and the banner on the board first, then the result card
    // the game is over NOW, before the result card appears a moment later: say so, and lock the buttons
    say(`<b>${lastResult === "won" ? t("gameWon") : lastResult === "lost" ? fill(t("gameLost"), bot) : t("gameDrawn")}</b> · ${how}`);
    root.querySelectorAll<HTMLButtonElement>("[data-acts] button").forEach(b => { b.disabled = true; });
    announceEnd(board, kindOf(how, lastResult === "draw"), won ? them : lost ? me : null);
    setTimeout(() => alive && result(lastResult!, how), END_PAUSE);
    return true;
  }
  const uciOf = () => g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion ?? ""));

  /** The result as a card over the final position (DECISIONS #84); closing it leaves the same buttons below the board. */
  function result(r: "won" | "lost" | "draw", how: string) {
    view = null; pre = null; show(); say("");
    if (r === "won") sound.complete();
    // Game Review straight after the game (DECISIONS #73); the game is also kept in Your games (Me tab)
    if (variant === "none") setLastGame({ uci: uciOf(), me, botName: bot.name, oppRating: bot.rating, back: location.hash.split("?")[0], startFen });
    const buttons = `${g.history().length >= 2 && variant === "none" ? `<button class="btn wide gold" data-review>${icon("target")} ${t("reviewTitle")}</button>` : ""}
      <div class="two"><button class="btn ghost" data-again>${t("rematch")}</button><button class="btn ghost" data-other>${bossDone ? t("bossBack") : testLevel ? t("backHome") : t("newBot")}</button></div>
      ${g.history().length >= 2 ? shareButton() : ""}<button class="linkbtn" data-pgn>${t("copyPgn")}</button><div data-pgnbox></div>`;
    const card = root.querySelector<HTMLElement>("[data-card]")!;
    card.innerHTML = `<button class="iconbtn x" data-x aria-label="${t("close")}">${icon("close")}</button>
      ${art(bot, r === "won" ? "lose" : r === "lost" ? "win" : "neutral")}
      <h2>${r === "won" ? t("gameWon") : r === "lost" ? fill(t("gameLost"), bot) : t("gameDrawn")}</h2><p>${how} · ${movesN(Math.ceil(g.history().length / 2))}</p>
      ${botFailed ? `<p class="note">${t("botProblem")}</p>` : ""}
      ${r === "won" && testLevel ? `<p class="testmsg">${t("botTestPassed")}</p>` : ""}${buttons}`;
    card.hidden = false;
    root.querySelector<HTMLElement>("[data-acts]")!.innerHTML = `<div class="resultacts">${buttons}</div>`;
    root.querySelector<HTMLElement>("[data-acts]")!.hidden = true;
    if (r === "won") confetti(root.querySelector(".screen")!);
    root.querySelectorAll<HTMLButtonElement>("[data-review]").forEach(b => b.onclick = () => go("#/review"));
    // DECISIONS #115: the final position as a picture, with the learner's animal and no names
    wireShare(root, () => { const last = g.history({ verbose: true }).at(-1);
      return { pos: placementFromFen(g.fen()), lastMove: last ? [last.from, last.to] : undefined, flip: me === "b", result: r, how, opp: bot.name, moves: Math.ceil(g.history().length / 2) }; });
    root.querySelectorAll<HTMLButtonElement>("[data-again]").forEach(b => b.onclick = () => go(`${location.hash.split("?")[0]}?${Date.now()}`));
    root.querySelectorAll<HTMLButtonElement>("[data-other]").forEach(b => b.onclick = () => go(back));
    root.querySelectorAll<HTMLButtonElement>("[data-pgn]").forEach(b => b.onclick = () => {
      const you = t("you"), name = tx(bot.name), res = r === "draw" ? "1/2-1/2" : (r === "won") === (me === "w") ? "1-0" : "0-1";
      void copyText(pgnOf(uciOf(), me === "w" ? you : name, me === "w" ? name : you, res, startFen), b.nextElementSibling as HTMLElement);
    });
    card.querySelector<HTMLButtonElement>("[data-x]")!.onclick = () => { card.hidden = true; root.querySelector<HTMLElement>("[data-acts]")!.hidden = false; };
  }

  board.interact({
    canPick: s => {
      if (over) return t("playAgain");
      if (view !== null) return t("viewingPast");
      const p = g.get(s as CjSquare), mine = p && p.color === me;
      if (busy) return mine && premovesOn() ? true : fill(t("botThinking"), bot);
      return mine ? true : t("whyNotYours");
    },
    targets: s => (busy ? premoveTargets(g.fen(), s) : g.moves({ square: s as CjSquare, verbose: true }).map(m => m.to)),
    confirmable: () => !busy && !over && view === null,
    // a tap off your pieces: back to the live game if looking at an old move, and it cancels a premove
    onTap: () => { if (over) return; if (view !== null) look(Infinity); else if (pre) { pre = null; show(); } },
    onMove: async (from, to) => {
      if (over) return;
      if (view !== null) return look(Infinity);
      if (busy) { if (premovesOn()) { pre = [from, to]; board.mark({ premove: pre }); } return; }
      await play(from, to);
    },
  });
  // typed moves (Practice tools, off by default): Nf3, exd5, O-O, e8=Q; only on your own turn in the live game
  const typed = root.querySelector<HTMLFormElement>("[data-ntform]");
  if (typed) typed.onsubmit = async e => {
    e.preventDefault();
    const box = typed.querySelector<HTMLInputElement>("[data-ntinput]")!;
    if (over || busy || view !== null || g.turn() !== me) return;
    const r = readMove(g.fen(), box.value);
    if (!r.ok) return say(refusalText(r.reason));
    box.value = "";
    await play(r.move.from as Square, r.move.to as Square, r.move.promotion);
  };
  root.querySelector<HTMLButtonElement>("[data-prev]")!.onclick = () => look((view ?? g.history().length) - 1);
  root.querySelector<HTMLButtonElement>("[data-next]")!.onclick = () => look((view ?? g.history().length) + 1);
  root.querySelector<HTMLButtonElement>("[data-undo]")?.addEventListener("click", () => {
    if (busy || over || g.history().length < (me === "w" ? 2 : 3)) return;
    view = null; pre = null; helped = true;
    g.undo(); g.undo(); times.length = g.history().length; turnAt = Date.now(); star = null; star2 = null; gradeHTML = ""; badge = null; strip(null); show(); turnText(); void explain(); void learnLook();   // the bot's reply and your move
  });
  root.querySelector<HTMLButtonElement>("[data-hint]")?.addEventListener("click", async () => {
    if (busy || over) return;
    view = null; busy = true; helped = true; say(t("engineThinking"));
    // the hint must never lock the game: a failed or stopped engine just gives no arrow (DECISIONS #128)
    let a: Awaited<ReturnType<Uci["analyse"]>> | null = null;
    try { a = await getEngine().analyse(g.fen(), { depth: 10 }); } catch { /* no hint this time */ } finally { busy = false; }
    if (!alive || over) return;
    show(false, a && a.best.length >= 4 ? [[a.best.slice(0, 2) as Square, a.best.slice(2, 4) as Square]] : undefined); turnText();
  });
  root.querySelector<HTMLButtonElement>("[data-resign]")!.onclick = () => { if (!over) void ask(t("resignConfirm"), { yes: t("resign"), no: t("keepPlaying"), danger: true }).then(ok => { if (ok && !over && alive) checkEnd(true); }); };
  root.querySelector<HTMLButtonElement>("[data-back]")!.onclick = () => {
    if (over || !g.history().length) go(back); else void ask(t("leaveGame"), { yes: t("leave"), no: t("keepPlaying"), danger: true }).then(ok => { if (ok) go(back); });
  };
  if (clock) timer = window.setInterval(() => {
    if (over || !clock || !alive) return;
    const f = flagged(clock, Date.now());
    if (f) { checkEnd(false, f); bars(); } else bars();
  }, 100);

  // #147: leaving stops any search still running, so the next game does not queue behind it
  function teardown() { alive = false; over = true; clearInterval(timer); pauseDone?.(); stopEngine(); board.destroy(); }
  show();
  if (!startFen) coach(t("gcStart"));
  else coach(null);
  if (coachMode) {
    root.querySelector(".screen")!.classList.add("coachmode");
    const showBtn = root.querySelector<HTMLButtonElement>("[data-cshow]")!, quietBtn = root.querySelector<HTMLButtonElement>("[data-cquiet]")!;
    showBtn.onclick = () => { showIdea = !showIdea; showBtn.textContent = t(showIdea ? "coachHide" : "coachShow"); show(); };
    quietBtn.onclick = () => {
      quiet = !quiet; quietBtn.textContent = t(quiet ? "coachTalk" : "coachQuiet");
      if (quiet) { coach(null); show(); } else { said = -1; void explain(); }
    };
  }
  if (learn) {
    const hideBtn = root.querySelector<HTMLButtonElement>("[data-lphide]")!;
    hideBtn.onclick = () => { starsOn = !starsOn; hideBtn.textContent = t(starsOn ? "lpHide" : "lpShow"); if (!starsOn) coach(gradeHTML || null, "happy", "", true); show(); };
    meter(50);
  }
  if (g.turn() !== me) void reply(); else { turnText(); void explain(); void learnLook(); }
  return teardown;
}
