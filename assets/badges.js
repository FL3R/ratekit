import { GENRES, TABLER_ICONS } from "./config.js";

export const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const truncate = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

export const slugify = (s) =>
  (s || "game").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "game";

function getThemePalette(theme) {
  return theme === "dark"
    ? { bg: "#161817", border: "#343836", text: "#f4f3ee", subtext: "#a6aba8", tileBg: "#222524", tileBorder: "#343836", genreBg: "#1d2a25", genreBorder: "#2d4c40", genreText: "#9be0c6" }
    : { bg: "#ffffff", border: "#181a19", text: "#181a19", subtext: "#4c514e", tileBg: "#f5f4ef", tileBorder: "#e2dfd5", genreBg: "#e4f1ec", genreBorder: "#c5ded4", genreText: "#1b6b50" };
}

export function buildMiniSvg(tier, title, theme = "light") {
  const p = getThemePalette(theme);
  const fontSize = tier.code.length >= 3 ? 34 : 42;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="148" viewBox="0 0 128 148" role="img" aria-label="RateKit ${escapeHtml(tier.code)} - ${escapeHtml(title)}">
  <rect x="2" y="2" width="124" height="144" rx="14" fill="${p.bg}" stroke="${p.border}" stroke-width="3"/>
  <rect x="10" y="10" width="108" height="94" rx="10" fill="${tier.color}"/>
  <text x="64" y="71" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="800">${escapeHtml(tier.code)}</text>
  <text x="64" y="126" text-anchor="middle" fill="${p.text}" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.2">RATEKIT</text>
</svg>`.trim();
}

export function buildFullSvg(tier, descriptors, title, genre, version, theme = "light") {
  const p = getThemePalette(theme);
  const genreInfo = GENRES.find((g) => g.value === genre) || GENRES[GENRES.length - 1];
  const shown = descriptors.slice(0, 6);
  const cols = 3, cellW = 72, cellH = 56, startX = 14, genreBarY = 124, gridStartY = 162;
  const rows = shown.length ? Math.ceil(shown.length / cols) : 1;
  const totalHeight = gridStartY + rows * cellH + 14;

  const iconsGridHtml = !shown.length
    ? `<rect x="14" y="${gridStartY}" width="216" height="44" rx="8" fill="${p.tileBg}" stroke="${p.tileBorder}"/>
       <text x="122" y="${gridStartY + 26}" text-anchor="middle" fill="${p.subtext}" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600">No content descriptors</text>`
    : shown.map((item, idx) => {
        const x = startX + (idx % cols) * cellW;
        const y = gridStartY + Math.floor(idx / cols) * cellH;
        const iconPaths = TABLER_ICONS[item.id] || `<circle cx="12" cy="12" r="7" />`;
        return `<g transform="translate(${x}, ${y})"><rect x="0" y="0" width="66" height="48" rx="8" fill="${p.tileBg}" stroke="${p.tileBorder}"/>
          <g transform="translate(21, 4)" fill="none" stroke="${p.text}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconPaths}</g>
          <text x="33" y="40" text-anchor="middle" fill="${p.text}" font-family="system-ui, -apple-system, sans-serif" font-size="9.5" font-weight="700">${escapeHtml(truncate(item.shortLabel, 11))}</text></g>`;
      }).join("");

  const fontSize = tier.code.length >= 3 ? 36 : 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="244" height="${totalHeight}" viewBox="0 0 244 ${totalHeight}" role="img" aria-label="RateKit ${escapeHtml(tier.code)} - ${escapeHtml(title)} (${escapeHtml(genreInfo.shortEn)})">
  <rect x="2" y="2" width="240" height="${totalHeight - 4}" rx="14" fill="${p.bg}" stroke="${p.border}" stroke-width="3"/>
  <rect x="14" y="14" width="84" height="98" rx="10" fill="${tier.color}"/>
  <text x="56" y="77" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="800">${escapeHtml(tier.code)}</text>
  <text x="110" y="42" fill="${p.text}" font-family="system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="800" letter-spacing="1.2">RATEKIT</text>
  <text x="110" y="64" fill="${p.subtext}" font-family="system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="600">${escapeHtml(truncate(tier.labelEn, 21))}</text>
  <text x="110" y="96" fill="${p.subtext}" font-family="system-ui, -apple-system, sans-serif" font-size="10">v${escapeHtml(truncate(version || "1.0", 16))}</text>
  <rect x="14" y="${genreBarY}" width="216" height="28" rx="7" fill="${p.genreBg}" stroke="${p.genreBorder}"/>
  <g transform="translate(20, ${genreBarY + 5})" fill="none" stroke="${p.genreText}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><svg width="18" height="18" viewBox="0 0 24 24">${TABLER_ICONS[genreInfo.icon]}</svg></g>
  <text x="44" y="${genreBarY + 18}" fill="${p.genreText}" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700">GENRE: ${escapeHtml(genreInfo.shortEn)}</text>
  ${iconsGridHtml}
</svg>`.trim();
}

export function svgToPngBytes(svgString, scale = 2) {
  return new Promise((resolve, reject) => {
    const doc = new DOMParser().parseFromString(svgString, "image/svg+xml");
    const w = Number(doc.documentElement.getAttribute("width")) || 200;
    const h = Number(doc.documentElement.getAttribute("height")) || 200;
    const url = URL.createObjectURL(new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w * scale; canvas.height = h * scale;
      const ctx = canvas.getContext("2d"); ctx.scale(scale, scale); ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => blob ? blob.arrayBuffer().then((b) => resolve(new Uint8Array(b))) : reject(new Error("PNG failed")), "image/png");
    };
    img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
    img.src = url;
  });
}

export function createZipBlob(files) {
  const encoder = new TextEncoder();
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); crcTable[i] = c; }
  const crc32 = (bytes) => { let crc = 0xffffffff; for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; };
  const localParts = [], centralParts = []; let offset = 0;
  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const crc = crc32(dataBytes), size = dataBytes.length;
    const lh = new Uint8Array(30 + nameBytes.length), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, size, true); lv.setUint32(22, size, true); lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30); localParts.push(lh, dataBytes);
    const ch = new Uint8Array(46 + nameBytes.length), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true); cv.setUint16(28, nameBytes.length, true); cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46); centralParts.push(ch); offset += lh.length + size;
  }
  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
}
