// Learn & play's own tab (DECISIONS #139, trial picked 2026-12-01): pick an opening from the course, pick a level,
// see the help that is on, then start. The game itself is the bot game with its `learn` part (src/bots/play.ts).
import { COURSE, GROUPS } from "../content/course";
import { num, t, tx } from "../i18n";
import { icon } from "../icons";
import { tabbar } from "../tabbar";
import { bannerHTML } from "../ui/banner";
import { LEARN_CLOCKS, type LearnClock, LEVEL_IDS, LEVELS, type Level } from "./learn";

type Go = (h: string) => void;
let pickedOpening = "italian", pickedLevel: Level = "easy", pickedClock: LearnClock = "none";
const LEVEL_KEY = { easy: "lvEasy", medium: "lvMedium", hard: "lvHard", veryhard: "lvVeryHard", expert: "lvExpert", master: "lvMaster" } as const;
/** The first few moves of the line, so the choice shows what it is (e4 e5 Nf3 Nc6 Bc4). */
const firstMoves = (moves: string[]) => moves.slice(0, 5).join(" ");

export function learnPlaySetup(root: HTMLElement, go: Go) {
  const render = () => {
    const o = COURSE.find(x => x.id === pickedOpening) ?? COURSE[0];
    root.innerHTML = `<div class="screen tabbed lpsetup hasbanner">
      <div class="lessonbar"><button class="iconbtn" data-home aria-label="${t("back")}">${icon("chevronLeft")}</button>
        <h1 class="grow">${icon("star")} ${t("lpTitle")}</h1></div>
      ${bannerHTML("learnplay", t("lpTitle"))}
      <p class="note">${t("lpIntro")}</p>
      <h2 class="sec">${t("lpPickOpening")}</h2>
      ${GROUPS.map(gr => {
        const list = COURSE.filter(x => x.group === gr.group);
        return list.length ? `<h3 class="lpgroup">${tx(gr.title)}</h3><div class="lpops" role="group">${list.map(x =>
          `<button class="lpop" data-op="${x.id}" aria-pressed="${x.id === o.id}"><b>${tx(x.name)}</b><small dir="ltr">${firstMoves(x.main.moves)}</small></button>`).join("")}</div>` : "";
      }).join("")}
      <h2 class="sec">${t("lpPickLevel")}</h2>
      <div class="seg lplevels" role="group">${LEVEL_IDS.map(l => `<button data-lv="${l}" aria-pressed="${l === pickedLevel}">${t(LEVEL_KEY[l])}<small>~${num(LEVELS[l].rating)}</small></button>`).join("")}</div>
      <h2 class="sec">${t("lpClockTitle")}</h2>
      <div class="seg tcs" role="group">${LEARN_CLOCKS.map(c => `<button data-lc="${c}" aria-pressed="${c === pickedClock}">${c === "none" ? t("clockNone") : c.includes("+") ? c.replace("+", " + ") : `${num(+c)} ${t("minutes")}`}</button>`).join("")}</div>
      <h2 class="sec">${t("lpHelpTitle")}</h2>
      <p class="helpline">${icon("ok")} ${t("lpHelpList")}</p>
      <div class="lpgo"><p class="note"><b>${tx(o.name)}</b> · ${t(o.side === "w" ? "lpAsWhite" : "lpAsBlack")} · ${t(LEVEL_KEY[pickedLevel])}${pickedClock === "none" ? "" : ` · ${pickedClock.includes("+") ? pickedClock.replace("+", " + ") : `${num(+pickedClock)} ${t("minutes")}`}`}</p>
        <button class="btn gold wide" data-lpstart>${icon("play")} ${t("lpStart")}</button></div>
    </div>${tabbar("learnplay")}`;
    root.querySelector<HTMLButtonElement>("[data-home]")!.onclick = () => go("#/");
    root.querySelectorAll<HTMLButtonElement>("[data-op]").forEach(b => b.onclick = () => { pickedOpening = b.dataset.op!; const y = window.scrollY; render(); window.scrollTo(0, y); });
    root.querySelectorAll<HTMLButtonElement>("[data-lv]").forEach(b => b.onclick = () => { pickedLevel = b.dataset.lv as Level; const y = window.scrollY; render(); window.scrollTo(0, y); });
    root.querySelectorAll<HTMLButtonElement>("[data-lc]").forEach(b => b.onclick = () => { pickedClock = b.dataset.lc as LearnClock; const y = window.scrollY; render(); window.scrollTo(0, y); });
    root.querySelector<HTMLButtonElement>("[data-lpstart]")!.onclick = () => go(`#/learnplay/${o.id}/${pickedLevel}${pickedClock === "none" ? "" : `_${pickedClock}`}`);
  };
  render();
}
