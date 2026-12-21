import { RATEKIT_CONFIG } from "./config.js";
import { escapeHtml } from "./badges.js";

// Wire external links configured in config.js.
document.getElementById("kofiTopLink").href = RATEKIT_CONFIG.kofiUrl;
document.getElementById("kofiFooterLink").href = RATEKIT_CONFIG.kofiUrl;
document.getElementById("paypalFooterLink").href = RATEKIT_CONFIG.paypalUrl;
document.getElementById("repoFooterLink").href = `https://github.com/${RATEKIT_CONFIG.repo}`;

function resolveInitialLang() {
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "en" || param === "it") {
    localStorage.setItem("ratekit_lang", param);
    return param;
  }
  const saved = localStorage.getItem("ratekit_lang");
  return saved === "en" || saved === "it" ? saved : "en";
}

let lang = resolveInitialLang();
let games = [];

const FLAGS = {
  en: `<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.6"/><path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="5.2"/><path d="M12 0V16M0 8H24" stroke="#C8102E" stroke-width="3"/></svg>`,
  it: `<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true"><rect width="8" height="16" x="0" fill="#009246"/><rect width="8" height="16" x="8" fill="#fff"/><rect width="8" height="16" x="16" fill="#CE2B37"/></svg>`
};

const DIR_UI = {
  en: {
    navGenerator: "Generator",
    navDirectory: "Directory",
    dirTitle: "RateKit Directory",
    dirLead: "Published indie game ratings from approved GitHub submissions.",
    searchPh: "Search title, developer, or RK-ID...",
    allTiers: "All ratings",
    footerNote: "Self-declared open rating system for indie games.",
    empty: "No games match the current filter.",
    loadError: "Unable to load data/games.json.",
    verified: "Verified"
  },
  it: {
    navGenerator: "Generatore",
    navDirectory: "Catalogo",
    dirTitle: "Catalogo RateKit",
    dirLead: "Rating pubblicati da Issue GitHub approvate.",
    searchPh: "Cerca titolo, sviluppatore o RK-ID...",
    allTiers: "Tutti i rating",
    footerNote: "Sistema aperto di autodichiarazione per giochi indie.",
    empty: "Nessun gioco corrisponde ai filtri.",
    loadError: "Impossibile caricare data/games.json.",
    verified: "Verificato"
  }
};

function isSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function applyDirI18n() {
  const t = DIR_UI[lang];
  const nextLang = lang === "en" ? "it" : "en";
  document.documentElement.lang = lang;

  const langBtn = document.getElementById("langToggle");
  document.getElementById("langFlag").innerHTML = FLAGS[nextLang];
  document.getElementById("langLabel").textContent = nextLang.toUpperCase();
  langBtn.setAttribute("aria-pressed", String(lang === "it"));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (t[el.dataset.i18n]) el.textContent = t[el.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    if (t[el.dataset.i18nPh]) el.placeholder = t[el.dataset.i18nPh];
  });
}

function renderGrid() {
  const t = DIR_UI[lang];
  const grid = document.getElementById("grid");
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const tier = document.getElementById("tierFilter").value;

  const filtered = games.filter((g) => {
    const code = g.rating?.code || "";
    if (tier && code !== tier) return false;
    if (!q) return true;
    const hay = `${g.title || ""} ${g.developer || ""} ${g.ratingId || ""} ${g.genre || ""}`.toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="muted">${escapeHtml(t.empty)}</p>`;
    return;
  }

  grid.innerHTML = filtered.map((g) => {
    const code = g.rating?.code || "E";

    // Omit descriptor markup completely when none apply.
    const descriptorsHtml = Array.isArray(g.rating?.descriptors) && g.rating.descriptors.length
      ? `<div class="descriptors">${g.rating.descriptors.map((d) => `<span class="descriptor-chip">${escapeHtml(d)}</span>`).join("")}</div>`
      : "";

    const issueNo = g.verification?.issueNumber;
    const verifiedHtml = issueNo
      ? `<span class="verified-pill">${escapeHtml(t.verified)} · #${escapeHtml(String(issueNo))}</span>`
      : "";

    const storeLink = isSafeHttpUrl(g.storeUrl)
      ? `<a href="${escapeHtml(g.storeUrl)}" target="_blank" rel="noopener noreferrer">Store</a>`
      : "";

    const footerHtml = verifiedHtml || storeLink
      ? `<div class="card-footer">${verifiedHtml}${storeLink}</div>`
      : "";

    return `<article class="game-card">
      <div class="card-header">
        <strong>${escapeHtml(g.title || "Untitled")}</strong>
        <span class="option-tag">${escapeHtml(code)}</span>
      </div>
      <div class="muted">${escapeHtml(g.ratingId || "")} · ${escapeHtml(g.genre || "")}</div>
      ${g.developer ? `<div class="muted">${escapeHtml(g.developer)}</div>` : ""}
      ${descriptorsHtml}
      ${footerHtml}
    </article>`;
  }).join("");
}

async function loadGames() {
  const grid = document.getElementById("grid");
  try {
    const res = await fetch("./data/games.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    games = Array.isArray(data) ? data : [];
    renderGrid();
  } catch {
    grid.innerHTML = `<p class="muted">${escapeHtml(DIR_UI[lang].loadError)}</p>`;
  }
}

document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "en" ? "it" : "en";
  localStorage.setItem("ratekit_lang", lang);
  applyDirI18n();
  renderGrid();
});

document.getElementById("searchInput").addEventListener("input", renderGrid);
document.getElementById("tierFilter").addEventListener("change", renderGrid);

applyDirI18n();
loadGames();
