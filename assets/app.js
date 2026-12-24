import { RATEKIT_CONFIG, UI, RATING_TIERS, GENRES, CATEGORIES } from "./config.js";
import { buildMiniSvg, buildFullSvg, svgToPngBytes, createZipBlob, escapeHtml, slugify } from "./badges.js";

function setHref(id, href) {
  const el = document.getElementById(id);
  if (el && href) el.href = href;
}

function setHtml(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// Wire external links configured in config.js.
setHref("kofiTopLink", RATEKIT_CONFIG.kofiUrl);
setHref("kofiFooterLink", RATEKIT_CONFIG.kofiUrl);
setHref("paypalFooterLink", RATEKIT_CONFIG.paypalUrl);
setHref("repoFooterLink", `https://github.com/${RATEKIT_CONFIG.repo}`);

// Resolve initial locale: explicit ?lang= query param -> localStorage -> English default.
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
let badgeMode = "mini";
let badgeTheme = "light";
let lastCalculation = null;

// Inline SVG flags for cross-platform rendering without emoji inconsistencies.
const FLAGS = {
  en: `<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.6"/><path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="5.2"/><path d="M12 0V16M0 8H24" stroke="#C8102E" stroke-width="3"/></svg>`,
  it: `<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true"><rect width="8" height="16" x="0" fill="#009246"/><rect width="8" height="16" x="8" fill="#fff"/><rect width="8" height="16" x="16" fill="#CE2B37"/></svg>`
};

// Lightweight inline category icons with shield fallback.
const CATEGORY_ICONS = {
  violence:   `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/></svg>`,
  language:   `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  fear:       `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8 16c1.2-1.5 6.8-1.5 8 0"/></svg>`,
  substances: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6v4l3 10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2l3-10V3z"/></svg>`,
  online:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`
};

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function canonicalPayloadForHash(payload) {
  return JSON.stringify({
    schema: payload.schema,
    game: payload.game,
    selfDeclared: payload.selfDeclared,
    rating: payload.rating,
    categories: payload.categories
  });
}

function renderForm(savedChoices = {}) {
  const formEl = document.getElementById("ratingForm");
  if (!formEl) return;

  const t = UI[lang];
  formEl.innerHTML = CATEGORIES.map((cat) => {
    const capTier = RATING_TIERS[cat.maxLevel];
    const catPanelId = `help-cat-${cat.id}`;
    const catIcon = CATEGORY_ICONS[cat.id] || CATEGORY_ICONS.violence;

    const optionsHtml = cat.options.map((opt) => {
      const val = savedChoices[cat.id] !== undefined ? Number(savedChoices[cat.id]) : 0;
      const checked = opt.level === val ? "checked" : "";
      const tier = RATING_TIERS[opt.level];
      return `<div class="option-wrapper"><label class="option-label">
        <span class="option-text-group"><input type="radio" name="${cat.id}" value="${opt.level}" ${checked} /><span class="option-desc">${escapeHtml(opt[lang])}</span></span>
        <span class="option-tag">Lv. ${opt.level} (${tier.code})</span>
      </label></div>`;
    }).join("");

    return `<section class="card">
      <div class="card-header">
        <span class="title-with-help">
          <span class="cat-icon" aria-hidden="true">${catIcon}</span>
          <h2 class="card-title">${escapeHtml(cat[lang].name)}</h2>
          <button type="button" class="help-btn" data-help="${catPanelId}" aria-expanded="false">?</button>
        </span>
        <span class="cap-note">${t.maxCap} ${capTier.code}</span>
      </div>
      <div class="help-panel" id="${catPanelId}" style="margin-bottom:12px;"><p>${escapeHtml(cat[lang].help)}</p></div>
      <div class="options">${optionsHtml}</div>
    </section>`;
  }).join("");
}

function applyI18n() {
  const t = UI[lang];
  const nextLang = lang === "en" ? "it" : "en";
  document.documentElement.lang = lang;

  document.title = lang === "it"
    ? "RateKit — Generatore Rating & Badge per Giochi Indie"
    : "RateKit — Indie Game Rating & Badge Generator";

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = lang === "it"
      ? "Questionario aperto e generatore di badge SVG/PNG in inglese (.ZIP) per giochi indie, con catalogo pubblico su GitHub."
      : "Open-source self-declared rating questionnaire and SVG/PNG badge kit generator for indie games, with a public GitHub-backed catalog.";
  }

  const langBtn = document.getElementById("langToggle");
  setHtml("langFlag", FLAGS[nextLang]);
  setText("langLabel", nextLang.toUpperCase());
  if (langBtn) langBtn.setAttribute("aria-pressed", String(lang === "it"));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (t[el.dataset.i18n]) el.textContent = t[el.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    if (t[el.dataset.i18nPh]) el.placeholder = t[el.dataset.i18nPh];
  });

  const genreSel = document.getElementById("gameGenre");
  if (genreSel) {
    const cur = genreSel.value;
    genreSel.innerHTML = `<option value="" ${!cur ? "selected" : ""} disabled>${t.selectGenre}</option>` +
      GENRES.map((g) => `<option value="${g.value}" ${cur === g.value ? "selected" : ""}>${g[lang]}</option>`).join("");
  }

  const saved = {};
  CATEGORIES.forEach((c) => {
    const el = document.querySelector(`input[name="${c.id}"]:checked`);
    if (el) saved[c.id] = el.value;
  });
  renderForm(saved);

  if (lastCalculation) updateResultText();
}

function getCurrentSvg() {
  const { title, genre, finalTier, activeDescriptors } = lastCalculation;
  return badgeMode === "mini"
    ? buildMiniSvg(finalTier, title, badgeTheme)
    : buildFullSvg(finalTier, activeDescriptors, title, genre, badgeTheme);
}

function updateResultText() {
  const t = UI[lang];
  const { ratingId, genre, finalTier, peakLevel, title, activeDescriptors } = lastCalculation;
  const descriptorsEl = document.getElementById("descriptorsList");

  setText("ratingIdBadge", `ID: ${ratingId}`);
  setText("ratingGenreBadge", `${lang === "it" ? "Genere" : "Genre"}: ${genre}`);
  setText("ratingHeading", `Rating: ${finalTier.code} — ${lang === "it" ? finalTier.labelIt : finalTier.labelEn}`);
  setText("ratingSummary", t.summaryTpl(peakLevel, title, genre));

  // Hide descriptor chips when no content descriptors apply.
  if (descriptorsEl) {
    if (activeDescriptors.length) {
      descriptorsEl.innerHTML = activeDescriptors
        .map((d) => `<span class="descriptor-chip">${escapeHtml(d.name)}</span>`)
        .join("");
      descriptorsEl.hidden = false;
    } else {
      descriptorsEl.innerHTML = "";
      descriptorsEl.hidden = true;
    }
  }
}

function updateBadgePreview() {
  if (!lastCalculation) return;
  const { genre, ratingId, finalTier } = lastCalculation;
  const svg = getCurrentSvg();

  setHtml("badgeContainer", svg);
  document.getElementById("previewStage")?.classList.toggle("dark-stage", badgeTheme === "dark");

  const svgOut = document.getElementById("svgCodeOutput");
  if (svgOut) svgOut.value = svg;

  const htmlOut = document.getElementById("htmlCodeOutput");
  if (htmlOut) {
    htmlOut.value =
      `<!-- RateKit (${ratingId} | ${genre} | ${badgeMode.toUpperCase()} / ${badgeTheme.toUpperCase()}) -->\n` +
      `<div data-ratekit="${finalTier.code}" data-rating-id="${ratingId}" data-genre="${escapeHtml(genre)}" data-variant="${badgeMode}-${badgeTheme}">\n  <strong>Rating: ${finalTier.code}</strong> — RATEKIT\n</div>`;
  }
}

async function calculateRating() {
  const t = UI[lang];
  const title = document.getElementById("gameTitle")?.value.trim() || "";
  const genre = document.getElementById("gameGenre")?.value || "";
  const developer = document.getElementById("gameDev")?.value.trim() || null;
  const version = document.getElementById("gameVersion")?.value.trim() || "1.0";

  if (!title) { alert(t.errTitle); return; }
  if (!genre) { alert(t.errGenre); return; }
  if (!document.getElementById("selfDeclareCheck")?.checked) { alert(t.errDeclare); return; }

  const categoryLevels = {};
  const activeDescriptors = [];
  let peakLevel = 0;

  for (const cat of CATEGORIES) {
    const rawLevel = Number(document.querySelector(`input[name="${cat.id}"]:checked`)?.value ?? 0);
    const effective = Math.min(rawLevel, cat.maxLevel);
    categoryLevels[cat.id] = { raw: rawLevel, effective };
    if (effective > peakLevel) peakLevel = effective;
    if (rawLevel >= cat.minDescriptorLevel) {
      activeDescriptors.push({ id: cat.id, name: cat.descEn, shortLabel: cat.shortEn, level: rawLevel });
    }
  }

  const finalTier = RATING_TIERS[peakLevel];

  // Deterministic ID derived from a SHA-256 fingerprint to avoid random collisions.
  const year = new Date().getFullYear();
  const fingerprintBase = `${title.toLowerCase()}|${(developer || "").toLowerCase()}|${genre}|${version}`;
  const fpHex = await sha256Hex(fingerprintBase);
  const ratingId = `RK-${year}-${fpHex.slice(0, 8).toUpperCase()}`;

  const platforms = Array.from(document.querySelectorAll("#platformsGroup input:checked")).map((cb) => cb.value);

  const payload = {
    schema: "ratekit-v1",
    ratingId,
    generatedAt: new Date().toISOString(),
    game: {
      title,
      genre,
      developer,
      publisher: document.getElementById("gamePublisher")?.value.trim() || null,
      version,
      storeUrl: document.getElementById("gameStoreUrl")?.value.trim() || null,
      sourceUrl: document.getElementById("gameSourceUrl")?.value.trim() || null,
      platforms,
      notes: document.getElementById("gameNotes")?.value.trim() || null
    },
    contact: document.getElementById("gameContact")?.value.trim() || null,
    selfDeclared: true,
    rating: {
      code: finalTier.code,
      level: finalTier.level,
      label: finalTier.labelEn,
      descriptors: activeDescriptors.map((d) => d.name)
    },
    categories: categoryLevels,
    verification: {
      method: "sha256-canonical-v1",
      payloadSha256: ""
    },
    _hp: document.getElementById("websiteConfirm")?.value.trim() || ""
  };

  payload.verification.payloadSha256 = await sha256Hex(canonicalPayloadForHash(payload));

  lastCalculation = { title, genre, version, ratingId, finalTier, activeDescriptors, peakLevel, payload };
  const jsonOut = document.getElementById("jsonOutput");
  if (jsonOut) jsonOut.value = JSON.stringify(payload, null, 2);
  document.getElementById("submitStatus")?.classList.remove("visible");

  updateResultText();
  updateBadgePreview();

  const box = document.getElementById("resultBox");
  if (box) {
    box.classList.add("visible");
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.getElementById("ratingForm")?.addEventListener("click", (e) => {
  const btn = e.target.closest(".help-btn");
  if (!btn) return;
  const panel = document.getElementById(btn.dataset.help);
  if (!panel) return;
  const isOpen = panel.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(isOpen));
});

document.getElementById("langToggle")?.addEventListener("click", () => {
  lang = lang === "en" ? "it" : "en";
  localStorage.setItem("ratekit_lang", lang);
  applyI18n();
});

const modeMiniBtn = document.getElementById("modeMiniBtn");
const modeFullBtn = document.getElementById("modeFullBtn");
const themeLightBtn = document.getElementById("themeLightBtn");
const themeDarkBtn = document.getElementById("themeDarkBtn");

function syncToggleButtons() {
  modeMiniBtn?.classList.toggle("active", badgeMode === "mini");
  modeFullBtn?.classList.toggle("active", badgeMode === "full");
  themeLightBtn?.classList.toggle("active", badgeTheme === "light");
  themeDarkBtn?.classList.toggle("active", badgeTheme === "dark");
}

modeMiniBtn?.addEventListener("click", () => {
  badgeMode = "mini";
  syncToggleButtons();
  updateBadgePreview();
});

modeFullBtn?.addEventListener("click", () => {
  badgeMode = "full";
  syncToggleButtons();
  updateBadgePreview();
});

themeLightBtn?.addEventListener("click", () => {
  badgeTheme = "light";
  syncToggleButtons();
  updateBadgePreview();
});

themeDarkBtn?.addEventListener("click", () => {
  badgeTheme = "dark";
  syncToggleButtons();
  updateBadgePreview();
});

document.getElementById("calcBtn")?.addEventListener("click", calculateRating);

document.getElementById("resetBtn")?.addEventListener("click", () => {
  ["gameTitle", "gameDev", "gameStoreUrl", "gamePublisher", "gameSourceUrl", "gameContact", "gameNotes", "websiteConfirm"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const genreSel = document.getElementById("gameGenre");
  if (genreSel) genreSel.selectedIndex = 0;
  const verEl = document.getElementById("gameVersion");
  if (verEl) verEl.value = "1.0";
  document.querySelectorAll("#platformsGroup input").forEach((cb) => { cb.checked = false; });
  lastCalculation = null;
  renderForm();
  document.getElementById("resultBox")?.classList.remove("visible");
});

document.getElementById("downloadKitBtn")?.addEventListener("click", async () => {
  if (!lastCalculation) return;
  const { title, genre, finalTier, activeDescriptors, payload } = lastCalculation;

  const svgs = [
    ["svg/ratekit-mini-light.svg", buildMiniSvg(finalTier, title, "light")],
    ["svg/ratekit-mini-dark.svg",  buildMiniSvg(finalTier, title, "dark")],
    ["svg/ratekit-full-light.svg", buildFullSvg(finalTier, activeDescriptors, title, genre, "light")],
    ["svg/ratekit-full-dark.svg",  buildFullSvg(finalTier, activeDescriptors, title, genre, "dark")]
  ];

  const pngs = await Promise.all(svgs.map(([, svg]) => svgToPngBytes(svg, 2)));
  const readme = [
    "RATEKIT ASSET KIT",
    `ID: ${payload.ratingId}`,
    `Title: ${payload.game.title}`,
    `Version: ${payload.game.version}`,
    `Rating: ${payload.rating.code}`,
    `SHA-256: ${payload.verification.payloadSha256}`
  ].join("\r\n") + "\r\n";

  const zipBlob = createZipBlob([
    { name: "README.txt", data: readme },
    { name: "ratekit-payload.json", data: JSON.stringify(payload, null, 2) },
    ...svgs.map(([name, data]) => ({ name, data })),
    ...svgs.map(([name], i) => ({ name: name.replace("svg/", "png/").replace(".svg", ".png"), data: pngs[i] }))
  ]);

  triggerDownload(zipBlob, `ratekit-${slugify(title)}.zip`);
});

document.getElementById("downloadSingleSvgBtn")?.addEventListener("click", () => {
  if (!lastCalculation) return;
  const blob = new Blob([getCurrentSvg()], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, `ratekit-${badgeMode}-${badgeTheme}-${slugify(lastCalculation.title)}.svg`);
});

document.getElementById("downloadSinglePngBtn")?.addEventListener("click", async () => {
  if (!lastCalculation) return;
  const pngBytes = await svgToPngBytes(getCurrentSvg(), 2);
  triggerDownload(new Blob([pngBytes], { type: "image/png" }), `ratekit-${badgeMode}-${badgeTheme}-${slugify(lastCalculation.title)}.png`);
});

document.querySelectorAll(".mini-copy").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const el = document.getElementById(btn.dataset.target);
    const val = el?.value ?? "";
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      showToast(UI[lang].copied);
    } catch {
      if (typeof el.select === "function") el.select();
      document.execCommand("copy");
      showToast(UI[lang].copied);
    }
  });
});

document.getElementById("submitDbBtn")?.addEventListener("click", () => {
  if (!lastCalculation || lastCalculation.payload._hp) return;
  const t = UI[lang];
  const { ratingId, title, genre, finalTier, payload } = lastCalculation;
  const body = `### RateKit Submission\n- **ID:** ${ratingId}\n- **Rating:** ${finalTier.code}\n- **Genre:** ${genre}\n- **SHA-256:** \`${payload.verification.payloadSha256}\`\n\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\``;
  const url = `https://github.com/${RATEKIT_CONFIG.repo}/issues/new?title=${encodeURIComponent(`[Rating ${finalTier.code}] ${title} (${ratingId})`)}&body=${encodeURIComponent(body)}`;

  const statusEl = document.getElementById("submitStatus");
  if (url.length > 7800) {
    if (statusEl) {
      statusEl.textContent = t.issueTooLong;
      statusEl.classList.add("visible");
    }
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
  if (statusEl) {
    statusEl.textContent = t.issueOpened(ratingId);
    statusEl.classList.add("visible");
  }
});

syncToggleButtons();
applyI18n();
