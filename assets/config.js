export const RATEKIT_CONFIG = {
  repo: "FL3R/ratekit",
  kofiUrl: "https://ko-fi.com/fl3rdev",
  paypalUrl: "https://www.paypal.me/fl3r"
};

export const UI = {
  it: {
    pill: "RateKit • Open Source",
    h1: "Questionario di Classificazione Gioco",
    subtitle: "Compila i dettagli del gioco, scarica il tuo kit SVG/PNG (.ZIP) in inglese e aggiungi la scheda al catalogo pubblico.",
    navCatalog: "Catalogo Giochi", navSupport: "Supporta (Ko-fi)",
    gameDataTitle: "Dati del gioco", requiredNote: "Titolo e genere obbligatori",
    lblTitle: "Titolo del gioco *", phTitle: "Es. Roverino 2.5D",
    lblGenre: "Tipo / Genere di gioco *", selectGenre: "Seleziona un genere...",
    lblDev: "Sviluppatore / Studio", lblVersion: "Versione",
    lblStore: "Pagina / Store principale (itch.io, Steam, sito)",
    optSummary: "Dettagli aggiuntivi opzionali (publisher, repository, piattaforme, note)",
    lblPublisher: "Publisher / Editore", lblSource: "Source / Repository (GitHub, GitLab)",
    lblContact: "Contatto sviluppatore (non pubblico)", lblPlatforms: "Piattaforme supportate",
    lblNotes: "Note dello sviluppatore (opzionale)",
    declareText: "Dichiaro che le risposte fornite riflettono i contenuti reali della versione indicata e comprendo che RateKit è un sistema di classificazione aperto e auto-dichiarato.",
    calcBtn: "Calcola Rating & Genera RateKit", resetBtn: "Azzera tutto",
    modeMini: "Badge Mini", modeFull: "Badge Completa", themeLight: "Tema Chiaro", themeDark: "Tema Scuro",
    kitTitle: "Scarica RateKit Completo (.ZIP)", kitSub: "I badge sono sempre in inglese: 4 SVG + 4 PNG HD, JSON e README.txt.",
    kitBtn: "Scarica RateKit (.ZIP)", dlSvg: "Scarica SVG corrente", dlPng: "Scarica PNG corrente (2x)",
    outSvg: "Codice SVG Diretto (sempre in inglese)", outHtml: "Snippet HTML da integrare", outJson: "Payload JSON (per il catalogo)",
    copySvg: "Copia SVG", copyHtml: "Copia HTML", copyJson: "Copia JSON",
    submitTitle: "Invia al Catalogo Pubblico RateKit",
    submitSub: "Apre una GitHub Issue precompilata con i dati del gioco. Dopo l'approvazione apparirà in automatico su directory.html.",
    submitBtn: "Invia via GitHub Issue",
    footerText: "RateKit — Sistema aperto di classificazione giochi (HTML/CSS/JS zero dipendenze).",
    maxCap: "Max rating da questa voce:",
    errTitle: "Inserisci il titolo del gioco.", errGenre: "Seleziona il genere del gioco.", errDeclare: "Conferma la dichiarazione prima di procedere.",
    copied: "Copiato negli appunti", noDesc: "Nessun descrittore aggiuntivo",
    summaryTpl: (peak, title, genre) => `Calcolato con Regola del Picco (${peak}/4) per "${title}" (${genre}).`,
    issueOpened: (id) => `Aperta la Issue per ${id}. Dopo la label "approved" il gioco verrà pubblicato nel catalogo.`,
    issueTooLong: "Payload troppo lungo per l'URL: copia il JSON qui sopra e incollalo in una nuova Issue su GitHub."
  },
  en: {
    pill: "RateKit • Open Source",
    h1: "Indie Game Rating Questionnaire",
    subtitle: "Fill in your game details, download your English SVG/PNG kit (.ZIP), and submit your game to the public directory.",
    navCatalog: "Game Directory", navSupport: "Support (Ko-fi)",
    gameDataTitle: "Game Details", requiredNote: "Title and genre required",
    lblTitle: "Game Title *", phTitle: "e.g. Roverino 2.5D",
    lblGenre: "Genre *", selectGenre: "Select a genre...",
    lblDev: "Developer / Studio", lblVersion: "Version",
    lblStore: "Main Store / Page (itch.io, Steam, website)",
    optSummary: "Optional extra details (publisher, repository, platforms, notes)",
    lblPublisher: "Publisher", lblSource: "Source / Repository (GitHub, GitLab)",
    lblContact: "Developer email (not public)", lblPlatforms: "Supported Platforms",
    lblNotes: "Developer Notes (optional)",
    declareText: "I confirm that these answers accurately reflect the listed version and understand that RateKit is an open, self-declared rating system.",
    calcBtn: "Calculate Rating & Generate RateKit", resetBtn: "Reset all",
    modeMini: "Mini Badge", modeFull: "Full Badge", themeLight: "Light Theme", themeDark: "Dark Theme",
    kitTitle: "Download Complete RateKit (.ZIP)", kitSub: "Badges are always in English: 4 SVG + 4 HD PNG, JSON, and README.txt.",
    kitBtn: "Download RateKit (.ZIP)", dlSvg: "Download current SVG", dlPng: "Download current PNG (2x)",
    outSvg: "Direct SVG Code (always English)", outHtml: "HTML Snippet", outJson: "JSON Payload (for directory)",
    copySvg: "Copy SVG", copyHtml: "Copy HTML", copyJson: "Copy JSON",
    submitTitle: "Submit to Public RateKit Directory",
    submitSub: "Opens a pre-filled GitHub Issue with your game data. Once approved, it appears automatically on directory.html.",
    submitBtn: "Submit via GitHub Issue",
    footerText: "RateKit — Open indie game rating system (zero-dependency HTML/CSS/JS).",
    maxCap: "Max rating from this category:",
    errTitle: "Please enter the game title.", errGenre: "Please select a genre.", errDeclare: "Please confirm the declaration first.",
    copied: "Copied to clipboard", noDesc: "No extra descriptors",
    summaryTpl: (peak, title, genre) => `Calculated via Peak Rule (${peak}/4) for "${title}" (${genre}).`,
    issueOpened: (id) => `Opened Issue for ${id}. Once labeled "approved", it will be published to the directory.`,
    issueTooLong: "Payload too long for URL: copy the JSON above and paste it into a new GitHub Issue."
  }
};

export const RATING_TIERS = [
  { level: 0, code: "ALL", color: "#2e7d32", labelEn: "Everyone",       labelIt: "Adatto a tutti" },
  { level: 1, code: "7+",  color: "#0277bd", labelEn: "Mild (7+)",      labelIt: "Contenuti lievi (7+)" },
  { level: 2, code: "12+", color: "#c97a16", labelEn: "Moderate (12+)", labelIt: "Moderato (12+)" },
  { level: 3, code: "16+", color: "#c62828", labelEn: "Intense (16+)",  labelIt: "Intenso (16+)" },
  { level: 4, code: "18+", color: "#4a148c", labelEn: "Adults (18+)",   labelIt: "Per adulti (18+)" }
];

export const TABLER_ICONS = {
  violence: `<path d="M21 3v5l-11 9l-4 4l-3 -3l4 -4l9 -11z" /><path d="M5 13l6 6" /><path d="M14.32 17.32l3.68 3.68l3 -3l-3.365 -3.365" /><path d="M10 5.5l-2 -2.5h-5v5l3 2.5" />`,
  fear: `<path d="M10 9h.01" /><path d="M14 9h.01" /><path d="M12 3a7 7 0 0 1 7 7v1l1 0a2 2 0 1 1 0 4l-1 0v3l2 3h-10a6 6 0 0 1 -6 -5.775l0 -.226l-1 0a2 2 0 0 1 0 -4l1 0v-1a7 7 0 0 1 7 -7z" /><path d="M11 14h2a1 1 0 0 0 -2 0z" />`,
  language: `<path d="M8 9h8" /><path d="M8 13h6" /><path d="M15 18h-2l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v5.5" /><path d="M19 16v3" /><path d="M19 22v.01" />`,
  substances: `<path d="M9 3l6 0" /><path d="M10 9l4 0" /><path d="M10 3v6l-4 11a.7 .7 0 0 0 .5 1h11a.7 .7 0 0 0 .5 -1l-4 -11v-6" />`,
  sexuality: `<path d="M15.03 17l-3.03 3l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.922 6.102" /><path d="M19 16v3" /><path d="M19 22v.01" />`,
  gambling: `<path d="M3 3m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" /><circle cx="8.5" cy="8.5" r=".5" fill="currentColor" /><circle cx="15.5" cy="8.5" r=".5" fill="currentColor" /><circle cx="15.5" cy="15.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="15.5" r=".5" fill="currentColor" /><circle cx="12" cy="12" r=".5" fill="currentColor" />`,
  online: `<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M3.6 9h16.8" /><path d="M3.6 15h16.8" /><path d="M11.5 3a17 17 0 0 0 0 18" /><path d="M12.5 3a17 17 0 0 1 0 18" />`,
  monetization: `<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1" /><path d="M12 7v10" />`,
  genre_rpg: `<path d="M12 3l8 4.5v9l-8 4.5l-8 -4.5v-9l8 -4.5" /><path d="M12 12l8 -4.5" /><path d="M12 12v9" /><path d="M12 12l-8 -4.5" />`,
  genre_sport: `<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7l4.76 3.45l-1.82 5.55h-5.88l-1.82 -5.55z" /><path d="M12 7v-4" /><path d="M16.76 10.45l3.74 -1.45" /><path d="M14.94 16l2.06 3.5" /><path d="M9.06 16l-2.06 3.5" /><path d="M7.24 10.45l-3.74 -1.45" />`,
  genre_action: `<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />`,
  genre_shooter: `<path d="M12 12m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" />`,
  genre_adventure: `<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M16.24 7.76l-2.12 6.36l-6.36 2.12l2.12 -6.36z" />`,
  genre_strategy: `<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 8v4l2 2" />`,
  genre_horror: `<path d="M10 9h.01" /><path d="M14 9h.01" /><path d="M12 3a7 7 0 0 1 7 7v1l1 0a2 2 0 1 1 0 4l-1 0v3l2 3h-10a6 6 0 0 1 -6 -5.775l0 -.226l-1 0a2 2 0 0 1 0 -4l1 0v-1a7 7 0 0 1 7 -7z" /><path d="M11 14h2a1 1 0 0 0 -2 0z" />`,
  genre_other: `<path d="M6 11h4m-2 -2v4" /><path d="M15 12h.01" /><path d="M18 14h.01" /><path d="M2 8m0 2a2 2 0 0 1 2 -2h16a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2z" />`
};

export const GENRES = [
  { value: "RPG", it: "RPG / Gioco di Ruolo", en: "RPG / Role-Playing", shortEn: "RPG", icon: "genre_rpg" },
  { value: "Sports", it: "Sport / Arcade Sportivo", en: "Sports / Arcade Sports", shortEn: "SPORTS", icon: "genre_sport" },
  { value: "Action", it: "Azione / Platform / Picchiaduro", en: "Action / Platformer / Brawler", shortEn: "ACTION", icon: "genre_action" },
  { value: "Shooter", it: "Sparatutto (FPS / TPS / Shoot 'em up)", en: "Shooter (FPS / TPS / Shoot 'em up)", shortEn: "SHOOTER", icon: "genre_shooter" },
  { value: "Adventure & Puzzle", it: "Avventura / Puzzle / Narrativo", en: "Adventure / Puzzle / Narrative", shortEn: "ADVENTURE", icon: "genre_adventure" },
  { value: "Strategy & Sim", it: "Strategia / Gestionale / Simulazione", en: "Strategy / Management / Simulation", shortEn: "STRATEGY", icon: "genre_strategy" },
  { value: "Horror", it: "Horror / Survival", en: "Horror / Survival", shortEn: "HORROR", icon: "genre_horror" },
  { value: "Other", it: "Altro / Sperimentale", en: "Other / Experimental", shortEn: "OTHER", icon: "genre_other" }
];

export const CATEGORIES = [
  {
    id: "violence", descEn: "Violence", shortEn: "Violence", minDescriptorLevel: 1, maxLevel: 4,
    it: { name: "Violenza", help: "Valuta il grado di ostilità, combattimento, ferite o sangue." },
    en: { name: "Violence", help: "Evaluate hostility, combat, injuries, or blood." },
    options: [
      { level: 0, it: "Assente o solo astratta/slapstick", en: "None or abstract/slapstick only" },
      { level: 1, it: "Azione fantasy/sci-fi lieve senza sangue", en: "Mild fantasy/sci-fi action without blood" },
      { level: 2, it: "Violenza moderata senza sangue visibile", en: "Moderate violence without visible blood" },
      { level: 3, it: "Violenza realistica con ferite o sangue", en: "Realistic violence with blood or injuries" },
      { level: 4, it: "Gore esplicito, tortura o violenza estrema", en: "Explicit gore, torture, or extreme violence" }
    ]
  },
  {
    id: "fear", descEn: "Fear / Horror", shortEn: "Horror", minDescriptorLevel: 1, maxLevel: 4,
    it: { name: "Paura & Horror", help: "Atmosfera opprimente, jumpscare, mostri o tensione psicologica." },
    en: { name: "Fear & Horror", help: "Oppressive atmosphere, jumpscares, monsters, or psychological tension." },
    options: [
      { level: 0, it: "Nessun elemento spaventoso", en: "No scary elements" },
      { level: 1, it: "Atmosfera cupa o spaventi lievi", en: "Dark atmosphere or very mild scares" },
      { level: 2, it: "Tensione costante, mostri o horror teen", en: "Sustained tension, monsters, or teen horror" },
      { level: 3, it: "Horror psicologico intenso o disturbante", en: "Intense psychological horror or disturbing scenes" },
      { level: 4, it: "Horror estremo o temi autolesionistici", en: "Extreme horror or self-harm themes" }
    ]
  },
  {
    id: "language", descEn: "Language", shortEn: "Language", minDescriptorLevel: 2, maxLevel: 4,
    it: { name: "Linguaggio", help: "Parolacce, imprecazioni, insulti o volgarità." },
    en: { name: "Language", help: "Profanity, swearing, insults, or vulgarity." },
    options: [
      { level: 0, it: "Sempre pulito", en: "Always clean" },
      { level: 1, it: "Esclamazioni lievi innocue", en: "Mild, harmless exclamations" },
      { level: 2, it: "Parolacce occasionali non gravi", en: "Occasional mild profanity" },
      { level: 3, it: "Linguaggio volgare frequente", en: "Frequent strong profanity" },
      { level: 4, it: "Insulti pesanti o incitamento all'odio", en: "Severe slurs or hate speech" }
    ]
  },
  {
    id: "substances", descEn: "Substances", shortEn: "Substances", minDescriptorLevel: 1, maxLevel: 4,
    it: { name: "Sostanze (Alcol, Tabacco, Droghe)", help: "Presenza visiva o narrativa di alcol, tabacco o droghe." },
    en: { name: "Substances (Alcohol, Tobacco, Drugs)", help: "Visual or narrative references to alcohol, tobacco, or drugs." },
    options: [
      { level: 0, it: "Nessun riferimento", en: "No references" },
      { level: 1, it: "Riferimenti indiretti (es. taverna)", en: "Indirect references (e.g. tavern)" },
      { level: 2, it: "Consumo visibile di alcol o tabacco", en: "Visible alcohol or tobacco use" },
      { level: 3, it: "Uso o abuso di droghe o alcol pesante", en: "Drug use or heavy alcohol abuse" },
      { level: 4, it: "Uso esplicito incentivato o dettagliato", en: "Explicit or glorified drug use" }
    ]
  },
  {
    id: "sexuality", descEn: "Sexual Content", shortEn: "Sexuality", minDescriptorLevel: 2, maxLevel: 4,
    it: { name: "Contenuti Sessuali & Nudità", help: "Romanticismo, allusioni, nudità parziale o esplicita." },
    en: { name: "Sexual Content & Nudity", help: "Romance, innuendo, partial or explicit nudity." },
    options: [
      { level: 0, it: "Assenti", en: "None" },
      { level: 1, it: "Romanticismo innocuo", en: "Innocent romance" },
      { level: 2, it: "Allusioni o abiti succinti non espliciti", en: "Innuendo or suggestive outfits" },
      { level: 3, it: "Nudità parziale non esplicita o temi maturi", en: "Partial non-explicit nudity or mature themes" },
      { level: 4, it: "Nudità esplicita o atti sessuali", en: "Explicit nudity or sexual acts" }
    ]
  },
  {
    id: "gambling", descEn: "Gambling", shortEn: "Gambling", minDescriptorLevel: 2, maxLevel: 4,
    it: { name: "Gioco d'Azzardo", help: "Scommesse simulate o con denaro reale." },
    en: { name: "Gambling", help: "Simulated or real-money betting." },
    options: [
      { level: 0, it: "Assente", en: "None" },
      { level: 1, it: "Fortuna innocua senza puntate", en: "Chance mechanics without betting" },
      { level: 2, it: "Azzardo simulato occasionale", en: "Occasional simulated gambling" },
      { level: 3, it: "Meccaniche di scommessa centrali", en: "Core simulated gambling gameplay" },
      { level: 4, it: "Azzardo con denaro reale", en: "Real-money gambling" }
    ]
  },
  {
    id: "online", descEn: "Online", shortEn: "Online", minDescriptorLevel: 1, maxLevel: 2,
    it: { name: "Online & Interazione Social", help: "Classifiche, multiplayer, chat o UGC (max 12+)." },
    en: { name: "Online & Social Interaction", help: "Leaderboards, multiplayer, chat, or UGC (max 12+)." },
    options: [
      { level: 0, it: "Solo offline / locale", en: "Offline / local only" },
      { level: 1, it: "Classifiche o multiplayer senza chat", en: "Leaderboards or multiplayer without chat" },
      { level: 2, it: "Chat o contenuti utente (UGC)", en: "Chat or user-generated content (UGC)" },
      { level: 3, it: "Chat libera non filtrata", en: "Unfiltered open chat" },
      { level: 4, it: "Community non moderata ad alto rischio", en: "Unmoderated high-risk community" }
    ]
  },
  {
    id: "monetization", descEn: "In-Game Purchases", shortEn: "Purchases", minDescriptorLevel: 1, maxLevel: 3,
    it: { name: "Acquisti In-Game", help: "Solo acquisti a pagamento (max 16+)." },
    en: { name: "In-Game Purchases", help: "Paid purchases only (max 16+)." },
    options: [
      { level: 0, it: "Nessun acquisto a pagamento", en: "No paid purchases" },
      { level: 1, it: "DLC o espansioni a prezzo noto", en: "Paid DLC or expansions" },
      { level: 2, it: "Skin, cosmetici o pass a pagamento", en: "Paid skins, cosmetics, or passes" },
      { level: 3, it: "Valuta virtuale / loot box / gacha", en: "Virtual currency / loot boxes / gacha" },
      { level: 4, it: "Spese ricorrenti aggressive", en: "Aggressive recurring spending" }
    ]
  }
];
