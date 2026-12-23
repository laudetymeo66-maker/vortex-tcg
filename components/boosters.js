const originals = cards;
const bySport = sports.map((_, s) => cards.filter((c) => c.sport === s));
const rates = [40, 25, 16, 10, 5, 3, 1];
let surprise = true,
  shown = [];
function ascendingRarity(list) {
  return [...list].sort((a, b) => a.ed - b.ed);
}
function odds(pool) {
  const available = new Set(pool.map(c => c.ed));
  const weights = rates.map((r,i) => available.has(i) ? r : 0);
  const total = weights.reduce((sum,r) => sum + r, 0);
  return weights.map(r => 100 * r / total);
}
function discover(s) {
  const pool = bySport[s].slice(),
    list = [];
  for (let j = 0; j < 5; j++) {
    let n = Math.random() * 100;
    const ed = odds(pool).findIndex((rate) => (n -= rate) < 0);
    const options = pool.filter((c) => c.ed === ed);
    const c = options[Math.floor(Math.random() * options.length)];
    list.push(c);
    pool.splice(pool.indexOf(c), 1);
  }
  return ascendingRarity(list);
}
const tones = [
  "#ffaf23",
  "#ff5f20",
  "#1dbd84",
  "#fa273c",
  "#c3dd22",
  "#9451ff",
];
function pack(s = sport) {
  const hero =
    originals[s * 50 + (surprise ? [2, 0, 0, 2, 1, 0][s] : series * 5)];
  return `<div class="pack foil" style="--ink:${tones[s]}"><span>VORTEX <i>TCG</i></span><section><img src="${hero.info.local}" alt=""><em>${icon(s)}</em><strong>VX / ${pad(s + 1)}</strong></section><h2>${sports[s]}</h2><footer>5 CARTES &nbsp; • &nbsp; ${surprise ? "SURPRISE" : "SÉRIE " + pad(series + 1)} &nbsp; ◂</footer></div>`;
}
function home() {
  const list = selection(),
    all = bySport[sport];
  const cover = (s, k) =>
    `<div class="sleeve ${k}" role="button" tabindex="0" aria-label="${k === "center" ? "Ouvrir" : sports[s]}" data-do="${k === "center" ? "play" : "sport"}" data-id="${s}">${pack(s)}</div>`;
  return `<div class="arena" style="--light:${tones[sport]}"><canvas></canvas>
 ${btn("menu", 0, "❯　 Boosters", "rail left")}${btn("rates", 0, "Détails du booster　 ❯", "rail right")}
 <div class="stage">${cover((sport + 5) % 6, "before")}${cover((sport + 1) % 6, "after")}${cover(sport, "center")}</div>
 <div class="console"><div class="dots">${sports.map((s, i) => `<button data-do="sport" data-id="${i}" aria-label="${s}" class="${i === sport ? "lit" : ""}"></button>`).join("")}</div>
 <div class="chooser">${btn("sport", (sport + 5) % 6, "‹")}${icon(sport)}<b>${sports[sport]}</b>${btn("menu", 0, "Changer ﹀", "change")}${btn("sport", (sport + 1) % 6, "›")}</div>
 <div class="meter">${progress(all.map((c) => c.i))} cartes</div>
 <div class="modes">${btn("mode", 1, "Surprise", surprise ? "on" : "")}${btn("mode", 0, "Séries fixes", !surprise ? "on" : "")}</div>
 ${surprise ? "" : `<div class="row">${btn("series", -1, "←")} Série ${pad(series + 1)} / 10 ${btn("series", 1, "→")}</div>`}
 <div class="row launch">${btn("rates", 0, surprise ? "%" : "Infos")}${btn("play", 0, "Ouvrir <small>5 cartes · gratuit</small>", "open")}</div></div></div>
 ${surprise ? "" : `<h2>Dans cette série</h2>${grid(list)}`}`;
}
function boosterAction(a, i) {
  if (a === "menu")
    show(
      '<h2>Choisir un sport</h2><div class="sports choices">' +
        sports.map((s, j) => btn("sport", j, icon(j) + s)).join("") +
        "</div>",
    );
  if (a === "mode") {
    surprise = !!i;
    render();
  }
  if (a === "rates")
    show(
      "<h2>" +
        sports[sport] +
        "</h2><p>50 sportifs · une carte par sportif</p><p>Les cinq cartes rejoignent automatiquement ton classeur. Le classement tient compte du palmarès, de la longévité et de l’influence dans le sport. GOAT est réservé à cinq figures par discipline.</p>" +
        (surprise
          ? "<p>Probabilité au premier tirage, ajustée si une rareté est épuisée. Les cinq cartes sont distinctes. Toutes sont également accessibles gratuitement dans le catalogue.</p>" +
            odds(bySport[sport])
              .map(
                (r, j) =>
                  `<div class="odds" style="color:${colors[j]}"><b>${editions[j]}</b><progress max="100" value="${r}"></progress>${r.toFixed(1)} %</div>`,
              )
              .join("")
          : "<p>Les cinq cartes de cette série sont connues à l’avance.</p>" +
            selection()
              .map((c) => "<p>" + c.name + " · " + editions[c.ed] + "</p>")
              .join("")),
    );
}

