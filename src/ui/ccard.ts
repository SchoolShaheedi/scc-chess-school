// The coach card (DECISIONS #154, layout B picked by the user from 02_Design/trials/text-layout-drafts-2026-12.png):
// on a lesson, exercise or game screen the board comes first and every word that used to sit above it (task line,
// feedback, hints, the Why) lives in ONE white card directly under it: the coach's round face on the left, a bold
// short title, then the detail text. The text nodes keep their old hooks (data-say, data-status, aria-live), so the
// screens write to them exactly as before; only where they sit has moved.
import { epicFace } from "../bots/bots";
import { bossBot } from "../heroes/heroes";

/** The default coach face: Sher (public/art/epic/sher-face.webp). */
export const COACH_FACE = "art/epic/sher-face.webp";
/** A lesson's coach is its level's hero (the same face the home screen shows for that level). */
export const levelFace = (level: number) => { try { return epicFace(bossBot(level).id); } catch { return COACH_FACE; } };

export const faceHTML = (src: string = COACH_FACE) => `<img class="cface" src="${src}" alt="" data-hide-on-error>`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** The markup of one card. `title` is plain text (escaped); `status` puts a small counter line under it; `body` is the
 *  detail: the bubble (which keeps its data-say / aria-live hooks) or anything else. `cls` adds classes (e.g. "gcoach"). */
export function cardHTML(o: { title?: string; status?: string; body: string; face?: string; cls?: string; title_html?: string }): string {
  return `<div class="coach ccard ${o.cls ?? ""}">${faceHTML(o.face)}<div class="cbody">${
    o.title_html ?? (o.title ? `<b class="ctitle">${esc(o.title)}</b>` : "")}${o.status ?? ""}${o.body}</div></div>`;
}
/** The pinned-bottom class for a screen's buttons. */
export const PIN = "pin";
