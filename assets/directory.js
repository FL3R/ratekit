import { escapeHtml } from "./badges.js";

const T = {
  it: {
    titleBase: "Catalogo RateKit — Giochi Indie",
    h1: "Catalogo RateKit",
    sub: "Elenco pubblico dei giochi auto-dichiarati dalla community.",
    add: "+ Classifica un gioco",
    search: "Cerca titolo, studio o ID...",
    allTiers: "Tutte le fasce",
    allGenres: "Tutti i generi",
    empty: "Nessun gioco trovato nel catalogo.",
    studio: "Studio",
    store: "Store / Pagina",
    repo: "Repository",
    share: "Link diretto",
    clearGame: "Mostra tutti",
    footer: "RateKit — Catalogo aperto di rating per giochi indie.",
    unavail: "Catalogo non ancora disponibile."
  },
  en: {
    titleBase: "RateKit Directory — Indie Games",
    h1: "RateKit Directory",
    sub: "Public list of self-declared indie games from the community.",
    add: "+ Rate a game",
    search: "Search title, studio, or ID...",
    allTiers: "All ratings",
    allGenres: "All genres",
    empty: "No games found in the directory.",
    studio: "Developer",
    store: "Store / Page",
    repo: "Repository",
    share: "Direct link",
    clearGame: "Show all",
    footer: "RateKit — Open indie game rating catalog.",
    unavail: "Directory not available yet."
  }
};

let lang = localStorage.getItem("ratekit_lang") || ((navigator.language || "it").startsWith("it") ? "it" : "en");
let games = [];

function getParams() {
  const sp = new URLSearchParams(window.location.search);
  return {
    q: sp.get("q") || "",
    tier: sp.get("tier") || "",
    genre: sp.get("genre") || "",
    game: sp.get("game") || ""
  };
}

function syncUrl({ q, tier, genre, game }) {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  if (tier) sp.set("tier", tier);
  if (genre) sp.set("genre", genre);
  if (game) sp.set("game", game);
  const qs = sp.toString();
  history.replaceState(null, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
}

function applyLang() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.getElementById("langToggle").textContent = lang === "it" ? "EN" : "IT";
  document.getElementById("h1").textContent = t.h1;
  document.getElementById("sub").textContent = t.sub;
  document.getElementById("addBtn").textContent = t.add;
  document.getElementById("q").placeholder = t.search;
  document.getElementById("optAllTiers").textContent = t.allTiers;
  document.getElementById("footerText").textContent = t.footer;

  const gSel = document.getElementById("genreFilter");
  const curG = gSel.value;
  const genres = [...new Set(games.map((g) => g.genre).filter(Boolean))].sort();
  gSel.innerHTML = `<option value="">${t.allGenres}</option>` +
    genres.map((gn) => `<option value="${escapeHtml(gn)}" ${curG === gn ? "selected" : ""}>${escapeHtml(gn)}</option>`).join("");

  render();
}

function renderCard(g, t, isFeatured = false) {
  const desc = (g.rating?.descriptors || []).map((d) => `<span class="chip">${escapeHtml(d)}</span>`).join("");
  const platforms = (g.platforms || []).map((p) => `<span class="descriptor-chip">${escapeHtml(p)}</span>`).join("");
  const gameUrl = `${window.location.origin}${window.location.pathname}?game=${encodeURIComponent(g.ratingId || "")}`;
  const links = [
    g.storeUrl ? `<a href="${escapeHtml(g.storeUrl)}" target="_blank" rel="noopener noreferrer">${t.store}</a>` : "",
    g.sourceUrl ? `<a href="${escapeHtml(g.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t.repo}</a>` : "",
    g.ratingId ? `<a href="${escapeHtml(gameUrl)}" class="share-game">${t.share}</a>` : "",
    isFeatured ? `<a href="${escapeHtml(window.location.pathname)}" class="clear-game">${t.clearGame}</a>` : ""
  ].filter(Boolean).join("");

  return `
    <article class="card">
      <div class="top">
        <div>
          <strong>${escapeHtml(g.title)}</strong>
          <div class="meta">${escapeHtml(g.genre)} · v${escapeHtml(g.version || "1.0")} · ${escapeHtml(g.ratingId || "")}</div>
        </div>
        <span class="tier" data-code="${escapeHtml(g.rating?.code || "ALL")}">${escOrAll(g.rating?.code)}</span>
      </div>
      ${g.developer ? `<div class="meta">${t.studio}: ${escapeHtml(g.developer)}</div>` : ""}
      ${g.notes ? `<p style="margin:0;font-size:.9rem;">${escapeHtml(g.notes)}</p>` : ""}
      ${platforms ? `<div class="chips">${platforms}</div>` : ""}
      ${desc ? `<div class="chips">${desc}</div>` : ""}
      ${links ? `<div class="links">${links}</div>` : ""}
    </article>`;
}

function escOrAll(code) {
  return escapeHtml(code || "ALL");
}

function render() {
  const t = T[lang];
  const params = getParams();
  const term = document.getElementById("q").value.trim().toLowerCase();
  const tier = document.getElementById("tierFilter").value;
  const genre = document.getElementById("genreFilter").value;

  syncUrl({ q: term, tier, genre, game: params.game });

  const selectedGame = params.game
    ? games.find((g) => (g.ratingId || "").toLowerCase() === params.game.toLowerCase())
    : null;

  document.title = selectedGame
    ? `${selectedGame.title} (${selectedGame.rating?.code || "ALL"}) — RateKit`
    : t.titleBase;

  if (selectedGame) {
    document.getElementById("grid").innerHTML = renderCard(selectedGame, t, true);
    return;
  }

  const list = games.filter((g) =>
    (!tier || g.rating?.code === tier) &&
    (!genre || g.genre === genre) &&
    (!term || `${g.title} ${g.developer || ""} ${g.ratingId || ""}`.toLowerCase().includes(term))
  );

  if (!list.length) {
    document.getElementById("grid").innerHTML = `<p class="meta">${t.empty}</p>`;
    return;
  }

  document.getElementById("grid").innerHTML = list.map((g) => renderCard(g, t, false)).join("");
}

document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "it" ? "en" : "it";
  localStorage.setItem("ratekit_lang", lang);
  applyLang();
});

["q", "tierFilter", "genreFilter"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("game")) {
      sp.delete("game");
      history.replaceState(null, "", sp.toString() ? `${window.location.pathname}?${sp}` : window.location.pathname);
    }
    render();
  });
});

fetch("./data/games.json", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : []))
  .then((data) => {
    games = Array.isArray(data) ? data : [];
    const init = getParams();
    document.getElementById("q").value = init.q;
    document.getElementById("tierFilter").value = init.tier;
    applyLang();
    if (init.genre) {
      document.getElementById("genreFilter").value = init.genre;
      render();
    }
  })
  .catch(() => {
    document.getElementById("grid").innerHTML = `<p class="meta">${T[lang].unavail}</p>`;
  });
