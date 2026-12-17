// Section banners (DECISIONS #156): the Codex banner pictures (public/art/banners/<name>-{600,1200}.webp, srcset, lazy)
// at the top of each section page, with the section's title over its calm left third; and a small strip of the same picture
// on each "Learn by topic" row on Home. The pictures are decorative (alt ""): the real heading stays in the page's top bar.
export type BannerName = "learn" | "learnplay" | "puzzles" | "play" | "openings" | "checkmates" | "endgames";

const srcset = (k: BannerName) => `art/banners/${k}-600.webp 600w, art/banners/${k}-1200.webp 1200w`;

/** The banner under a page's top bar. `title` is the section's own title text (already translated). */
export const bannerHTML = (k: BannerName, title: string) =>
  `<div class="secbanner" data-banner="${k}"><img src="art/banners/${k}-600.webp" srcset="${srcset(k)}" sizes="(min-width: 560px) 520px, 100vw" alt="" loading="lazy" decoding="async" data-hide-on-error>`
  + `<span class="sbt" aria-hidden="true">${title}</span></div>`;

/** The small strip on a Home topic row: the right part of the picture, faded into the row. */
export const stripHTML = (k: BannerName) =>
  `<img class="tstrip" src="art/banners/${k}-600.webp" alt="" loading="lazy" decoding="async" data-hide-on-error>`;
