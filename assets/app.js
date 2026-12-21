import { RATEKIT_CONFIG, UI, RATING_TIERS, GENRES, CATEGORIES } from "./config.js";
import { buildMiniSvg, buildFullSvg, svgToPngBytes, createZipBlob, escapeHtml, slugify } from "./badges.js";

// Wire external links configured in config.js (repository, support, and donations).
document.getElementById("kofiTopLink").href = RATEKIT_CONFIG.kofiUrl;
document.getElementById("kofiFooterLink").href = RATEKIT_CONFIG.kofiUrl;
document.getElementById("paypalFooterLink").href = RATEKIT_CONFIG.paypalUrl;
document.getElementById("repoFooterLink").href = `https://github.com/${RATEKIT_CONFIG.repo}`;

// Initial UI state: persisted language in localStorage (fallback to browser locale).
let lang = localStorage.getItem("ratekit_lang") || ((navigator.language || "it").startsWith("it") ? "it" : "en");
let badgeMode = "mini";
let badgeTheme = "light";
let lastCalculation = null;

// Show a brief non-blocking toast notification in the bottom-right corner.
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

// Trigger a browser file download from a generated Blob.
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Compute a hex-encoded SHA-256 digest using Web Crypto (zero external dependencies).
async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Serialize core payload fields deterministically to verify payload integrity.
function canonicalPayloadForHash(payload) {
  return JSON.stringify({
    schema: payload.schema,
    game: payload.game,
    selfDeclared: payload.selfDeclared,
    rating: payload.rating,
    categories: payload.categories
  });
}

// Render questionnaire category cards from CATEGORIES in config.js.
function renderForm(savedChoices = {}) {
  const t = UI[lang];
  document.getElementById("ratingForm").innerHTML = CATEGORIES.map((cat) => {
    const capTier = RATING_TIERS[cat.maxLevel];
    const catPanelId = `help-cat-${cat.id}`;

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
          <h2 class="card-title">${escapeHtml(cat[lang].name)}</h2>
          <button type="button" class="help-btn" data-help="${catPanelId}" aria-expanded="false">?</button>
        </span>
        <span class="cap-note">${t.maxCap} ${capTier.code}</span>
      </div>
      <div class="help-panel" id="${catPanelId}" style="margin-bottom:12px;"><p>${escapeHtml(cat[lang].help)}</p></div>
      <div class="options">${optionsHtml}</div>
    </section>`;
  }).join("");

  // Toggle category help panels when clicking the "?" buttons.
  document.querySelectorAll(".help-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.dataset.help);
      if (panel) btn.setAttribute("aria-expanded", String(panel.classList.toggle("open")));
    });
  });
}

// Update UI strings, placeholders, genre options, and SEO metadata for the active locale.
function applyI18n() {
  const t = UI[lang];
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

  document.getElementById("langToggle").textContent = lang === "it" ? "EN" : "IT";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (t[el.dataset.i18n]) el.textContent = t[el.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    if (t[el.dataset.i18nPh]) el.placeholder = t[el.dataset.i18nPh];
  });

  // Rebuild genre select options while keeping the current selection.
  const genreSel = document.getElementById("gameGenre");
  const cur = genreSel.value;
  genreSel.innerHTML = `<option value="" ${!cur ? "selected" : ""} disabled>${t.selectGenre}</option>` +
    GENRES.map((g) => `<option value="${g.value}" ${cur === g.value ? "selected" : ""}>${g[lang]}</option>`).join("");

  // Preserve selected answers across language toggles.
  const saved = {};
  CATEGORIES.forEach((c) => {
    const el = document.querySelector(`input[name="${c.id}"]:checked`);
    if (el) saved[c.id] = el.value;
  });
  renderForm(saved);

  if (lastCalculation) updateResultText();
}

// Return the active SVG markup (always in English, without version text on the badge).
function getCurrentSvg() {
  const { title, genre, finalTier, activeDescriptors } = lastCalculation;
  return badgeMode === "mini"
    ? buildMiniSvg(finalTier, title, badgeTheme)
    : buildFullSvg(finalTier, activeDescriptors, title, genre, badgeTheme);
}

// Update result heading, summary, and descriptor chips.
function updateResultText() {
  const t = UI[lang];
  const { ratingId, genre, finalTier, peakLevel, title, activeDescriptors } = lastCalculation;
  document.getElementById("ratingIdBadge").textContent = `ID: ${ratingId}`;
  document.getElementById("ratingGenreBadge").textContent = `${lang === "it" ? "Genere" : "Genre"}: ${genre}`;
  document.getElementById("ratingHeading").textContent = `Rating: ${finalTier.code} — ${lang === "it" ? finalTier.labelIt : finalTier.labelEn}`;
  document.getElementById("ratingSummary").textContent = t.summaryTpl(peakLevel, title, genre);
  document.getElementById("descriptorsList").innerHTML = activeDescriptors.length
    ? activeDescriptors.map((d) => `<span class="descriptor-chip">${escapeHtml(d.name)}</span>`).join("")
    : `<span class="descriptor-chip">${t.noDesc}</span>`;
}

// Refresh preview stage styling, SVG output, and embeddable HTML snippet.
function updateBadgePreview() {
  if (!lastCalculation) return;
  const { title, genre, ratingId, finalTier } = lastCalculation;
  const svg = getCurrentSvg();

  document.getElementById("badgeContainer").innerHTML = svg;
  document.getElementById("previewStage").classList.toggle("dark-stage", badgeTheme === "dark");
  document.getElementById("svgCodeOutput").value = svg;

  document.getElementById("htmlCodeOutput").value =
    `<!-- RateKit (${ratingId} | ${genre} | ${badgeMode.toUpperCase()} / ${badgeTheme.toUpperCase()}) -->\n` +
    `<div data-ratekit="${finalTier.code}" data-rating-id="${ratingId}" data-genre="${escapeHtml(genre)}" data-variant="${badgeMode}-${badgeTheme}">\n  <strong>Rating: ${finalTier.code}</strong> — RATEKIT\n</div>`;
}

// Validate inputs, apply Peak Rule, compute deterministic ID + SHA-256 digest, and render output.
async function calculateRating() {
  const t = UI[lang];
  const title = document.getElementById("gameTitle").value.trim();
  const genre = document.getElementById("gameGenre").value;
  const developer = document.getElementById("gameDev").value.trim() || null;
  const version = document.getElementById("gameVersion").value.trim() || "1.0";

  if (!title) { alert(t.errTitle); return; }
  if (!genre) { alert(t.errGenre); return; }
  if (!document.getElementById("selfDeclareCheck").checked) { alert(t.errDeclare); return; }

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
      publisher: document.getElementById("gamePublisher").value.trim() || null,
      version,
      storeUrl: document.getElementById("gameStoreUrl").value.trim() || null,
      sourceUrl: document.getElementById("gameSourceUrl").value.trim() || null,
      platforms,
      notes: document.getElementById("gameNotes").value.trim() || null
    },
    contact: document.getElementById("gameContact").value.trim() || null,
    selfDeclared: true,
    rating: {
      code: finalTier.code,
      level: finalTier.level,
      label: finalTier.labelEn,
      descriptors: activeDescriptors.map((d) => d.name)
    },
    categories: categoryLevels,
    // Canonical digest to detect post-generation edits to the JSON payload.
    verification: {
      method: "sha256-canonical-v1",
      payloadSha256: ""
    },
    _hp: document.getElementById("websiteConfirm").value.trim()
  };

  payload.verification.payloadSha256 = await sha256Hex(canonicalPayloadForHash(payload));

  lastCalculation = { title, genre, version, ratingId, finalTier, activeDescriptors, peakLevel, payload };
  document.getElementById("jsonOutput").value = JSON.stringify(payload, null, 2);
  document.getElementById("submitStatus").classList.remove("visible");

  updateResultText();
  updateBadgePreview();

  const box = document.getElementById("resultBox");
  box.classList.add("visible");
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

// --- UI Event Listeners ---

document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "it" ? "en" : "it";
  localStorage.setItem("ratekit_lang", lang);
  applyI18n();
});

const modeMiniBtn = document.getElementById("modeMiniBtn");
const modeFullBtn = document.getElementById("modeFullBtn");
const themeLightBtn = document.getElementById("themeLightBtn");
const themeDarkBtn = document.getElementById("themeDarkBtn");

modeMiniBtn.addEventListener("click", () => {
  badgeMode = "mini";
  modeMiniBtn.classList.add("active");
  modeFullBtn.classList.remove("active");
  updateBadgePreview();
});

modeFullBtn.addEventListener("click", () => {
  badgeMode = "full";
  modeFullBtn.classList.add("active");
  modeMiniBtn.classList.remove("active");
  updateBadgePreview();
});

themeLightBtn.addEventListener("click", () => {
  badgeTheme = "light";
  themeLightBtn.classList.add("active");
  themeDarkBtn.classList.remove("active");
  updateBadgePreview();
});

themeDarkBtn.addEventListener("click", () => {
  badgeTheme = "dark";
  themeDarkBtn.classList.add("active");
  themeLightBtn.classList.remove("active");
  updateBadgePreview();
});

document.getElementById("calcBtn").addEventListener("click", calculateRating);

document.getElementById("resetBtn").addEventListener("click", () => {
  ["gameTitle", "gameDev", "gameStoreUrl", "gamePublisher", "gameSourceUrl", "gameContact", "gameNotes", "websiteConfirm"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  document.getElementById("gameGenre").selectedIndex = 0;
  document.getElementById("gameVersion").value = "1.0";
  document.querySelectorAll("#platformsGroup input").forEach((cb) => { cb.checked = false; });
  lastCalculation = null;
  renderForm();
  document.getElementById("resultBox").classList.remove("visible");
});

// Build and download the full asset ZIP (4 SVGs + 4 2x PNGs + JSON + README.txt).
document.getElementById("downloadKitBtn").addEventListener("click", async () => {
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

document.getElementById("downloadSingleSvgBtn").addEventListener("click", () => {
  if (!lastCalculation) return;
  const blob = new Blob([getCurrentSvg()], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, `ratekit-${badgeMode}-${badgeTheme}-${slugify(lastCalculation.title)}.svg`);
});

document.getElementById("downloadSinglePngBtn").addEventListener("click", async () => {
  if (!lastCalculation) return;
  const pngBytes = await svgToPngBytes(getCurrentSvg(), 2);
  triggerDownload(new Blob([pngBytes], { type: "image/png" }), `ratekit-${badgeMode}-${badgeTheme}-${slugify(lastCalculation.title)}.png`);
});

document.querySelectorAll(".mini-copy").forEach((btn) => {
  btn.addEventListener("click", () => {
    const el = document.getElementById(btn.dataset.target);
    if (el?.value) navigator.clipboard.writeText(el.value).then(() => showToast(UI[lang].copied));
  });
});

// Open a pre-filled GitHub Issue containing the JSON payload for moderation.
document.getElementById("submitDbBtn").addEventListener("click", () => {
  if (!lastCalculation || lastCalculation.payload._hp) return;
  const t = UI[lang];
  const { ratingId, title, genre, finalTier, payload } = lastCalculation;
  const body = `### RateKit Submission\n- **ID:** ${ratingId}\n- **Rating:** ${finalTier.code}\n- **Genre:** ${genre}\n- **SHA-256:** \`${payload.verification.payloadSha256}\`\n\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\``;
  const url = `https://github.com/${RATEKIT_CONFIG.repo}/issues/new?title=${encodeURIComponent(`[Rating ${finalTier.code}] ${title} (${ratingId})`)}&body=${encodeURIComponent(body)}`;

  const statusEl = document.getElementById("submitStatus");
  if (url.length > 7800) {
    statusEl.textContent = t.issueTooLong;
    statusEl.classList.add("visible");
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
  statusEl.textContent = t.issueOpened(ratingId);
  statusEl.classList.add("visible");
});

// Initial boot.
applyI18n();
