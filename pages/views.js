const tabs = [
  "Boosters",
  "Classeur",
  "Face à Face",
  "Catalogue",
  "Collections",
  "Profil",
];
const range = (start, n) => Array.from({ length: n }, (_, j) => start + j);
function collectionGuide() {
  const albums = bySport.map((list, i) => {
    const ids = list.map(c => c.i);
    const complete = ids.every(id => has("owned", id));
    return `<article style="--accent:${tones[i]}"><h3>${sports[i]}</h3>
      ${progress(ids)}
      ${btn("album", i, "Voir les sportifs")}
      ${complete ? "<strong>Album complet ✓</strong>" : btn("missing", i, "Voir les cartes manquantes →")}
    </article>`;
  });
  return `<section class="guide">
    <h2>Mes albums</h2>
    <div>${albums.join("")}</div>
    <h2>Premiers pas</h2>
    <div>
      <article><h3>01 · Choisis ton sport</h3><p>Utilise les flèches au-dessus pour changer de sport. Ouvre un booster pour découvrir cinq cartes.</p></article>
      <article><h3>02 · Garde tes cartes</h3><p>Les cinq cartes rejoignent automatiquement ton classeur dès l’ouverture, même si tu fermes le booster.</p>${btn("nav", 1, "Mon classeur →")}</article>
      <article><h3>03 · Complète une série</h3><p>Retrouve les sportifs qui te manquent dans les collections thématiques.</p>${btn("nav", 4, "Mes collections →")}</article>
    </div>
    <h2>Questions fréquentes</h2>
    <details><summary>Quelle différence entre Surprise et Séries fixes ?</summary><p>Surprise tire cinq cartes au hasard. En mode Séries fixes, tu peux voir les cinq cartes sous le booster avant de l’ouvrir.</p></details>
    <details><summary>Comment retrouver une carte plus tard ?</summary><p>Ouvre sa fiche et ajoute-la à tes souhaits. Dans le catalogue, sélectionne « Souhaits » pour retrouver ta liste.</p></details>
    <details><summary>Où est enregistrée ma progression ?</summary><p>Ton classeur reste dans ce navigateur sur cet appareil. Effacer les données du site peut supprimer ta progression.</p></details>
  </section>`;
}
const themes = [
  ["Talents de Ligue 2", range(30, 5)],
  ["Légendes du football", [0, 1, 3, 4, ...range(5, 10)]],
  ["NBA All-Time", range(50, 15)],
  ["Légendes du rugby", range(100, 15)],
  ["Champions du monde de F1", range(150, 20)],
  ["Légendes du tennis", range(200, 15)],
  ["Champions de MMA", range(250, 20)],
];
const selection = () =>
  cards.slice(sport * 50 + series * 5, sport * 50 + series * 5 + 5);
const grid = (list) =>
  `<section class="grid">${list.map(tile).join("") || "<p>Aucune carte ici pour le moment.</p>"}</section>`;
function progress(ids) {
  let n = ids.filter((i) => has("owned", i)).length;
  return `<span>${n} / ${ids.length}</span><progress value="${n}" max="${ids.length}"></progress>`;
}
function select(key, values, first) {
  return `<select aria-label="${first}" data-key="${key}"><option value="">${first}</option>${values.map((v) => `<option ${filters[key] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`;
}
function library() {
  return `<h1>${tabs[page]}</h1>${page === 1 ? progress(range(0, cards.length)) : ""}
 <div class="filters"><input id="query" placeholder="Rechercher un sportif" value="${esc(filters.q)}">
 ${select("status", ["Possédées", "Manquantes", "Favoris", "Souhaits"], "Toutes les cartes")}
 ${select("sport", sports, "Tous les sports")}${select(
   "country",
   [...new Set(cards.map((c) => c.country))].sort((a, b) =>
     a.localeCompare(b, "fr"),
   ),
   "Tous les pays",
 )}
 ${select("edition", editions, "Toutes les éditions")}${select("sort", ["Nom A–Z", "Nom Z–A", "Édition"], "N° de carte")}</div><div id="results"></div>`;
}
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
function results() {
  const f = filters;
  let list = cards.filter(
    (c) =>
      (!f.q || norm(c.name + " " + c.id).includes(norm(f.q))) &&
      (!f.sport || sports[c.sport] === f.sport) &&
      (!f.country || c.country === f.country) &&
      (!f.edition || editions[c.ed] === f.edition) &&
      (!f.status ||
        {
          Possédées: has("owned", c.i),
          Manquantes: !has("owned", c.i),
          Favoris: has("fav", c.i),
          Souhaits: has("wish", c.i),
        }[f.status]),
  );
  if (f.sort)
    list.sort((a, b) =>
      f.sort === "Édition"
        ? b.ed - a.ed
        : a.name.localeCompare(b.name, "fr") * (f.sort === "Nom A–Z" ? 1 : -1),
    );
  document.querySelector("#results").innerHTML =
    "<p>" + list.length + " / " + cards.length + "</p>" + grid(list);
}
function athleteAlbum(s) {
  const rows = [...bySport[s]].sort((a,b) => has("owned", a.i) - has("owned", b.i));
  return `<h2>${sports[s]}</h2>${progress(rows.map(c => c.i))}
    <div class="athletes">${rows.map(c =>
      btn("detail", c.i, `<img loading="lazy" src="${c.info.local}" alt=""><span>${esc(c.name)}</span><b>${has("owned", c.i) ? "✓" : "○"}</b>`)
    ).join("")}</div>`;
}
function collections() {
  return (
    "<h1>Collections</h1>" +
    '<div class="filters">' + sports.map((name,i) => btn("album",i,name)).join("") + '</div>' +
    themes
      .map(
        ([title, ids], i) =>
          `<details ${opened.includes(i) ? "open" : ""}><summary>${title} ${progress(ids)}</summary>${i === 0 ? "<p>Des joueurs passés par la Ligue 2 française.</p>" : ""}${grid(ids.map((id) => cards[id]))}</details>`,
      )
      .join("")
  );
}
function profile() {
  return `<h1>Profil</h1><p>Progression enregistrée sur ce navigateur • Cartes gratuites sans valeur monétaire</p><div class="row">${["Classeur", "Favoris", "Souhaits"].map((s, i) => btn("list", i, s + " · " + state[["owned", "fav", "wish"][i]].length)).join("")}</div>${sports.map((s, i) => `<h3>${s}</h3>${progress(bySport[i].map((c) => c.i))}`).join("")}<p>Les éditions sont des choix artistiques. Les crédits et les licences figurent sur chaque fiche.</p>${btn("credits", 0, "Crédits des 300 sportifs")}`;
}
function face() {
  return (
    '<h1>Face à Face</h1><div class="compare">' +
    pair
      .map(
        (id, j) =>
          `<section><select aria-label="Sportif ${j + 1}" data-pair="${j}">${cards.map((c) => `<option value="${c.i}" ${id === c.i ? "selected" : ""}>${c.name} · ${editions[c.ed]}</option>`).join("")}</select>${card(cards[id])}${career(cards[id])}</section>`,
      )
      .join("") +
    "</div>"
  );
}
function link(url, t) {
  return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(t)}</a>`;
}
function career(c) {
  const m = c.info,
    fr = m.fr;
  const wiki =
    "https://" +
    (fr ? "fr" : "en") +
    ".wikipedia.org/wiki/" +
    encodeURIComponent(fr || m.name);
  const bio = (m.bio || "")
    .replace(/\s*\([^()]*?\)/g, "")
    .replace(/\s+/g, " ")
    .split(/(?<=\.)\s+/)
    .filter((t) => t.endsWith(".") && !t.endsWith("..."))
    .slice(0, 2)
    .join(" ");
  return `<p>${esc(bio || c.note || "Consulter le parcours du sportif sur Wikipédia.")}</p><small>${link(wiki, "Wikipédia • historique et auteurs")} · ${link("https://creativecommons.org/licenses/by-sa/4.0/", "Texte adapté CC BY-SA 4.0")}
 ${m.src ? "<br>Photo recadrée · " + link("https://commons.wikimedia.org/wiki/" + encodeURIComponent(m.file), m.credit.replaceAll("&amp;", "&")) + " · " + link(m.url || "https://commons.wikimedia.org/wiki/" + encodeURIComponent(m.file), m.license) : ""}</small>`;
}
