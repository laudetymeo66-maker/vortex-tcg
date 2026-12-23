const sports = [
  "Football",
  "Basketball",
  "Rugby à XV",
  "Formule 1",
  "Tennis",
  "MMA",
];
const editions = [
  "Découverte",
  "Talent",
  "Star",
  "Élite",
  "Champion",
  "Légende",
  "GOAT",
];
const colors = [
  "#b5bdcc",
  "#25efaa",
  "#478aff",
  "#ffbd32",
  "#c8f5ff",
  "#b783ff",
  "#ffe092",
];
const accents = [
  "#c0ff38",
  "#ff9043",
  "#46e6bb",
  "#ff5159",
  "#e4ff63",
  "#ba92ff",
];
const regions = new Intl.DisplayNames("fr", { type: "region" });
const cards = roster.map((s, i) => {
  const sport = Math.floor(i / 50);
  const ed = ceilings[s.slice(0, -3)];
  return {
    i,
    sport,
    ed,
    name: s.slice(0, -3).split(" (")[0],
    country: regions.of(s.slice(-2)),
    id: "VX-" + String(i + 1).padStart(4, "0"),
    ...{ info: media[i] },
  };
});
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const btn = (a, i, t, k = "") =>
  `<button class="${k}" ${a === "wish" && k === "heart" ? 'aria-label="Liste de souhaits" title="Liste de souhaits"' : a === "close" ? 'aria-label="Fermer"' : a === "series" ? 'aria-label="Série ' + (i === 1 ? "suivante" : "précédente") + '"' : ""} data-do="${a}" data-id="${i}">${t}</button>`;
const pad = (n) => String(n).padStart(2, "0");
function card(c, display = false) {
  const { i, name, sport, ed, info, country, id } = c;
  const src = photos[i] || info.local || info.src;
  return `<div class="card e${ed}" style="--metal:${colors[ed]}" ${display ? "" : `role="button" tabindex="0" data-do="detail" data-id="${i}"`}>
 <div class="face"><strong>${name
   .split(" ")
   .map((w) => w[0])
   .slice(0, 2)
   .join("")}</strong>
 ${src ? `<img decoding="async" loading="lazy" src="${esc(src)}" alt="" onerror="this.remove()">` : ""}
 <div class="stamp">${id}<span>V</span></div>
 <div class="legend"><b>${name}</b><small>${country} · ${sports[sport]}</small><em>✦ &nbsp;${editions[ed]}&nbsp; ✦</em></div></div></div>`;
}
function tile(c) {
  let i = c.i;
  return `<article>${card(c)}<div class="row">${btn("add", i, has("owned", i) ? "✓ Au classeur" : "+ Classeur", "grow")}${btn("wish", i, has("wish", i) ? "♥" : "♡", "heart")}</div></article>`;
}
const paths = [
  "M12 2a10 10 0 1 0 .01 0M12 7l5 4-2 5H9l-2-5zM12 7V2M7 11 3 9m6 7-3 4m9-4 3 4m-1-9 4-2",
  "M12 2a10 10 0 1 0 .01 0M5 5l14 14M5 19 19 5M2 11Q12 11 13 2M11 22Q12 13 22 13",
  "M3 20Q0 1 21 4Q23 23 3 20ZM4 13l7 7M13 4l7 7M8 16l8-8M9 11l4 4M12 8l4 4",
  "M2 6h20l-11 13h-4l8-10H2M2 12h8l-6 7H2",
  "M12 2a10 10 0 1 0 .01 0M2 9Q14 10 15 22M9 2Q10 14 22 15",
  "M6 20v-4L3 11V8h3V5q2-3 4 0 2-4 4 0 2-2 3 1 4-1 4 3l-2 7v4ZM6 16h13M6 8h5v3H7m3-6v3m4-3v4m3-3v4",
];
const icon = (s) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${paths[s]}"/></svg>`;
