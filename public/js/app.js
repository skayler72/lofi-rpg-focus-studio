/**
 * ============================================================================
 * LOFI GIRL STUDY & RPG FOCUS STUDIO — ENHANCED GHIBLI ROOM & SPOTIFY BY LINK
 * 1. Persistent State (RPG, Wardrobe, Study Tools, Room Props, Saved Spotify Links)
 * 2. Illustrated Cozy Album Covers + Zero-Login Spotify oEmbed & Mini Player
 * 3. Warm Tape-Filtered Web Audio API Chillhop Radio + 4-Channel ASMR Mixer
 * 4. Multi-Layered Studio Ghibli / Lofi Girl Study Room & Skyline Canvas
 * ============================================================================
 */

const STORAGE_KEY = "lofi_girl_study_rpg_spotify_v2";

// ---------------------------------------------------------------------------
// 1. DATA CATALOGS (STATIONS, CURATED SPOTIFY, WARDROBE, ROOM ITEMS)
// ---------------------------------------------------------------------------
const LOFI_STATIONS = [
  {
    id: "relax",
    title: "Lofi Girl — Beats to Relax/Study",
    artist: "Warm Rhodes • 74 BPM • Cozy Tape",
    bpm: 74,
    palette: ["#1e3a34", "#f59e0b", "#fb7185"],
    icon: "🎧",
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 196.0, 246.94, 293.66]
    ]
  },
  {
    id: "rainy",
    title: "Rainy Window Piano & Rhodes",
    artist: "Midnight Drizzle • 68 BPM • Soft Keys",
    bpm: 68,
    palette: ["#1e293b", "#38bdf8", "#f472b6"],
    icon: "🌧️",
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [164.81, 196.0, 246.94, 329.63],
      [130.81, 164.81, 196.0, 246.94],
      [146.83, 220.0, 261.63, 329.63]
    ]
  },
  {
    id: "coffee",
    title: "Midnight Coffee & Vinyl",
    artist: "Kyoto Cafe • 78 BPM • Dusty Groove",
    bpm: 78,
    palette: ["#3b2316", "#fbbf24", "#fb923c"],
    icon: "☕",
    chords: [
      [146.83, 174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66, 349.23],
      [130.81, 164.81, 196.0, 246.94],
      [164.81, 207.65, 246.94, 329.63]
    ]
  },
  {
    id: "ghibli",
    title: "Ghibli Twilight Breeze",
    artist: "Nostalgic Strings • 70 BPM • Sunset",
    bpm: 70,
    palette: ["#31183b", "#fb7185", "#fde047"],
    icon: "🌅",
    chords: [
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
      [220.0, 261.63, 329.63, 392.0]
    ]
  },
  {
    id: "tokyo",
    title: "Tokyo 3AM Rooftop",
    artist: "Neon Chillhop • 80 BPM • Deep Sub",
    bpm: 80,
    palette: ["#17153b", "#c084fc", "#22d3ee"],
    icon: "🗼",
    chords: [
      [130.81, 155.56, 196.0, 233.08],
      [116.54, 146.83, 174.61, 220.0],
      [103.83, 130.81, 155.56, 196.0],
      [146.83, 174.61, 207.65, 261.63]
    ]
  }
];

const CURATED_SPOTIFY_PLAYLISTS = [
  {
    title: "Lofi Girl — beats to relax/study to",
    subtitle: "Official Lofi Girl Study Playlist",
    url: "https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM",
    fallbackColors: ["#065f46", "#f59e0b"]
  },
  {
    title: "Deep Focus — Ambient & Instrumental",
    subtitle: "Zero-distraction flow state",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",
    fallbackColors: ["#1e1b4b", "#38bdf8"]
  },
  {
    title: "Rainy Jazz Study",
    subtitle: "Warm acoustic jazz & soft rain vibes",
    url: "https://open.spotify.com/playlist/37i9dQZF1DX0SM0LYsmbMT",
    fallbackColors: ["#7c2d12", "#fbbf24"]
  },
  {
    title: "Synthwave Coding & Night Drive",
    subtitle: "Retro analog synths for late-night builds",
    url: "https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM",
    fallbackColors: ["#4c1d95", "#fb7185"]
  }
];

const OUTFITS = [
  { id: "emerald", name: "Emerald & Coral Scarf", sweater: "#0f766e", scarf: "#fb7185" },
  { id: "midnight", name: "Midnight Cyber Hoodie", sweater: "#1e293b", scarf: "#38bdf8" },
  { id: "sakura", name: "Sakura Cream Cardigan", sweater: "#f472b6", scarf: "#fef3c7" },
  { id: "ghibli", name: "Ghibli Sky Artist Smock", sweater: "#0369a1", scarf: "#fde047" },
  { id: "terracotta", name: "Autumn Terracotta", sweater: "#b45309", scarf: "#fde68a" },
  { id: "lavender", name: "Lavender Cloud Pullover", sweater: "#6d28d9", scarf: "#fbcfe8" }
];

const HAIRSTYLES = [
  { id: "ponytail", name: "High Ponytail" },
  { id: "bun", name: "Cozy Messy Bun" },
  { id: "waves", name: "Flowing Waves" },
  { id: "clips", name: "Half-Up Clips" }
];

const HEADPHONES = [
  { id: "classic", name: "Cream & Crimson", cup: "#b91c1c", band: "#fef3c7" },
  { id: "mint", name: "Matcha Mint", cup: "#059669", band: "#ecfdf5" },
  { id: "gold", name: "Amber Gold", cup: "#d97706", band: "#fef9c3" },
  { id: "cyber", name: "Violet Neon", cup: "#7c3aed", band: "#e0e7ff" }
];

const GLASSES = [
  { id: "none", name: "None" },
  { id: "gold", name: "Round Gold" },
  { id: "tortoise", name: "Tortoiseshell" }
];

const ROOM_ITEMS = [
  { id: "lava", name: "Amber Lava Lamp", icon: "🪔", cost: 30, desc: "Warm glowing desk lava lamp." },
  { id: "walkman", name: "Retro Cassette Walkman", icon: "📼", cost: 45, desc: "Classic 90s tape player beside her notebook." },
  { id: "matcha", name: "Iced Matcha Latte", icon: "🍵", cost: 60, desc: "Refreshing green tea study fuel." },
  { id: "orb", name: "Starlight Nebula Orb", icon: "🔮", cost: 90, desc: "Floating cosmic lamp near the window." }
];

const BOSSES = [
  { name: "Tab Overload", icon: "👾" },
  { name: "Scroll Hydra", icon: "🐉" },
  { name: "Brain Fog", icon: "🌫️" },
  { name: "Sleepy Gremlin", icon: "👹" }
];

const FLASHCARD_DECKS = {
  js: [
    { q: "What does Array.prototype.reduce() return?", a: "A single accumulated output value after running a reducer callback on each element." },
    { q: "What is OAuth 2.0 PKCE used for?", a: "Securing authorization code flows in public clients (like browser SPAs) without a client secret." },
    { q: "Difference between let and const?", a: "Both are block-scoped, but const cannot be reassigned after initialization." },
    { q: "What does event.preventDefault() do?", a: "Stops the browser's default action for that event (e.g., form submission)." }
  ],
  jp: [
    { q: "集中 (しゅうちゅう - Shūchū)", a: "Concentration / Focus" },
    { q: "頑張る (がんばる - Ganbaru)", a: "To do one's best / Keep going" },
    { q: "音楽 (おんがく - Ongaku)", a: "Music" },
    { q: "休憩 (きゅうけい - Kyūkei)", a: "Rest / Break" }
  ],
  focus: [
    { q: "What is the Pomodoro Technique?", a: "25-minute focused work sprints separated by 5-minute restorative breaks." },
    { q: "Why is Active Recall effective?", a: "Retrieving information from memory strengthens neural pathways far better than passive re-reading." },
    { q: "What is 4-4-4-4 Box Breathing?", a: "Inhale 4s, hold 4s, exhale 4s, hold 4s to calm the nervous system." },
    { q: "What is Attention Residue?", a: "Lingering thoughts from an unfinished task that reduce focus on your next task." }
  ]
};

const defaultState = {
  level: 1,
  xp: 0,
  gold: 40,
  vibe: "evening",
  lampOn: true,
  outfit: "emerald",
  hair: "ponytail",
  headphones: "classic",
  glasses: "none",
  unlockedRoom: ["matcha"],
  equippedRoom: ["matcha"],
  stationIndex: 0,
  tasks: [
    { id: 1, text: "Review today's study notes", done: false },
    { id: 2, text: "Complete 2 deep focus sprints", done: false }
  ],
  brainDump: ["Look up Web Audio filter resonance later"],
  notes: "## Study Session Notes\n- Keep phone in another room during 25m sprint.\n- Paste any Spotify playlist link or use Lofi Radio for steady background rhythm.",
  focusGoal: "Finish chapter notes & practice problems",
  volume: 0.7,
  bossIndex: 0,
  focusCycle: 1,
  flashDeck: "js",
  spotify: {
    mode: "lofi", // "lofi" | "spotify_embed" | "local_mp3"
    embedUrl: "https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM",
    embedTitle: "Lofi Girl — beats to relax/study to",
    embedCover: "",
    savedLinks: []
  }
};

let state = loadState();

// Fills in anything missing (older saves, or data from an older version of the app)
// so the rest of the code can rely on every field being there.
function normalizeState(parsed) {
  if (!parsed || typeof parsed !== "object") return JSON.parse(JSON.stringify(defaultState));
  const mergedSpotify = { ...defaultState.spotify, ...(parsed.spotify || {}) };
  if (mergedSpotify.mode === "spotify_api") mergedSpotify.mode = "spotify_embed";
  if (!Array.isArray(mergedSpotify.savedLinks)) mergedSpotify.savedLinks = [];
  const merged = { ...JSON.parse(JSON.stringify(defaultState)), ...parsed, spotify: mergedSpotify };
  ["tasks", "brainDump", "unlockedRoom", "equippedRoom"].forEach((k) => {
    if (!Array.isArray(merged[k])) merged[k] = JSON.parse(JSON.stringify(defaultState[k]));
  });
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) {}
  return JSON.parse(JSON.stringify(defaultState));
}

// Saves to this device, then lets the account code (account.js) sync it when logged in.
function saveState(options = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
  if (!options.fromSync && window.lofiAccount) window.lofiAccount.onLocalSave();
}

// ---------------------------------------------------------------------------
// 2. ILLUSTRATED COZY ALBUM COVER GENERATOR
// ---------------------------------------------------------------------------
function generateStationCoverDataUrl(station) {
  const [c1, c2, c3] = station.palette || ["#1e3a34", "#f59e0b", "#fb7185"];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="65%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="24" fill="url(#bg)"/>
    <circle cx="116" cy="44" r="20" fill="#fef3c7" fill-opacity="0.85"/>
    <path d="M0 118 Q45 96 90 114 T160 108 L160 160 L0 160 Z" fill="#0d0b14" fill-opacity="0.65"/>
    <text x="80" y="92" font-size="44" text-anchor="middle" dominant-baseline="middle">${station.icon || "🎧"}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ---------------------------------------------------------------------------
// 3. ZERO-LOGIN SPOTIFY BY LINK INTEGRATION (oEmbed COVER FETCH + EMBED DRAWER)
// ---------------------------------------------------------------------------
let localAudioEl = new Audio();
let localTrackName = "";

const SPOTIFY_TYPES = "track|album|playlist|episode|artist|show";

// Accepts web links (with or without intl-xx, /embed/, ?si= tracking), spotify: URIs,
// and share text that has a link somewhere inside it.
function parseSpotifyUrl(rawUrl) {
  const clean = (rawUrl || "").trim();
  const webMatch = clean.match(new RegExp(`open\\.spotify\\.com\\/(?:intl-[a-zA-Z-]+\\/)?(?:embed\\/)?(${SPOTIFY_TYPES})\\/([a-zA-Z0-9]{10,})`));
  const uriMatch = clean.match(new RegExp(`spotify:(${SPOTIFY_TYPES}):([a-zA-Z0-9]{10,})`));
  const match = webMatch || uriMatch;
  if (match) {
    return {
      type: match[1],
      id: match[2],
      canonicalUrl: `https://open.spotify.com/${match[1]}/${match[2]}`,
      embedSrc: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
    };
  }
  return null;
}

// Explains why a pasted link can't be used, or returns "" when it can.
function describeSpotifyLinkProblem(rawUrl) {
  const clean = (rawUrl || "").trim();
  if (!clean) return "Paste a Spotify link first.";
  if (parseSpotifyUrl(clean)) return "";
  // The Spotify phone app shares short links that only Spotify's own app can open,
  // and the browser isn't allowed to look up where they point.
  if (/spotify\.link\/|spotify\.app\.link\//i.test(clean)) {
    return "That's a Spotify short link (spotify.link). Open it once, then copy the full open.spotify.com address from the browser and paste that here.";
  }
  if (/spotify\.com/i.test(clean)) {
    return "This Spotify page can't be played here. Use a track, album, playlist, artist, podcast or episode link.";
  }
  return "That doesn't look like a Spotify link. It should start with https://open.spotify.com/…";
}

function buildSpotifyIframe(parsed) {
  const container = document.getElementById("spotifyIframeContainer");
  const height = parsed.type === "track" ? "80" : "152";
  container.innerHTML = `<iframe title="Spotify player" style="border-radius:12px" src="${parsed.embedSrc}" width="100%" height="${height}" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
  document.getElementById("toggleSpotifyDrawerBtn").classList.remove("hidden");
}

function saveSpotifyLinkToHistory(url, title, cover) {
  const list = state.spotify.savedLinks || [];
  const filtered = list.filter((item) => item.url !== url);
  filtered.unshift({ url, title, cover });
  state.spotify.savedLinks = filtered.slice(0, 8);
  saveState();
}

async function activateSpotifyEmbed(rawUrl, fallbackTitle = "Spotify Study Playlist", shouldSaveHistory = true) {
  const parsed = parseSpotifyUrl(rawUrl);
  if (!parsed) {
    showToast(`⚠️ ${describeSpotifyLinkProblem(rawUrl)}`);
    return false;
  }

  stopLofiSynth();
  localAudioEl.pause();

  const isNewLink = state.spotify.embedUrl !== parsed.canonicalUrl;
  state.spotify.mode = "spotify_embed";
  state.spotify.embedUrl = parsed.canonicalUrl;
  state.spotify.embedTitle = fallbackTitle;
  if (isNewLink) state.spotify.embedCover = "";
  saveState();

  buildSpotifyIframe(parsed);
  document.getElementById("spotifyEmbedDrawer").classList.remove("hidden");
  updateNowPlayingBarUI(true);

  // Title and cover art are a nice-to-have: give up after 6s so a slow network never blocks the player.
  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}`, { signal: ctrl.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      state.spotify.embedTitle = data.title || fallbackTitle;
      state.spotify.embedCover = data.thumbnail_url || "";
      saveState();
    }
  } catch (e) {
    console.warn("Spotify oEmbed fallback used:", e);
  }

  // The user may have switched to another source while the title was loading.
  if (state.spotify.mode !== "spotify_embed" || state.spotify.embedUrl !== parsed.canonicalUrl) return true;

  if (shouldSaveHistory) {
    saveSpotifyLinkToHistory(parsed.canonicalUrl, state.spotify.embedTitle, state.spotify.embedCover);
  }

  updateNowPlayingBarUI(true);
  showToast(`🟢 Loaded "${state.spotify.embedTitle}" on Spotify!`);
  return true;
}

function getAllSpotifyPlaylistPool() {
  const map = new Map();
  (state.spotify.savedLinks || []).forEach((item) => {
    map.set(item.url, { url: item.url, title: item.title });
  });
  CURATED_SPOTIFY_PLAYLISTS.forEach((pl) => {
    if (!map.has(pl.url)) {
      map.set(pl.url, { url: pl.url, title: pl.title });
    }
  });
  return Array.from(map.values());
}

// ---------------------------------------------------------------------------
// 4. WEB AUDIO API CHILLHOP RADIO & 4-CHANNEL ASMR MIXER
// ---------------------------------------------------------------------------
let audioCtx = null;
let masterGain = null;
let isLofiPlaying = false;
let lofiStepTimer = null;
let lofiBeatStep = 0;

const asmrState = {
  rain: { active: false, gain: null },
  vinyl: { active: false, gain: null },
  pencil: { active: false, gain: null },
  night: { active: false, gain: null }
};

// iPhone: without this, Web Audio follows the ring/silent switch and stays mute in silent mode.
try {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
} catch (e) {}

// Must be called from inside a tap/click handler: phones only let audio start from a user gesture.
function ensureAudioContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = parseFloat(document.getElementById("masterVolumeSlider").value);
    masterGain.connect(audioCtx.destination);
  }
  // iOS reports "interrupted" after a call, Siri or switching apps; treat it like "suspended".
  if (audioCtx.state !== "running") {
    // Playing a one-sample silent buffer inside the gesture is what actually unlocks audio on older iOS.
    const silent = audioCtx.createBufferSource();
    silent.buffer = audioCtx.createBuffer(1, 1, 22050);
    silent.connect(audioCtx.destination);
    silent.start(0);
    return audioCtx.resume().catch(() => {});
  }
  return Promise.resolve();
}

// If the phone paused audio in the background, wake it up on the next tap anywhere.
["pointerdown", "keydown"].forEach((evt) => {
  document.addEventListener(evt, () => {
    const needsAudio = isLofiPlaying || Object.values(asmrState).some((c) => c.active);
    if (audioCtx && needsAudio && audioCtx.state !== "running") ensureAudioContext();
  }, { capture: true });
});

function startLofiSynth() {
  const unlocked = ensureAudioContext();
  localAudioEl.pause();
  state.spotify.mode = "lofi";
  saveState();

  isLofiPlaying = true;
  lofiBeatStep = 0;
  const station = LOFI_STATIONS[state.stationIndex];
  const stepMs = (60 / station.bpm / 2) * 1000;

  clearInterval(lofiStepTimer);
  updateNowPlayingBarUI(true);
  // Start the beat only once the audio clock is running, so the first bar isn't scheduled into silence.
  unlocked.then(() => {
    if (!isLofiPlaying || state.spotify.mode !== "lofi") return;
    clearInterval(lofiStepTimer);
    playLofiStep();
    lofiStepTimer = setInterval(playLofiStep, stepMs);
  });
}

function stopLofiSynth() {
  isLofiPlaying = false;
  clearInterval(lofiStepTimer);
}

function playLofiStep() {
  if (!isLofiPlaying || !audioCtx) return;
  const now = audioCtx.currentTime;
  const station = LOFI_STATIONS[state.stationIndex];
  const stepInBar = lofiBeatStep % 8;
  const chordIdx = Math.floor(lofiBeatStep / 8) % station.chords.length;

  const lpf = audioCtx.createBiquadFilter();
  lpf.type = "lowpass";
  lpf.frequency.value = 1850;
  lpf.connect(masterGain);

  if (stepInBar === 0 || stepInBar === 5) {
    const freqs = station.chords[chordIdx];
    const dur = stepInBar === 0 ? 2.4 : 1.1;
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 1.1, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(stepInBar === 0 ? 0.055 : 0.03, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

      osc.connect(g);
      g.connect(lpf);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });

    if (stepInBar === 0) {
      const bass = audioCtx.createOscillator();
      const bg = audioCtx.createGain();
      bass.type = "sine";
      bass.frequency.setValueAtTime(freqs[0] / 2, now);
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(0.11, now + 0.05);
      bg.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
      bass.connect(bg);
      bg.connect(lpf);
      bass.start(now);
      bass.stop(now + 2.3);
    }
  }

  if (stepInBar === 0 || stepInBar === 4) {
    const kick = audioCtx.createOscillator();
    const kg = audioCtx.createGain();
    kick.type = "sine";
    kick.frequency.setValueAtTime(115, now);
    kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    kg.gain.setValueAtTime(0.16, now);
    kg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    kick.connect(kg);
    kg.connect(lpf);
    kick.start(now);
    kick.stop(now + 0.24);
  }

  if (stepInBar === 2 || stepInBar === 6) {
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.12, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.03));
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;
    const sg = audioCtx.createGain();
    sg.gain.value = 0.075;
    noise.connect(sg);
    sg.connect(lpf);
    noise.start(now);
  }

  const swingDelay = stepInBar % 2 === 1 ? 0.025 : 0;
  const hatBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.04, audioCtx.sampleRate);
  const hd = hatBuf.getChannelData(0);
  for (let i = 0; i < hd.length; i++) hd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.01));
  const hat = audioCtx.createBufferSource();
  hat.buffer = hatBuf;
  const hp = audioCtx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 5500;
  const hg = audioCtx.createGain();
  hg.gain.value = stepInBar % 2 === 0 ? 0.032 : 0.018;
  hat.connect(hp);
  hp.connect(hg);
  hg.connect(masterGain);
  hat.start(now + swingDelay);

  lofiBeatStep++;
}

function toggleAsmrChannel(type, btnEl) {
  ensureAudioContext();
  const ch = asmrState[type];
  if (!ch.gain) {
    ch.gain = audioCtx.createGain();
    ch.gain.gain.value = 0;
    ch.gain.connect(masterGain);

    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);

    if (type === "rain") {
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        data[i] = (last + 0.05 * w) / 1.05;
        last = data[i];
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1100;
      src.connect(bp);
      bp.connect(ch.gain);
      src.start();
    } else if (type === "vinyl") {
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() > 0.9965 ? (Math.random() * 2 - 1) * 0.5 : (Math.random() * 2 - 1) * 0.012;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(ch.gain);
      src.start();
    } else if (type === "pencil") {
      for (let i = 0; i < len; i++) {
        const burst = Math.sin(i / 2800) > 0.65 ? 1 : 0.05;
        data[i] = (Math.random() * 2 - 1) * 0.14 * burst;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2400;
      src.connect(bp);
      bp.connect(ch.gain);
      src.start();
    } else if (type === "night") {
      for (let i = 0; i < len; i++) {
        const chirp = Math.sin(i / 1400) > 0.85 ? Math.sin(i * 0.55) * 0.12 : 0;
        data[i] = chirp + (Math.random() * 2 - 1) * 0.01;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(ch.gain);
      src.start();
    }
  }

  ch.active = !ch.active;
  ch.gain.gain.setTargetAtTime(ch.active ? 0.35 : 0, audioCtx.currentTime, 0.15);
  btnEl.classList.toggle("bg-amber-500/30", ch.active);
  btnEl.classList.toggle("text-amber-200", ch.active);
  btnEl.setAttribute("aria-pressed", String(ch.active));
}

// ---------------------------------------------------------------------------
// 5. BOTTOM NOW-PLAYING BAR & TRANSPORT CONTROLLER UI
// ---------------------------------------------------------------------------
function formatSeconds(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function updateNowPlayingBarUI(playing) {
  const coverImg = document.getElementById("nowPlayingCover");
  const titleEl = document.getElementById("nowPlayingTitle");
  const artistEl = document.getElementById("nowPlayingArtist");
  const badgeEl = document.getElementById("sourceBadge");
  const playBtn = document.getElementById("mainPlayPauseBtn");
  const vinyl = document.getElementById("vinylDisc");
  const eq = document.getElementById("eqVisualizer");
  const scrubber = document.getElementById("trackScrubber");
  const curTime = document.getElementById("trackCurrentTime");
  const durTime = document.getElementById("trackDurationTime");

  const synthBtn = document.getElementById("switchLofiSourceBtn");
  const spBtn = document.getElementById("switchSpotifySourceBtn");
  const isSpotifyMode = state.spotify.mode === "spotify_embed";

  synthBtn.classList.toggle("bg-amber-500/25", !isSpotifyMode);
  synthBtn.classList.toggle("text-amber-200", !isSpotifyMode);
  spBtn.classList.toggle("bg-[#1DB954]/25", isSpotifyMode);
  spBtn.classList.toggle("text-[#4ade80]", isSpotifyMode);

  if (isSpotifyMode) {
    badgeEl.textContent = "SPOTIFY LINK";
    badgeEl.className = "px-1.5 py-0.5 rounded text-[9px] font-mono-tech font-extrabold uppercase tracking-wider bg-[#1DB954]/25 text-[#4ade80] border border-[#1DB954]/45";
    titleEl.textContent = state.spotify.embedTitle || "Spotify Study Playlist";
    artistEl.textContent = "Spotify Mini Player • Active";
    coverImg.src = state.spotify.embedCover || generateStationCoverDataUrl(LOFI_STATIONS[0]);
    curTime.textContent = "PLAY";
    durTime.textContent = "SPOTIFY";
    scrubber.value = 50;
  } else if (state.spotify.mode === "local_mp3" && localTrackName) {
    badgeEl.textContent = "LOCAL MP3";
    badgeEl.className = "px-1.5 py-0.5 rounded text-[9px] font-mono-tech font-extrabold uppercase tracking-wider bg-rose-500/25 text-rose-200 border border-rose-400/40";
    titleEl.textContent = localTrackName;
    artistEl.textContent = "Local Audio File";
    coverImg.src = generateStationCoverDataUrl(LOFI_STATIONS[state.stationIndex]);
  } else {
    const st = LOFI_STATIONS[state.stationIndex];
    badgeEl.textContent = "LOFI RADIO";
    badgeEl.className = "px-1.5 py-0.5 rounded text-[9px] font-mono-tech font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30";
    titleEl.textContent = st.title;
    artistEl.textContent = st.artist;
    coverImg.src = generateStationCoverDataUrl(st);
    curTime.textContent = playing ? "LIVE" : "0:00";
    durTime.textContent = `${st.bpm} BPM`;
    scrubber.value = playing ? 100 : 0;
  }

  playBtn.textContent = playing ? "⏸" : "▶";
  vinyl.classList.toggle("vinyl-paused", !playing);
  eq.classList.toggle("eq-paused", !playing);
}

// ---------------------------------------------------------------------------
// 6. MULTI-LAYERED STUDIO GHIBLI / LOFI GIRL STUDY ROOM & SKYLINE CANVAS
// ---------------------------------------------------------------------------
const canvas = document.getElementById("studyCanvas");
const ctx = canvas.getContext("2d");
let cw = 0, ch = 0;
let catPurrTimer = 0;
let girlNodTimer = 0;
let steamBursts = [];
let rainDrops = [];
let glassDroplets = [];
let stars = [];
let clouds = [];
let dustMotes = [];
let petals = [];
let shootingStar = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 };
let nextShootingStarTime = 4;

let interactiveZones = {
  cat: null,
  lamp: null,
  headphones: null,
  mug: null,
  notebook: null,
  laptop: null,
  clock: null
};

function resizeStudyCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cw = window.innerWidth;
  ch = window.innerHeight;
  canvas.width = cw * dpr;
  canvas.height = ch * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Rain streaks outside window
  rainDrops = Array.from({ length: 130 }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch * 0.8,
    len: 14 + Math.random() * 20,
    speed: 9 + Math.random() * 7,
    alpha: 0.14 + Math.random() * 0.22
  }));

  // Rain droplets clinging to glass pane
  glassDroplets = Array.from({ length: 36 }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch * 0.78,
    r: 1.5 + Math.random() * 2.5,
    speed: 0.15 + Math.random() * 0.45
  }));

  // Twinkling starfield
  stars = Array.from({ length: 85 }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch * 0.56,
    r: 0.7 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2,
    speed: 1.2 + Math.random() * 2.4
  }));

  // Drifting Ghibli cumulus clouds
  clouds = Array.from({ length: 6 }, (_, i) => ({
    x: (cw / 5) * i + Math.random() * 80,
    y: ch * (0.14 + (i % 3) * 0.08),
    scale: 0.75 + Math.random() * 0.65,
    speed: 4 + Math.random() * 5
  }));

  // Floating warm dust motes inside lamp cone
  dustMotes = Array.from({ length: 28 }, () => ({
    x: cw * (0.36 + Math.random() * 0.25),
    y: ch * (0.45 + Math.random() * 0.34),
    r: 1 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    driftX: (Math.random() - 0.5) * 0.25,
    driftY: -0.15 - Math.random() * 0.25
  }));

  // Drifting sakura petals
  petals = Array.from({ length: 34 }, () => ({
    x: Math.random() * cw,
    y: Math.random() * ch * 0.8,
    size: 3 + Math.random() * 3.5,
    phase: Math.random() * Math.PI * 2,
    speedX: -0.6 - Math.random() * 0.7,
    speedY: 0.45 + Math.random() * 0.65
  }));
}

canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const hit = (box) => box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  const isHoveringInteractive = Object.values(interactiveZones).some(hit);
  canvas.style.cursor = isHoveringInteractive ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;

  // Fingers are less precise than a mouse, so give touch taps a little extra room around each object.
  const pad = window.matchMedia("(pointer: coarse)").matches ? 12 : 0;
  const hit = (box) => box && x >= box.x - pad && x <= box.x + box.w + pad && y >= box.y - pad && y <= box.y + box.h + pad;

  if (hit(interactiveZones.cat)) {
    catPurrTimer = 95;
    showToast("🐱 Purrr... Your ginger cat loves the study vibes!");
  } else if (hit(interactiveZones.lamp)) {
    state.lampOn = !state.lampOn;
    saveState();
    showToast(state.lampOn ? "💡 Warm desk lamp turned ON" : "🌙 Cozy ambient night mode");
  } else if (hit(interactiveZones.headphones)) {
    state.stationIndex = (state.stationIndex + 1) % LOFI_STATIONS.length;
    saveState();
    if (isLofiPlaying) startLofiSynth();
    else updateNowPlayingBarUI(false);
    showToast(`🎧 Switched station: ${LOFI_STATIONS[state.stationIndex].title}`);
  } else if (hit(interactiveZones.mug)) {
    for (let i = 0; i < 10; i++) {
      steamBursts.push({
        x: interactiveZones.mug.x + 14 + (Math.random() - 0.5) * 14,
        y: interactiveZones.mug.y,
        life: 1,
        phase: Math.random() * 6
      });
    }
    showToast("☕ Warm tea steam rises...");
  } else if (hit(interactiveZones.notebook)) {
    girlNodTimer = 60;
    openToolsModal();
  } else if (hit(interactiveZones.laptop)) {
    renderSpotifyHub();
    openModal("spotifyHubModal");
  } else if (hit(interactiveZones.clock)) {
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    showToast(`🕰️ Local Study Time: ${nowStr} — Stay in flow!`);
  }
});

function drawGhibliCloud(cx, cy, scale, fillMain, fillHighlight) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Cloud body puffs
  ctx.fillStyle = fillMain;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(24, -6, 32, 0, Math.PI * 2);
  ctx.arc(54, -2, 28, 0, Math.PI * 2);
  ctx.arc(78, 6, 20, 0, Math.PI * 2);
  ctx.arc(-22, 6, 20, 0, Math.PI * 2);
  ctx.fill();

  // Warm rim highlight along lower/upper edge
  ctx.fillStyle = fillHighlight;
  ctx.beginPath();
  ctx.arc(22, -10, 24, Math.PI * 1.05, Math.PI * 1.9);
  ctx.arc(52, -6, 21, Math.PI * 1.05, Math.PI * 1.9);
  ctx.fill();

  ctx.restore();
}

function drawStudyRoom(nowMs) {
  const t = nowMs * 0.001;
  const deskY = ch * 0.80;
  const isRaining = state.vibe === "rainy" || asmrState.rain.active;

  // =========================================================================
  // LAYER 1: MULTI-STOP ATMOSPHERIC SKY & HORIZON GLOW
  // =========================================================================
  const skyGrad = ctx.createLinearGradient(0, 0, 0, deskY);
  if (state.vibe === "ghibli") {
    skyGrad.addColorStop(0, "#181535");
    skyGrad.addColorStop(0.38, "#4c285e");
    skyGrad.addColorStop(0.72, "#b84a62");
    skyGrad.addColorStop(1, "#f59e0b");
  } else if (state.vibe === "rainy") {
    skyGrad.addColorStop(0, "#070b14");
    skyGrad.addColorStop(0.55, "#0f1c2e");
    skyGrad.addColorStop(1, "#1e324a");
  } else if (state.vibe === "sakura") {
    skyGrad.addColorStop(0, "#140e29");
    skyGrad.addColorStop(0.5, "#331b47");
    skyGrad.addColorStop(0.85, "#6b2b59");
    skyGrad.addColorStop(1, "#be5a7a");
  } else {
    // Evening Desk
    skyGrad.addColorStop(0, "#0e0c21");
    skyGrad.addColorStop(0.48, "#20183b");
    skyGrad.addColorStop(0.82, "#3b234a");
    skyGrad.addColorStop(1, "#69354c");
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, cw, ch);

  // Soft radial horizon aura
  const horizonGlow = ctx.createRadialGradient(cw * 0.34, deskY * 0.88, 10, cw * 0.34, deskY * 0.88, cw * 0.55);
  if (state.vibe === "ghibli") {
    horizonGlow.addColorStop(0, "rgba(253, 224, 71, 0.38)");
    horizonGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
  } else if (state.vibe === "sakura") {
    horizonGlow.addColorStop(0, "rgba(244, 114, 182, 0.25)");
    horizonGlow.addColorStop(1, "rgba(244, 114, 182, 0)");
  } else {
    horizonGlow.addColorStop(0, "rgba(251, 146, 60, 0.22)");
    horizonGlow.addColorStop(1, "rgba(251, 146, 60, 0)");
  }
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 0, cw, deskY);

  // =========================================================================
  // LAYER 2: TWINKLING STARS, SHOOTING STAR & CRESCENT MOON
  // =========================================================================
  if (state.vibe !== "rainy") {
    const starOpacityScale = state.vibe === "ghibli" ? 0.45 : 0.9;
    stars.forEach((s) => {
      const alpha = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase))) * starOpacityScale;
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Periodic gentle shooting star
    if (!shootingStar.active && t > nextShootingStarTime) {
      shootingStar = {
        active: true,
        x: cw * (0.2 + Math.random() * 0.5),
        y: ch * (0.06 + Math.random() * 0.16),
        vx: -340 - Math.random() * 140,
        vy: 140 + Math.random() * 70,
        life: 1.0
      };
      nextShootingStarTime = t + 11 + Math.random() * 10;
    }
    if (shootingStar.active) {
      ctx.save();
      const tailX = shootingStar.x - shootingStar.vx * 0.14;
      const tailY = shootingStar.y - shootingStar.vy * 0.14;
      const sg = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
      sg.addColorStop(0, `rgba(254, 249, 195, ${shootingStar.life})`);
      sg.addColorStop(1, "rgba(254, 249, 195, 0)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.restore();

      shootingStar.x += shootingStar.vx * 0.016;
      shootingStar.y += shootingStar.vy * 0.016;
      shootingStar.life -= 0.024;
      if (shootingStar.life <= 0) shootingStar.active = false;
    }
  }

  // Crescent Moon with Soft Halo
  const moonX = cw * 0.27;
  const moonY = ch * 0.17;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 72);
  moonHalo.addColorStop(0, "rgba(254, 243, 199, 0.45)");
  moonHalo.addColorStop(0.45, "rgba(253, 224, 130, 0.12)");
  moonHalo.addColorStop(1, "rgba(253, 224, 130, 0)");
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.fillStyle = "rgba(254, 249, 215, 0.94)";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 21, 0, Math.PI * 2);
  ctx.fill();
  // Crescent shadow cutout matching upper sky color
  ctx.fillStyle = state.vibe === "rainy" ? "#09111f" : state.vibe === "ghibli" ? "#261b42" : "#15112b";
  ctx.beginPath();
  ctx.arc(moonX + 8, moonY - 5, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // =========================================================================
  // LAYER 3: DRIFTING VOLUMETRIC GHIBLI CLOUDS
  // =========================================================================
  const cloudMainColor =
    state.vibe === "ghibli"
      ? "rgba(253, 186, 116, 0.28)"
      : state.vibe === "sakura"
      ? "rgba(244, 114, 182, 0.18)"
      : state.vibe === "rainy"
      ? "rgba(30, 41, 59, 0.55)"
      : "rgba(99, 71, 138, 0.24)";
  const cloudHiColor =
    state.vibe === "ghibli"
      ? "rgba(254, 240, 138, 0.34)"
      : state.vibe === "rainy"
      ? "rgba(71, 85, 105, 0.25)"
      : "rgba(253, 224, 171, 0.16)";

  clouds.forEach((cl) => {
    cl.x += cl.speed * 0.016;
    if (cl.x > cw + 140) cl.x = -140;
    drawGhibliCloud(cl.x, cl.y, cl.scale, cloudMainColor, cloudHiColor);
  });

  // =========================================================================
  // LAYER 4: 3-TIER PARALLAX CITY SKYLINE + ELEVATED NIGHT TRAIN
  // =========================================================================
  // Tier A: Far Misty Horizon Buildings & Radio Spires
  ctx.fillStyle = state.vibe === "ghibli" ? "#2d1d42" : "#121024";
  const farStep = 110;
  for (let i = 0; i < Math.ceil(cw / farStep) + 1; i++) {
    const fx = i * farStep - 20;
    const fh = 135 + ((i * 67) % 140);
    ctx.fillRect(fx, deskY - fh, 104, fh);

    // Tall radio spire with blinking red beacon on every 3rd tower
    if (i % 3 === 1) {
      ctx.fillRect(fx + 48, deskY - fh - 28, 3, 28);
      const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.5 + i));
      ctx.fillStyle = `rgba(248, 113, 113, ${blink.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx + 49.5, deskY - fh - 30, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.vibe === "ghibli" ? "#2d1d42" : "#121024";
    }
  }

  // Elevated Viaduct Bridge & Passing Illuminated Commuter Train
  const bridgeY = deskY - 92;
  ctx.fillStyle = "#0e0c1a";
  ctx.fillRect(0, bridgeY, cw, 8);
  for (let px = 40; px < cw; px += 140) {
    ctx.fillRect(px, bridgeY + 8, 10, 92);
  }

  const trainCycle = (t * 68) % (cw + 480);
  const trainX = trainCycle - 240;
  for (let car = 0; car < 4; car++) {
    const cx = trainX + car * 54;
    ctx.fillStyle = "#1e1b2e";
    ctx.fillRect(cx, bridgeY - 12, 50, 11);
    ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
    for (let w = 0; w < 4; w++) {
      ctx.fillRect(cx + 5 + w * 11, bridgeY - 9, 7, 5);
    }
  }

  // Tier B: Midground Detailed Rooftops, Pitched Gables & Warm Lit Windows
  const midStep = 96;
  for (let i = 0; i < Math.ceil(cw / midStep) + 1; i++) {
    const bx = i * midStep;
    const bh = 88 + ((i * 47) % 125);
    const topY = deskY - bh;

    ctx.fillStyle = "#161326";
    ctx.fillRect(bx, topY, 90, bh);

    // Pitched Ghibli-style roof or rooftop water tank
    if (i % 2 === 0) {
      ctx.fillStyle = "#1e1933";
      ctx.beginPath();
      ctx.moveTo(bx - 4, topY);
      ctx.lineTo(bx + 45, topY - 20);
      ctx.lineTo(bx + 94, topY);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#1c1830";
      ctx.fillRect(bx + 14, topY - 14, 20, 14);
      ctx.fillRect(bx + 54, topY - 8, 16, 8);
    }

    // Warm glowing apartment windows
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const hash = (i * 13 + row * 7 + col * 3) % 5;
        if (hash === 0 || hash === 2) {
          const wx = bx + 14 + col * 24;
          const wy = topY + 16 + row * 26;
          if (wy < deskY - 22) {
            const isCoolTv = hash === 2 && (i + row) % 3 === 0;
            ctx.fillStyle = isCoolTv ? "rgba(125, 211, 252, 0.28)" : "rgba(253, 224, 130, 0.34)";
            ctx.fillRect(wx, wy, 11, 15);
          }
        }
      }
    }
  }

  // Tier C: Foreground Cozy Street-Level Silhouettes & Vertical Neon Cafe Sign
  ctx.fillStyle = "#0d0b17";
  ctx.fillRect(0, deskY - 46, cw, 46);

  // Vertical Glowing Cafe / Lofi Sign outside right-center window
  const signX = cw * 0.66;
  const signY = deskY - 165;
  ctx.save();
  ctx.shadowColor = "#fb7185";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "rgba(30, 16, 36, 0.88)";
  ctx.strokeStyle = "rgba(251, 113, 133, 0.75)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(signX, signY, 22, 66, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fecdd3";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("珈", signX + 11, signY + 20);
  ctx.fillText("琲", signX + 11, signY + 38);
  ctx.fillText("館", signX + 11, signY + 56);
  ctx.restore();

  // Atmospheric Horizon Mist Gradient bridging city and window
  const mistGrad = ctx.createLinearGradient(0, deskY - 75, 0, deskY);
  mistGrad.addColorStop(0, "rgba(18, 15, 28, 0)");
  mistGrad.addColorStop(1, "rgba(18, 15, 28, 0.55)");
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, deskY - 75, cw, 75);

  // =========================================================================
  // LAYER 5: WEATHER PARTICLES (RAIN + GLASS DROPLETS + SAKURA PETALS)
  // =========================================================================
  if (isRaining) {
    // Diagonal falling rain outside
    ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    rainDrops.forEach((d) => {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4.5, d.y + d.len);
      d.y += d.speed;
      d.x -= 1.8;
      if (d.y > deskY) {
        d.y = -15;
        d.x = Math.random() * cw;
      }
    });
    ctx.stroke();

    // Water droplets clinging & slowly sliding down window glass
    glassDroplets.forEach((g) => {
      g.y += g.speed;
      if (g.y > deskY - 18) {
        g.y = 26;
        g.x = Math.random() * cw;
      }
      ctx.fillStyle = "rgba(224, 242, 254, 0.25)";
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (state.vibe === "sakura") {
    petals.forEach((p) => {
      p.x += p.speedX + Math.sin(t * 2 + p.phase) * 0.4;
      p.y += p.speedY;
      if (p.y > deskY) {
        p.y = -10;
        p.x = Math.random() * cw;
      }
      if (p.x < -10) p.x = cw + 10;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(t * 1.5 + p.phase);
      ctx.fillStyle = "rgba(251, 207, 232, 0.78)";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Subtle diagonal window glass sheen
  const glassSheen = ctx.createLinearGradient(0, 0, cw * 0.65, deskY);
  glassSheen.addColorStop(0, "rgba(255, 255, 255, 0.04)");
  glassSheen.addColorStop(0.5, "rgba(255, 255, 255, 0.01)");
  glassSheen.addColorStop(1, "rgba(255, 255, 255, 0.03)");
  ctx.fillStyle = glassSheen;
  ctx.fillRect(0, 0, cw, deskY);

  // =========================================================================
  // LAYER 6: INDOOR ROOM ARCHITECTURE, FAIRY LIGHTS, CLOCK & BOOKSHELF
  // =========================================================================
  // Left Wall Framing Panel & Warm Interior Wall
  const leftWallW = Math.max(155, cw * 0.16);
  const wallGrad = ctx.createLinearGradient(0, 0, leftWallW, deskY);
  wallGrad.addColorStop(0, "#1c1418");
  wallGrad.addColorStop(1, "#2a1d21");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, leftWallW, deskY);

  // Subtle vertical wallpaper stripes on left wall
  ctx.fillStyle = "rgba(253, 224, 171, 0.025)";
  for (let sx = 12; sx < leftWallW; sx += 22) {
    ctx.fillRect(sx, 0, 6, deskY);
  }

  // Right Wall Framing Column
  const rightWallW = Math.max(36, cw * 0.04);
  ctx.fillStyle = "#1c1418";
  ctx.fillRect(cw - rightWallW, 0, rightWallW, deskY);

  // Wooden Window Frame & Mullions
  ctx.fillStyle = "#261914";
  ctx.fillRect(0, 0, cw, 24);
  ctx.fillRect(leftWallW - 8, 0, 14, deskY);
  ctx.fillRect(cw - rightWallW - 6, 0, 14, deskY);
  ctx.fillRect(cw * 0.51, 0, 14, deskY);

  // Windowsill ledge with bevel highlight
  ctx.fillStyle = "#2e1f19";
  ctx.fillRect(leftWallW - 8, deskY - 16, cw - leftWallW - rightWallW + 16, 18);
  ctx.fillStyle = "rgba(253, 224, 171, 0.14)";
  ctx.fillRect(leftWallW - 8, deskY - 16, cw - leftWallW - rightWallW + 16, 2);

  // Draped Warm Fairy String Lights across the Window
  const fairyStartX = leftWallW + 6;
  const fairyEndX = cw - rightWallW - 6;
  const midX = (fairyStartX + fairyEndX) * 0.5;
  ctx.strokeStyle = "rgba(41, 28, 22, 0.85)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(fairyStartX, 24);
  ctx.quadraticCurveTo((fairyStartX + midX) * 0.5, 62, midX, 26);
  ctx.quadraticCurveTo((midX + fairyEndX) * 0.5, 62, fairyEndX, 24);
  ctx.stroke();

  const bulbCount = 16;
  for (let b = 1; b < bulbCount; b++) {
    const u = b / bulbCount;
    const bx = fairyStartX + (fairyEndX - fairyStartX) * u;
    const arch = u < 0.5 ? Math.sin(u * 2 * Math.PI) * 20 : Math.sin((u - 0.5) * 2 * Math.PI) * 20;
    const by = 25 + arch;
    const pulse = 0.65 + 0.35 * Math.sin(t * 2.4 + b * 0.9);

    ctx.fillStyle = `rgba(253, 224, 130, ${(0.22 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(254, 243, 199, ${(0.85 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Live Working Analog Wall Clock on Left Wall (Clickable!)
  const clockX = leftWallW * 0.5;
  const clockY = ch * 0.19;
  interactiveZones.clock = { x: clockX - 24, y: clockY - 24, w: 48, h: 48 };

  ctx.save();
  ctx.fillStyle = "#3b261d";
  ctx.beginPath();
  ctx.arc(clockX, clockY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(clockX, clockY, 17, 0, Math.PI * 2);
  ctx.fill();

  const realNow = new Date();
  const secAngle = (realNow.getSeconds() / 60) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (realNow.getMinutes() / 60) * Math.PI * 2 - Math.PI / 2;
  const hrAngle = (((realNow.getHours() % 12) + realNow.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = "#291811";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(clockX, clockY);
  ctx.lineTo(clockX + Math.cos(hrAngle) * 9, clockY + Math.sin(hrAngle) * 9);
  ctx.moveTo(clockX, clockY);
  ctx.lineTo(clockX + Math.cos(minAngle) * 13, clockY + Math.sin(minAngle) * 13);
  ctx.stroke();

  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(clockX, clockY);
  ctx.lineTo(clockX + Math.cos(secAngle) * 14, clockY + Math.sin(secAngle) * 14);
  ctx.stroke();
  ctx.restore();

  // Double-Tier Bookshelf & Trailing Plant on Left Wall
  const shelfX = 16;
  const shelfW = leftWallW - 32;
  const shelf1Y = ch * 0.34;
  const shelf2Y = ch * 0.48;
  const bookColors = ["#b91c1c", "#047857", "#d97706", "#1d4ed8", "#7c3aed", "#be185d"];

  [shelf1Y, shelf2Y].forEach((sy, tier) => {
    ctx.fillStyle = "#36231c";
    ctx.fillRect(shelfX, sy, shelfW, 10);
    const count = Math.max(4, Math.floor((shelfW - 16) / 16));
    for (let b = 0; b < count; b++) {
      ctx.fillStyle = bookColors[(b + tier * 2) % bookColors.length];
      const bh = 32 + ((b * 7 + tier * 5) % 10);
      ctx.fillRect(shelfX + 8 + b * 15, sy - bh, 12, bh);
    }
  });

  // Trailing Potted Plant on Upper Shelf
  const plantX = shelfX + shelfW - 22;
  ctx.fillStyle = "#c2410c";
  ctx.beginPath();
  ctx.moveTo(plantX - 10, shelf1Y - 18);
  ctx.lineTo(plantX + 10, shelf1Y - 18);
  ctx.lineTo(plantX + 7, shelf1Y);
  ctx.lineTo(plantX - 7, shelf1Y);
  ctx.closePath();
  ctx.fill();

  const sway = Math.sin(t * 1.6) * 3;
  ctx.fillStyle = "#15803d";
  for (let v = 0; v < 5; v++) {
    ctx.beginPath();
    ctx.ellipse(plantX + (v - 2) * 5 + sway * 0.5, shelf1Y - 22 - (v % 2) * 5, 8, 4.5, (v - 2) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Trailing vine hanging down
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(plantX + 6, shelf1Y - 14);
  ctx.quadraticCurveTo(plantX + 14 + sway, shelf1Y + 12, plantX + 8 + sway, shelf1Y + 34);
  ctx.stroke();

  // =========================================================================
  // LAYER 7: SLEEPING GINGER TABBY CAT ON WINDOWSILL (RIGHT-CENTER)
  // =========================================================================
  const catX = cw * 0.58;
  const catY = deskY - 16;
  interactiveZones.cat = { x: catX - 44, y: catY - 38, w: 88, h: 40 };

  ctx.save();
  const tailWag = Math.sin(t * (catPurrTimer > 0 ? 7 : 2.1)) * 7;
  ctx.strokeStyle = "#ea580c";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(catX + 30, catY - 8);
  ctx.quadraticCurveTo(catX + 48, catY - 18 + tailWag, catX + 42, catY - 32 + tailWag);
  ctx.stroke();

  // Breathing ginger body
  const breath = Math.sin(t * 2.4) * 1.1;
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.ellipse(catX, catY - 14, 34, 16 + breath, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tabby stripes
  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(catX - 6, catY - 26);
  ctx.lineTo(catX - 4, catY - 17);
  ctx.moveTo(catX + 5, catY - 27);
  ctx.lineTo(catX + 6, catY - 17);
  ctx.stroke();

  // Cat Head & Ears
  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.arc(catX - 24, catY - 18, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(catX - 34, catY - 27);
  ctx.lineTo(catX - 31, catY - 40);
  ctx.lineTo(catX - 23, catY - 30);
  ctx.moveTo(catX - 22, catY - 30);
  ctx.lineTo(catX - 15, catY - 40);
  ctx.lineTo(catX - 12, catY - 27);
  ctx.fill();

  // Closed sleeping eyes
  ctx.strokeStyle = "#431407";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(catX - 28, catY - 18, 3, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  if (catPurrTimer > 0) {
    catPurrTimer--;
    ctx.fillStyle = "#fb7185";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("♥", catX - 28, catY - 44 - (95 - catPurrTimer) * 0.25);
  }
  ctx.restore();

  // =========================================================================
  // LAYER 8: WOODEN STUDY DESK, COPPER LAMP & FLOATING DUST MOTES
  // =========================================================================
  const deskGrad = ctx.createLinearGradient(0, deskY, 0, ch);
  deskGrad.addColorStop(0, "#422a20");
  deskGrad.addColorStop(0.18, "#291913");
  deskGrad.addColorStop(1, "#120c0a");
  ctx.fillStyle = deskGrad;
  ctx.fillRect(0, deskY, cw, ch - deskY);

  // Subtle desk surface edge highlight
  ctx.fillStyle = "rgba(253, 224, 171, 0.12)";
  ctx.fillRect(0, deskY, cw, 2);

  // Copper Desk Lamp & Volumetric Cone Light
  const lampX = cw * 0.44;
  const lampY = deskY + 8;
  interactiveZones.lamp = { x: lampX - 30, y: lampY - 150, w: 74, h: 150 };

  if (state.lampOn) {
    const cone = ctx.createRadialGradient(lampX + 24, lampY - 95, 8, lampX + 45, lampY - 5, 270);
    cone.addColorStop(0, "rgba(253, 224, 130, 0.46)");
    cone.addColorStop(0.55, "rgba(251, 191, 36, 0.14)");
    cone.addColorStop(1, "rgba(253, 224, 130, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lampX + 10, lampY - 105);
    ctx.lineTo(lampX + 220, lampY + 38);
    ctx.lineTo(lampX - 85, lampY + 38);
    ctx.closePath();
    ctx.fill();

    // Floating golden dust motes inside the warm lamp light
    dustMotes.forEach((m) => {
      m.x += m.driftX + Math.sin(t + m.phase) * 0.18;
      m.y += m.driftY;
      if (m.y < lampY - 110) {
        m.y = lampY + 10;
        m.x = lampX + (Math.random() - 0.3) * 140;
      }
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + m.phase));
      ctx.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Lamp Base & Articulated Arm
  ctx.fillStyle = "#9a3412";
  ctx.fillRect(lampX - 18, lampY - 8, 36, 8);
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY - 8);
  ctx.lineTo(lampX - 10, lampY - 75);
  ctx.lineTo(lampX + 22, lampY - 110);
  ctx.stroke();

  // Lamp Shade + Blue Flower Sticky Note
  ctx.fillStyle = "#c2410c";
  ctx.beginPath();
  ctx.moveTo(lampX + 6, lampY - 118);
  ctx.lineTo(lampX + 40, lampY - 100);
  ctx.lineTo(lampX + 28, lampY - 86);
  ctx.lineTo(lampX - 2, lampY - 102);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.fillRect(lampX + 10, lampY - 106, 10, 10);

  // =========================================================================
  // LAYER 9: UNLOCKED DESK PROPS & GLOWING LAPTOP
  // =========================================================================
  if (state.equippedRoom.includes("matcha")) {
    const mx = cw * 0.50;
    const my = deskY + 14;
    interactiveZones.mug = { x: mx - 14, y: my - 30, w: 32, h: 32 };
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(mx - 10, my - 24, 20, 24);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(mx - 8, my - 20, 16, 18);

    // Continuous subtle steam curls rising from warm mug
    for (let s = 0; s < 2; s++) {
      const syOffset = ((t * 18 + s * 14) % 28);
      const sxOffset = Math.sin(t * 2.5 + s * 2) * 3.5;
      const sAlpha = (1 - syOffset / 28) * 0.35;
      ctx.strokeStyle = `rgba(255, 255, 255, ${sAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx + sxOffset, my - 28 - syOffset, 3, 0, Math.PI);
      ctx.stroke();
    }
  }

  if (state.equippedRoom.includes("lava")) {
    const lx = cw * 0.38;
    const ly = deskY + 10;
    ctx.save();
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(lx, ly - 32, 10, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state.equippedRoom.includes("walkman")) {
    const wx = cw * 0.62;
    const wy = deskY + 16;
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(wx, wy - 12, 26, 14);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(wx + 4, wy - 9, 18, 6);
  }

  if (state.equippedRoom.includes("orb")) {
    const ox = cw * 0.34;
    const oy = deskY - 58 + Math.sin(t * 2) * 5;
    ctx.save();
    ctx.shadowColor = "#c084fc";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#a855f7";
    ctx.beginPath();
    ctx.arc(ox, oy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // LAYER 10: ILLUSTRATED LOFI GIRL CHARACTER + GLOWING LAPTOP (FOREGROUND)
  // =========================================================================
  const gx = Math.min(cw - 140, Math.max(cw * 0.73, 460));
  const gy = deskY + 20;
  const outfit = OUTFITS.find((o) => o.id === state.outfit) || OUTFITS[0];
  const hp = HEADPHONES.find((h) => h.id === state.headphones) || HEADPHONES[0];

  const beatActive = isLofiPlaying || state.spotify.mode === "spotify_embed" || state.spotify.mode === "local_mp3";
  const bobY = beatActive ? Math.sin(t * 7.8) * 3.2 : Math.sin(t * 2) * 1.2;
  const nodExtra = girlNodTimer > 0 ? Math.sin(girlNodTimer * 0.4) * 4 : 0;
  if (girlNodTimer > 0) girlNodTimer--;

  ctx.save();
  ctx.translate(gx, gy);

  // Glowing Open Laptop on the left of her notebook (Clickable to open Spotify/Music Hub!)
  interactiveZones.laptop = { x: gx - 210, y: gy - 54, w: 68, h: 56 };
  ctx.save();
  // Laptop screen glow
  const screenGlow = ctx.createRadialGradient(-168, -28, 4, -155, -24, 85);
  screenGlow.addColorStop(0, "rgba(125, 211, 252, 0.32)");
  screenGlow.addColorStop(1, "rgba(125, 211, 252, 0)");
  ctx.fillStyle = screenGlow;
  ctx.beginPath();
  ctx.arc(-155, -24, 85, 0, Math.PI * 2);
  ctx.fill();

  // Laptop Lid & Screen
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.moveTo(-195, -2);
  ctx.lineTo(-205, -48);
  ctx.lineTo(-152, -44);
  ctx.lineTo(-145, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.moveTo(-192, -5);
  ctx.lineTo(-201, -44);
  ctx.lineTo(-155, -40);
  ctx.lineTo(-149, -1);
  ctx.closePath();
  ctx.fill();

  // Tiny UI lines on laptop screen
  ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
  ctx.fillRect(-194, -36, 28, 3);
  ctx.fillRect(-192, -28, 34, 3);
  ctx.fillRect(-190, -20, 22, 3);
  ctx.restore();

  // Open Study Notebook on Desk in front of her (Clickable!)
  interactiveZones.notebook = { x: gx - 135, y: gy - 16, w: 95, h: 32 };
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.moveTo(-130, 6);
  ctx.lineTo(-50, 12);
  ctx.lineTo(-42, -6);
  ctx.lineTo(-118, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Torso & Cozy Sweater
  ctx.fillStyle = outfit.sweater;
  ctx.beginPath();
  ctx.moveTo(-48, 35);
  ctx.quadraticCurveTo(-52, -45 + bobY * 0.4, -10, -58 + bobY * 0.4);
  ctx.quadraticCurveTo(38, -52 + bobY * 0.4, 48, 35);
  ctx.closePath();
  ctx.fill();

  // Writing Arm & Hand with Pencil
  const writeX = -75 + Math.sin(t * 6) * 5;
  ctx.strokeStyle = outfit.sweater;
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-25, -24 + bobY * 0.4);
  ctx.quadraticCurveTo(-55, -2, writeX, -2);
  ctx.stroke();

  // Pencil
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(writeX, -2);
  ctx.lineTo(writeX - 14, -12);
  ctx.stroke();

  // Warm Scarf
  ctx.fillStyle = outfit.scarf;
  ctx.beginPath();
  ctx.ellipse(-8, -56 + bobY * 0.5, 28, 12, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Head Group (with BPM head-bob!)
  ctx.save();
  ctx.translate(-12, -96 + bobY + nodExtra);

  // Back Hair (Ponytail / Bun / Waves / Half-Up Clips)
  ctx.fillStyle = "#3b2316";
  if (state.hair === "ponytail") {
    ctx.beginPath();
    ctx.ellipse(34, -14, 18, 28, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.hair === "bun") {
    ctx.beginPath();
    ctx.arc(28, -24, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.hair === "waves") {
    ctx.beginPath();
    ctx.ellipse(24, 8, 22, 36, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.hair === "clips") {
    ctx.beginPath();
    ctx.ellipse(22, 4, 20, 32, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(10, -14, 8, 3);
  }

  // Face Profile (Three-quarter view facing left toward desk)
  ctx.fillStyle = "#fcd5b5";
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  // Soft Cheek Blush
  ctx.fillStyle = "rgba(251, 113, 133, 0.38)";
  ctx.beginPath();
  ctx.ellipse(-14, 6, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Anime Eye (with periodic blink)
  const isBlinking = Math.sin(t * 1.7) > 0.97;
  ctx.strokeStyle = "#291811";
  ctx.fillStyle = "#291811";
  ctx.lineWidth = 2.2;
  if (isBlinking) {
    ctx.beginPath();
    ctx.moveTo(-21, -2);
    ctx.lineTo(-12, -2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-16, -2, 3.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-17, -3.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional Study Glasses
  if (state.glasses !== "none") {
    ctx.strokeStyle = state.glasses === "gold" ? "#fbbf24" : "#78350f";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-16, -2, 7.5, 0, Math.PI * 2);
    ctx.moveTo(-8.5, -2);
    ctx.lineTo(4, -4);
    ctx.stroke();
  }

  // Hair Crown & Bangs
  ctx.fillStyle = "#4a2c1d";
  ctx.beginPath();
  ctx.arc(2, -4, 28, -Math.PI * 0.92, Math.PI * 0.25);
  ctx.quadraticCurveTo(-8, -10, -25, -4);
  ctx.closePath();
  ctx.fill();

  // Warm rim-light highlight on hair from desk lamp
  if (state.lampOn) {
    ctx.strokeStyle = "rgba(253, 224, 130, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, -4, 27, -Math.PI * 0.85, -Math.PI * 0.35);
    ctx.stroke();
  }

  // LOFI Headphones (Clickable!)
  interactiveZones.headphones = { x: gx - 16, y: gy - 118, w: 32, h: 32 };
  ctx.strokeStyle = hp.band;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(2, -4, 27, -Math.PI * 0.65, -Math.PI * 0.1);
  ctx.stroke();

  ctx.fillStyle = hp.cup;
  ctx.beginPath();
  ctx.arc(6, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hp.band;
  ctx.beginPath();
  ctx.arc(6, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // End Head
  ctx.restore(); // End Girl

  // Interactive Steam Bursts
  for (let i = steamBursts.length - 1; i >= 0; i--) {
    const sb = steamBursts[i];
    ctx.fillStyle = `rgba(255,255,255,${sb.life * 0.45})`;
    ctx.beginPath();
    ctx.arc(sb.x + Math.sin(t * 4 + sb.phase) * 3, sb.y, 5, 0, Math.PI * 2);
    ctx.fill();
    sb.y -= 0.9;
    sb.life -= 0.02;
    if (sb.life <= 0) steamBursts.splice(i, 1);
  }

  requestAnimationFrame(drawStudyRoom);
}

// ---------------------------------------------------------------------------
// 7. POMODORO TIMER, RPG PROGRESSION & TOOLKIT WIRING
// ---------------------------------------------------------------------------
let timerSecs = 1500;
let totalTimerSecs = 1500;
let timerRunning = false;
let timerInterval = null;
let bossIndex = 0;

function updateTimerDisplay() {
  const m = Math.floor(timerSecs / 60);
  const s = timerSecs % 60;
  document.getElementById("timerDisplay").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const pct = totalTimerSecs > 0 ? timerSecs / totalTimerSecs : 0;
  document.getElementById("timerRing").style.strokeDashoffset = 376.99 * (1 - pct);
  document.getElementById("bossHpBar").style.width = `${Math.round(pct * 100)}%`;
}

function grantRewards(xp, gold, reason) {
  state.xp += xp;
  state.gold += gold;
  while (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level++;
    showToast(`🎉 LEVEL UP! You reached Level ${state.level}!`);
  }
  saveState();
  updateHud();
  if (reason) showToast(`${reason} (+${xp} XP, +${gold} GP)`);
}

function updateHud() {
  const next = state.level * 100;
  document.getElementById("hudLevel").textContent = state.level;
  document.getElementById("hudXp").textContent = state.xp;
  document.getElementById("hudXpNext").textContent = next;
  document.getElementById("hudXpBar").style.width = `${Math.min(100, Math.round((state.xp / next) * 100))}%`;
  document.getElementById("hudGold").textContent = state.gold;
}

function renderSpotifyHub() {
  const savedSection = document.getElementById("savedSpotifyLinksSection");
  const savedGrid = document.getElementById("savedSpotifyLinksGrid");
  const savedList = state.spotify.savedLinks || [];

  if (savedList.length > 0) {
    savedSection.classList.remove("hidden");
    savedGrid.innerHTML = "";
    savedList.forEach((item) => {
      const card = document.createElement("button");
      const isCurrent = state.spotify.embedUrl === item.url && state.spotify.mode === "spotify_embed";
      card.className = `p-2.5 rounded-2xl border flex items-center gap-3 text-left transition ${
        isCurrent
          ? "bg-[#1DB954]/20 border-[#1DB954]/60"
          : "bg-black/50 hover:bg-[#1DB954]/15 border-amber-200/15 hover:border-[#1DB954]/50"
      }`;
      const coverSrc = item.cover || generateStationCoverDataUrl(LOFI_STATIONS[0]);
      card.innerHTML = `
        <img src="${coverSrc}" alt="" class="w-11 h-11 rounded-xl object-cover shrink-0 bg-stone-800" />
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-amber-50 truncate">${escapeHtml(item.title)}</div>
          <div class="text-[10px] text-[#4ade80] truncate">Saved Spotify Link</div>
        </div>
      `;
      card.addEventListener("click", () => {
        activateSpotifyEmbed(item.url, item.title, true);
        closeModal("spotifyHubModal");
      });
      savedGrid.appendChild(card);
    });
  } else {
    savedSection.classList.add("hidden");
  }

  const grid = document.getElementById("curatedSpotifyGrid");
  grid.innerHTML = "";
  CURATED_SPOTIFY_PLAYLISTS.forEach((pl) => {
    const card = document.createElement("button");
    card.className = "p-3 rounded-2xl bg-black/50 hover:bg-[#1DB954]/15 border border-amber-200/15 hover:border-[#1DB954]/50 flex items-center gap-3 text-left transition";
    card.innerHTML = `
      <div class="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-lg font-bold text-white shadow" style="background: linear-gradient(135deg, ${pl.fallbackColors[0]}, ${pl.fallbackColors[1]})">
        🎧
      </div>
      <div class="min-w-0">
        <div class="text-xs font-bold text-amber-50 truncate">${pl.title}</div>
        <div class="text-[11px] text-amber-200/65 truncate">${pl.subtitle}</div>
      </div>
    `;
    card.addEventListener("click", () => {
      activateSpotifyEmbed(pl.url, pl.title, true);
      closeModal("spotifyHubModal");
    });
    grid.appendChild(card);
  });

  const stList = document.getElementById("builtInStationsList");
  stList.innerHTML = "";
  LOFI_STATIONS.forEach((st, idx) => {
    const row = document.createElement("button");
    row.className = `p-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition ${
      idx === state.stationIndex && state.spotify.mode === "lofi"
        ? "bg-amber-500/20 border-amber-400/50"
        : "bg-black/45 hover:bg-white/10 border-amber-200/10"
    }`;
    row.innerHTML = `
      <div class="flex items-center gap-3 min-w-0">
        <img src="${generateStationCoverDataUrl(st)}" alt="" class="w-11 h-11 rounded-xl object-cover shrink-0" />
        <div class="min-w-0">
          <div class="text-xs font-bold text-amber-50 truncate">${st.title}</div>
          <div class="text-[11px] text-amber-200/65 truncate">${st.artist}</div>
        </div>
      </div>
      <span class="px-2.5 py-1 rounded-lg bg-amber-400 text-stone-950 font-extrabold text-[11px] shrink-0">Play</span>
    `;
    row.addEventListener("click", () => {
      state.stationIndex = idx;
      saveState();
      document.getElementById("spotifyEmbedDrawer").classList.add("hidden");
      startLofiSynth();
      closeModal("spotifyHubModal");
    });
    stList.appendChild(row);
  });
}

function renderWardrobe() {
  const outfitBox = document.getElementById("outfitOptions");
  outfitBox.innerHTML = "";
  OUTFITS.forEach((o) => {
    const active = state.outfit === o.id;
    const btn = document.createElement("button");
    btn.className = `p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition ${
      active ? "bg-rose-500/25 border-rose-400 text-amber-50" : "bg-black/45 border-white/10 text-amber-100/75 hover:bg-white/10"
    }`;
    btn.innerHTML = `
      <span class="w-5 h-5 rounded-full shrink-0 border border-white/30" style="background: linear-gradient(135deg, ${o.sweater} 55%, ${o.scarf} 55%)"></span>
      <span class="font-semibold truncate">${o.name}</span>
    `;
    btn.addEventListener("click", () => {
      state.outfit = o.id;
      saveState();
      renderWardrobe();
    });
    outfitBox.appendChild(btn);
  });

  const hairBox = document.getElementById("hairOptions");
  hairBox.innerHTML = "";
  HAIRSTYLES.forEach((h) => {
    const active = state.hair === h.id;
    const btn = document.createElement("button");
    btn.className = `p-2.5 rounded-xl border font-semibold text-left transition ${
      active ? "bg-rose-500/25 border-rose-400 text-amber-50" : "bg-black/45 border-white/10 text-amber-100/75 hover:bg-white/10"
    }`;
    btn.textContent = h.name;
    btn.addEventListener("click", () => {
      state.hair = h.id;
      saveState();
      renderWardrobe();
    });
    hairBox.appendChild(btn);
  });

  const hpBox = document.getElementById("headphoneOptions");
  hpBox.innerHTML = "";
  HEADPHONES.forEach((hp) => {
    const active = state.headphones === hp.id;
    const btn = document.createElement("button");
    btn.className = `p-2.5 rounded-xl border flex items-center gap-2 text-left transition ${
      active ? "bg-rose-500/25 border-rose-400 text-amber-50" : "bg-black/45 border-white/10 text-amber-100/75 hover:bg-white/10"
    }`;
    btn.innerHTML = `
      <span class="w-4 h-4 rounded-full shrink-0 border border-white/30" style="background: ${hp.cup}"></span>
      <span class="font-semibold truncate">${hp.name}</span>
    `;
    btn.addEventListener("click", () => {
      state.headphones = hp.id;
      saveState();
      renderWardrobe();
    });
    hpBox.appendChild(btn);
  });

  const glBox = document.getElementById("glassesOptions");
  glBox.innerHTML = "";
  GLASSES.forEach((gl) => {
    const active = state.glasses === gl.id;
    const btn = document.createElement("button");
    btn.className = `p-2 rounded-xl border font-semibold text-center transition ${
      active ? "bg-rose-500/25 border-rose-400 text-amber-50" : "bg-black/45 border-white/10 text-amber-100/75 hover:bg-white/10"
    }`;
    btn.textContent = gl.name;
    btn.addEventListener("click", () => {
      state.glasses = gl.id;
      saveState();
      renderWardrobe();
    });
    glBox.appendChild(btn);
  });
}

function renderRoomShop() {
  const grid = document.getElementById("roomShopGrid");
  grid.innerHTML = "";
  ROOM_ITEMS.forEach((item) => {
    const unlocked = state.unlockedRoom.includes(item.id);
    const equipped = state.equippedRoom.includes(item.id);
    const card = document.createElement("div");
    card.className = `p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 ${
      equipped ? "bg-amber-500/15 border-amber-400/50" : "bg-black/45 border-white/10"
    }`;
    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between">
          <span class="text-2xl">${item.icon}</span>
          <span class="text-xs font-mono-tech font-bold ${unlocked ? "text-emerald-300" : "text-amber-300"}">
            ${unlocked ? (equipped ? "PLACED" : "OWNED") : `🪙 ${item.cost} GP`}
          </span>
        </div>
        <div class="text-xs font-bold text-amber-50 mt-1">${item.name}</div>
        <div class="text-[11px] text-amber-200/65 mt-0.5">${item.desc}</div>
      </div>
      <button class="w-full py-1.5 rounded-xl font-extrabold text-xs transition ${
        unlocked
          ? equipped
            ? "bg-white/15 text-amber-100 hover:bg-white/25"
            : "bg-emerald-500 text-stone-950 hover:brightness-110"
          : "bg-amber-400 text-stone-950 hover:brightness-110"
      }">
        ${unlocked ? (equipped ? "Hide from Desk" : "Place on Desk") : `Unlock (${item.cost} GP)`}
      </button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      if (!unlocked) {
        if (state.gold < item.cost) {
          showToast(`Need ${item.cost} GP! Complete a study sprint or task.`);
          return;
        }
        state.gold -= item.cost;
        state.unlockedRoom.push(item.id);
        state.equippedRoom.push(item.id);
        saveState();
        updateHud();
        renderRoomShop();
        showToast(`✨ Unlocked & placed ${item.name}!`);
      } else {
        if (equipped) {
          state.equippedRoom = state.equippedRoom.filter((id) => id !== item.id);
        } else {
          state.equippedRoom.push(item.id);
        }
        saveState();
        renderRoomShop();
      }
    });
    grid.appendChild(card);
  });
}

function renderTasks() {
  const list = document.getElementById("taskListContainer");
  list.innerHTML = "";
  state.tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/45 border border-white/10";
    row.innerHTML = `
      <label class="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
        <input type="checkbox" ${task.done ? "checked" : ""} class="accent-emerald-400 w-4 h-4" />
        <span class="text-xs ${task.done ? "line-through text-amber-200/40" : "text-amber-50"} truncate">${escapeHtml(task.text)}</span>
      </label>
      <button class="text-xs text-rose-400 hover:text-rose-300 px-1.5">✕</button>
    `;
    row.querySelector("input").addEventListener("change", (e) => {
      task.done = e.target.checked;
      if (task.done) grantRewards(15, 10, "Task Complete!");
      saveState();
      renderTasks();
    });
    row.querySelector("button").addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      saveState();
      renderTasks();
    });
    list.appendChild(row);
  });
}

let cardIndex = 0;
function renderFlashcard() {
  const deckKey = document.getElementById("deckSelect").value;
  const deck = FLASHCARD_DECKS[deckKey] || FLASHCARD_DECKS.js;
  cardIndex = ((cardIndex % deck.length) + deck.length) % deck.length;
  document.getElementById("cardCounter").textContent = `${cardIndex + 1} / ${deck.length}`;
  document.getElementById("cardFrontText").textContent = deck[cardIndex].q;
  document.getElementById("cardBackText").textContent = deck[cardIndex].a;
  document.getElementById("flashcardInner").classList.remove("flipped");
}

function renderBrainDump() {
  const list = document.getElementById("brainDumpList");
  list.innerHTML = "";
  state.brainDump.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/45 border border-white/10 text-xs";
    row.innerHTML = `
      <span class="text-amber-50 truncate">${escapeHtml(item)}</span>
      <div class="flex gap-1.5 shrink-0">
        <button class="promote-btn px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-bold">→ Task</button>
        <button class="del-btn text-rose-400 px-1">✕</button>
      </div>
    `;
    row.querySelector(".promote-btn").addEventListener("click", () => {
      state.tasks.unshift({ id: Date.now(), text: item, done: false });
      state.brainDump.splice(idx, 1);
      saveState();
      renderBrainDump();
      renderTasks();
      showToast("Promoted thought to Quest Tasks!");
    });
    row.querySelector(".del-btn").addEventListener("click", () => {
      state.brainDump.splice(idx, 1);
      saveState();
      renderBrainDump();
    });
    list.appendChild(row);
  });
}

const MODAL_IDS = ["spotifyHubModal", "wardrobeModal", "toolsModal", "shopModal", "accountModal"];
let modalReturnFocus = null;

function openModal(id) {
  // Only one popup at a time, so a second one never stacks invisibly under the first.
  MODAL_IDS.forEach((other) => { if (other !== id) closeModal(other, false); });
  const el = document.getElementById(id);
  if (!el.classList.contains("hidden")) return;
  modalReturnFocus = document.activeElement;
  el.classList.remove("hidden");
  el.classList.add("flex");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  document.body.classList.add("modal-open");
  const closeBtn = el.querySelector('button[aria-label="Close"]');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

function closeModal(id, restoreFocus = true) {
  const el = document.getElementById(id);
  if (el.classList.contains("hidden")) return;
  el.classList.add("hidden");
  el.classList.remove("flex");
  if (!MODAL_IDS.some((m) => !document.getElementById(m).classList.contains("hidden"))) {
    document.body.classList.remove("modal-open");
  }
  if (restoreFocus && modalReturnFocus && document.contains(modalReturnFocus)) {
    modalReturnFocus.focus({ preventScroll: true });
  }
}

// Tap the dark area outside a popup, or press Escape, to close it.
MODAL_IDS.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("click", (e) => {
    if (e.target === el) closeModal(id);
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const open = MODAL_IDS.find((id) => !document.getElementById(id).classList.contains("hidden"));
  if (open) closeModal(open);
  else if (document.body.classList.contains("room-view")) setRoomView(false);
});

// Swaps the highlighted/plain classes across a group of buttons. Every class a button can
// have in either state is listed, so switching never leaves a stray border or color behind.
function setActiveButton(buttons, activeBtn, activeClasses, inactiveClasses) {
  buttons.forEach((b) => {
    const on = b === activeBtn;
    activeClasses.forEach((c) => b.classList.toggle(c, on));
    inactiveClasses.forEach((c) => b.classList.toggle(c, !on));
    b.setAttribute("aria-pressed", String(on));
  });
}

function openToolsModal() {
  renderTasks();
  renderFlashcard();
  renderBrainDump();
  document.getElementById("studyNotesArea").value = state.notes;
  openModal("toolsModal");
}

function setRoomView(on) {
  document.body.classList.toggle("room-view", on);
  if (on) {
    MODAL_IDS.forEach((id) => closeModal(id, false));
    document.getElementById("showControlsBtn").focus({ preventScroll: true });
    showToast("Tap the cat, lamp, mug, headphones or notebook ✨");
  } else {
    document.getElementById("roomViewBtn").focus({ preventScroll: true });
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function showToast(msg) {
  const t = document.getElementById("cozyToast");
  document.getElementById("cozyToastText").textContent = msg;
  t.classList.remove("opacity-0");
  t.classList.add("opacity-100");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => {
    t.classList.remove("opacity-100");
    t.classList.add("opacity-0");
  }, 2600);
}

// ---------------------------------------------------------------------------
// 8. EVENT LISTENERS & INITIALIZATION
// ---------------------------------------------------------------------------
localAudioEl.addEventListener("timeupdate", () => {
  if (state.spotify.mode === "local_mp3" && isFinite(localAudioEl.duration) && localAudioEl.duration > 0) {
    document.getElementById("trackCurrentTime").textContent = formatSeconds(localAudioEl.currentTime);
    document.getElementById("trackDurationTime").textContent = formatSeconds(localAudioEl.duration);
    document.getElementById("trackScrubber").value = Math.round((localAudioEl.currentTime / localAudioEl.duration) * 100);
  }
});

localAudioEl.addEventListener("ended", () => {
  if (state.spotify.mode === "local_mp3") {
    updateNowPlayingBarUI(false);
  }
});

document.getElementById("trackScrubber").addEventListener("input", (e) => {
  if (state.spotify.mode === "local_mp3" && isFinite(localAudioEl.duration) && localAudioEl.duration > 0) {
    localAudioEl.currentTime = (parseFloat(e.target.value) / 100) * localAudioEl.duration;
  }
});

document.getElementById("mainPlayPauseBtn").addEventListener("click", () => {
  if (state.spotify.mode === "spotify_embed") {
    const drawer = document.getElementById("spotifyEmbedDrawer");
    drawer.classList.toggle("hidden");
    if (!drawer.classList.contains("hidden")) {
      drawer.scrollIntoView({ block: "nearest", behavior: "smooth" });
      showToast("Use the Spotify mini player to play/pause!");
    }
  } else if (state.spotify.mode === "local_mp3" && localAudioEl.src) {
    if (localAudioEl.paused) {
      playLocalAudio();
    } else {
      localAudioEl.pause();
      updateNowPlayingBarUI(false);
    }
  } else {
    if (isLofiPlaying) {
      stopLofiSynth();
      updateNowPlayingBarUI(false);
    } else {
      startLofiSynth();
    }
  }
});

document.getElementById("prevTrackBtn").addEventListener("click", () => {
  if (state.spotify.mode === "spotify_embed") {
    const pool = getAllSpotifyPlaylistPool();
    if (pool.length > 0) {
      const curIdx = pool.findIndex((p) => p.url === state.spotify.embedUrl);
      const prevIdx = (curIdx - 1 + pool.length) % pool.length;
      activateSpotifyEmbed(pool[prevIdx].url, pool[prevIdx].title, false);
    }
  } else {
    state.stationIndex = (state.stationIndex - 1 + LOFI_STATIONS.length) % LOFI_STATIONS.length;
    saveState();
    if (isLofiPlaying) startLofiSynth();
    else updateNowPlayingBarUI(false);
  }
});

document.getElementById("nextTrackBtn").addEventListener("click", () => {
  if (state.spotify.mode === "spotify_embed") {
    const pool = getAllSpotifyPlaylistPool();
    if (pool.length > 0) {
      const curIdx = pool.findIndex((p) => p.url === state.spotify.embedUrl);
      const nextIdx = (curIdx + 1) % pool.length;
      activateSpotifyEmbed(pool[nextIdx].url, pool[nextIdx].title, false);
    }
  } else {
    state.stationIndex = (state.stationIndex + 1) % LOFI_STATIONS.length;
    saveState();
    if (isLofiPlaying) startLofiSynth();
    else updateNowPlayingBarUI(false);
  }
});

document.getElementById("switchLofiSourceBtn").addEventListener("click", () => {
  document.getElementById("spotifyEmbedDrawer").classList.add("hidden");
  startLofiSynth();
});

document.getElementById("switchSpotifySourceBtn").addEventListener("click", () => {
  if (state.spotify.embedUrl) {
    activateSpotifyEmbed(state.spotify.embedUrl, state.spotify.embedTitle, false);
  } else {
    renderSpotifyHub();
    openModal("spotifyHubModal");
  }
});

document.getElementById("masterVolumeSlider").addEventListener("input", (e) => {
  const vol = parseFloat(e.target.value);
  if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.05);
  localAudioEl.volume = vol;
});

// play() can be refused (format not supported, phone blocked it); only show "playing" once it really is.
function playLocalAudio() {
  return localAudioEl.play().then(
    () => updateNowPlayingBarUI(true),
    (err) => {
      updateNowPlayingBarUI(false);
      showToast(err && err.name === "NotAllowedError"
        ? "▶ Tap play to start your file."
        : "⚠️ This audio file can't be played here. Try an MP3, M4A or WAV.");
    }
  );
}

function handleLocalAudioUpload(file) {
  if (!file) return;
  stopLofiSynth();
  document.getElementById("spotifyEmbedDrawer").classList.add("hidden");
  localTrackName = file.name.replace(/\.[^/.]+$/, "");
  if (localAudioEl.src.startsWith("blob:")) URL.revokeObjectURL(localAudioEl.src);
  localAudioEl.src = URL.createObjectURL(file);
  state.spotify.mode = "local_mp3";
  saveState();
  updateNowPlayingBarUI(false);
  playLocalAudio().then(() => {
    if (!localAudioEl.paused) showToast(`🎵 Playing local file: ${localTrackName}`);
  });
}

["localMp3Input", "modalLocalMp3Input"].forEach((inputId) => {
  document.getElementById(inputId).addEventListener("change", (e) => {
    handleLocalAudioUpload(e.target.files[0]);
    // Clear the picker so choosing the same file again still works.
    e.target.value = "";
    closeModal("spotifyHubModal");
  });
});

document.querySelectorAll(".asmr-btn").forEach((btn) => {
  btn.addEventListener("click", () => toggleAsmrChannel(btn.dataset.asmr, btn));
});

// Spotify Hub & Drawer Controls
document.getElementById("openSpotifyHubBtn").addEventListener("click", () => {
  renderSpotifyHub();
  openModal("spotifyHubModal");
});
document.getElementById("topSpotifyLinkBtn").addEventListener("click", () => {
  renderSpotifyHub();
  openModal("spotifyHubModal");
});
document.getElementById("albumCoverBtn").addEventListener("click", () => {
  renderSpotifyHub();
  openModal("spotifyHubModal");
});
document.getElementById("openSpotifyHubFromDrawer").addEventListener("click", () => {
  renderSpotifyHub();
  openModal("spotifyHubModal");
});
document.getElementById("closeSpotifyHubBtn").addEventListener("click", () => closeModal("spotifyHubModal"));

document.getElementById("minimizeSpotifyDrawer").addEventListener("click", () => {
  document.getElementById("spotifyEmbedDrawer").classList.add("hidden");
});
document.getElementById("toggleSpotifyDrawerBtn").addEventListener("click", () => {
  document.getElementById("spotifyEmbedDrawer").classList.toggle("hidden");
});

// Pressing Enter / Go on the phone keyboard submits too. A bad link keeps the popup open
// with the reason shown under the box, so the typed text isn't lost.
const spotifyUrlInput = document.getElementById("spotifyUrlInput");
const spotifyUrlError = document.getElementById("spotifyUrlError");
function showSpotifyUrlError(msg) {
  spotifyUrlError.textContent = msg;
  spotifyUrlError.classList.toggle("hidden", !msg);
  spotifyUrlInput.classList.toggle("border-rose-400", !!msg);
  spotifyUrlInput.setAttribute("aria-invalid", String(!!msg));
}
spotifyUrlInput.addEventListener("input", () => showSpotifyUrlError(""));
document.getElementById("spotifyUrlForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const url = spotifyUrlInput.value;
  const problem = describeSpotifyLinkProblem(url);
  if (problem) {
    showSpotifyUrlError(problem);
    spotifyUrlInput.focus();
    return;
  }
  showSpotifyUrlError("");
  spotifyUrlInput.value = "";
  spotifyUrlInput.blur();
  closeModal("spotifyHubModal");
  activateSpotifyEmbed(url, "Spotify Track / Playlist", true);
});

document.getElementById("clearSavedLinksBtn").addEventListener("click", () => {
  state.spotify.savedLinks = [];
  saveState();
  renderSpotifyHub();
  showToast("Cleared saved Spotify links.");
});

document.querySelectorAll(".sp-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveButton(
      document.querySelectorAll(".sp-tab-btn"), btn,
      ["bg-[#1DB954]/25", "text-[#4ade80]", "border-[#1DB954]/40", "font-bold"],
      ["text-amber-100/70", "border-transparent", "font-semibold"]
    );

    document.querySelectorAll(".sp-tab-panel").forEach((p) => p.classList.add("hidden"));
    document.getElementById(`spTab-${btn.dataset.spTab}`).classList.remove("hidden");
  });
});

// Timer & RPG Controls
let timerMode = "focus";
let timerEndsAt = 0;
let focusCycle = state.focusCycle || 1;
const FOCUS_MODES = ["focus", "deep", "demo"];
// Sessions shorter than this that are stopped early aren't worth recording.
const MIN_RECORDED_SECS = 60;
let sessionStartedAt = null;

// Hands a finished or stopped session to account.js, which keeps a history on this device
// and uploads it when logged in. The 10-second demo sprint is never recorded.
function recordSession(completed) {
  if (!sessionStartedAt) return;
  const focusedSecs = completed ? totalTimerSecs : totalTimerSecs - timerSecs;
  const startedAt = sessionStartedAt;
  sessionStartedAt = null;
  if (timerMode === "demo") return;
  if (!completed && focusedSecs < MIN_RECORDED_SECS) return;
  if (window.lofiAccount) {
    window.lofiAccount.recordSession({
      mode: timerMode,
      plannedSecs: totalTimerSecs,
      focusedSecs,
      completed,
      startedAt: new Date(startedAt).toISOString(),
      endedAt: new Date().toISOString()
    });
  }
}

function setBoss(index) {
  bossIndex = ((index % BOSSES.length) + BOSSES.length) % BOSSES.length;
  document.getElementById("bossName").textContent = BOSSES[bossIndex].name;
  document.getElementById("bossIcon").textContent = BOSSES[bossIndex].icon;
}

function setFocusCycle(n) {
  focusCycle = n >= 1 && n <= 4 ? n : 1;
  document.getElementById("cycleBadge").textContent = `CYCLE ${focusCycle}/4`;
}

function syncModeButtons() {
  document.querySelectorAll(".mode-btn").forEach((b) => {
    const on = b.dataset.mode === timerMode;
    const isDemo = b.dataset.mode === "demo";
    b.classList.toggle("bg-amber-500/25", on);
    b.classList.toggle("text-amber-200", on);
    b.classList.toggle("border-amber-400/40", on);
    b.classList.toggle("text-amber-100/70", !on && !isDemo);
    b.classList.toggle("hover:text-amber-100", !on && !isDemo);
    b.classList.toggle("border-transparent", !on && !isDemo);
    b.classList.toggle("text-emerald-300", !on && isDemo);
    b.classList.toggle("border-emerald-400/25", !on && isDemo);
    b.setAttribute("aria-pressed", String(on));
  });
}

function setStartButton(label, icon) {
  document.getElementById("startPauseText").textContent = label;
  document.getElementById("startPauseIcon").textContent = icon;
}

function stopTimer(label) {
  clearInterval(timerInterval);
  timerRunning = false;
  setStartButton(label, "▶");
}

// Count down against the clock rather than counting ticks: phones slow down or freeze
// timers when the screen locks or you switch apps, and the countdown must not fall behind.
function tickTimer() {
  timerSecs = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
  updateTimerDisplay();
  if (timerSecs <= 0) finishTimer();
}

function finishTimer() {
  stopTimer("Start Study");
  recordSession(true);
  if (FOCUS_MODES.includes(timerMode)) {
    setBoss(bossIndex + 1);
    setFocusCycle((focusCycle % 4) + 1);
    state.bossIndex = bossIndex;
    state.focusCycle = focusCycle;
    grantRewards(50, 25, "⚔️ Boss Defeated!"); // also saves state
  } else {
    showToast("☕ Break's over. Ready for the next focus block?");
  }
  timerSecs = totalTimerSecs;
  updateTimerDisplay();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && timerRunning) tickTimer();
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    stopTimer("Start Study");
    recordSession(false);
    timerMode = btn.dataset.mode;
    totalTimerSecs = parseInt(btn.dataset.secs, 10);
    timerSecs = totalTimerSecs;
    syncModeButtons();
    updateTimerDisplay();
  });
});

document.getElementById("startPauseBtn").addEventListener("click", () => {
  if (timerRunning) {
    stopTimer("Resume");
  } else {
    timerRunning = true;
    if (!sessionStartedAt) sessionStartedAt = Date.now();
    setStartButton("Pause", "⏸");
    timerEndsAt = Date.now() + timerSecs * 1000;
    clearInterval(timerInterval);
    timerInterval = setInterval(tickTimer, 250);
  }
});

document.getElementById("resetTimerBtn").addEventListener("click", () => {
  stopTimer("Start Study");
  recordSession(false);
  timerSecs = totalTimerSecs;
  updateTimerDisplay();
});

document.getElementById("roomViewBtn").addEventListener("click", () => setRoomView(true));
document.getElementById("showControlsBtn").addEventListener("click", () => setRoomView(false));

document.getElementById("rerollBossBtn").addEventListener("click", () => {
  setBoss(bossIndex + 1);
  state.bossIndex = bossIndex;
  saveState();
});

// Keep the focus goal, volume and flashcard deck so they come back on every device.
document.getElementById("pinnedGoalInput").addEventListener("change", (e) => {
  state.focusGoal = e.target.value.trim().slice(0, 60);
  saveState();
});
document.getElementById("masterVolumeSlider").addEventListener("change", (e) => {
  state.volume = parseFloat(e.target.value);
  saveState();
});
document.getElementById("deckSelect").addEventListener("change", (e) => {
  state.flashDeck = e.target.value;
  saveState();
});

document.getElementById("completeGoalBtn").addEventListener("click", () => {
  grantRewards(35, 20, "📌 Focus Goal Complete!");
});

// Vibe Switcher
function syncVibeButtons() {
  document.querySelectorAll(".vibe-btn").forEach((b) => {
    const active = b.dataset.vibe === state.vibe;
    b.classList.toggle("bg-amber-500/25", active);
    b.classList.toggle("text-amber-200", active);
    b.classList.toggle("border-amber-400/40", active);
    b.classList.toggle("text-amber-100/70", !active);
    b.classList.toggle("hover:text-amber-100", !active);
    b.classList.toggle("border-transparent", !active);
    b.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".vibe-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.vibe = btn.dataset.vibe;
    saveState();
    syncVibeButtons();
  });
});

// Modals: Wardrobe, Study Tools, Room Shop
document.getElementById("openWardrobeBtn").addEventListener("click", () => { renderWardrobe(); openModal("wardrobeModal"); });

document.getElementById("closeWardrobeBtn").addEventListener("click", () => closeModal("wardrobeModal"));

document.getElementById("openToolsBtn").addEventListener("click", openToolsModal);
document.getElementById("closeToolsBtn").addEventListener("click", () => closeModal("toolsModal"));

document.getElementById("openShopBtn").addEventListener("click", () => { renderRoomShop(); openModal("shopModal"); });
document.getElementById("closeShopBtn").addEventListener("click", () => closeModal("shopModal"));

// Study Tools Sub-tabs
document.querySelectorAll(".tool-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveButton(
      document.querySelectorAll(".tool-tab-btn"), btn,
      ["bg-emerald-500/25", "text-emerald-200", "border-emerald-400/40", "font-bold"],
      ["text-amber-100/70", "hover:text-white", "border-transparent", "font-semibold"]
    );
    document.querySelectorAll(".tool-panel").forEach((p) => p.classList.add("hidden"));
    document.getElementById(`toolPanel-${btn.dataset.tool}`).classList.remove("hidden");
  });
});

document.getElementById("addTaskBtn").addEventListener("click", () => {
  const inp = document.getElementById("newTaskInput");
  if (!inp.value.trim()) return;
  state.tasks.unshift({ id: Date.now(), text: inp.value.trim(), done: false });
  inp.value = "";
  saveState();
  renderTasks();
});

document.getElementById("flashcardContainer").addEventListener("click", () => {
  document.getElementById("flashcardInner").classList.toggle("flipped");
});
document.getElementById("deckSelect").addEventListener("change", () => { cardIndex = 0; renderFlashcard(); });
document.getElementById("prevCardBtn").addEventListener("click", () => { cardIndex--; renderFlashcard(); });
document.getElementById("nextCardBtn").addEventListener("click", () => { cardIndex++; renderFlashcard(); });
document.getElementById("masterCardBtn").addEventListener("click", () => {
  grantRewards(10, 5, "🃏 Card Mastered!");
  cardIndex++;
  renderFlashcard();
});

document.getElementById("addDumpBtn").addEventListener("click", () => {
  const inp = document.getElementById("brainDumpInput");
  if (!inp.value.trim()) return;
  state.brainDump.unshift(inp.value.trim());
  inp.value = "";
  saveState();
  renderBrainDump();
});

document.getElementById("studyNotesArea").addEventListener("input", (e) => {
  state.notes = e.target.value;
  saveState();
});

document.getElementById("exportNotesBtn").addEventListener("click", () => {
  const blob = new Blob([state.notes], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lofi-study-notes.md";
  a.click();
});

// Box Breathing Orb
let breatheInterval = null;
document.getElementById("toggleBreatheBtn").addEventListener("click", (e) => {
  const orb = document.getElementById("breatheOrb");
  const txt = document.getElementById("breatheText");
  if (breatheInterval) {
    clearInterval(breatheInterval);
    breatheInterval = null;
    e.target.textContent = "Start Box Breathing";
    txt.textContent = "Ready";
    orb.style.transform = "scale(1)";
    return;
  }
  e.target.textContent = "Stop Breathing";
  const phases = [
    { label: "Inhale (4s)", scale: 1.25 },
    { label: "Hold (4s)", scale: 1.25 },
    { label: "Exhale (4s)", scale: 0.9 },
    { label: "Hold (4s)", scale: 0.9 }
  ];
  let p = 0;
  const runPhase = () => {
    txt.textContent = phases[p].label;
    orb.style.transform = `scale(${phases[p].scale})`;
    p = (p + 1) % phases.length;
  };
  runPhase();
  breatheInterval = setInterval(runPhase, 4000);
});

// Enter on a phone or desktop keyboard adds the task / parks the thought.
[["newTaskInput", "addTaskBtn"], ["brainDumpInput", "addDumpBtn"]].forEach(([inputId, btnId]) => {
  document.getElementById(inputId).addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      document.getElementById(btnId).click();
    }
  });
});

// Puts every saved setting on screen. Used at start-up and whenever an account's data
// arrives from the server (log in on a new device, or a newer save from another device).
function applyStateToUI() {
  syncVibeButtons();
  updateHud();
  setBoss(state.bossIndex || 0);
  setFocusCycle(state.focusCycle || 1);
  document.getElementById("pinnedGoalInput").value = state.focusGoal || "";
  const volSlider = document.getElementById("masterVolumeSlider");
  volSlider.value = typeof state.volume === "number" ? state.volume : 0.7;
  if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(parseFloat(volSlider.value), audioCtx.currentTime, 0.05);
  localAudioEl.volume = parseFloat(volSlider.value);
  const deck = document.getElementById("deckSelect");
  if (FLASHCARD_DECKS[state.flashDeck]) deck.value = state.flashDeck;

  // Rebuild the Spotify player (kept minimized) so the play button has a real player to show.
  if (state.spotify.mode === "spotify_embed") {
    const savedSpotify = parseSpotifyUrl(state.spotify.embedUrl);
    const iframe = document.querySelector("#spotifyIframeContainer iframe");
    if (!savedSpotify) state.spotify.mode = "lofi";
    else if (!iframe || !iframe.src.includes(savedSpotify.id)) buildSpotifyIframe(savedSpotify);
  }
  const playing = isLofiPlaying || (state.spotify.mode === "local_mp3" && !localAudioEl.paused);
  updateNowPlayingBarUI(playing);

  // Refresh any popup that's open so it shows the new data.
  if (!document.getElementById("toolsModal").classList.contains("hidden")) {
    renderTasks();
    renderBrainDump();
    renderFlashcard();
    const notes = document.getElementById("studyNotesArea");
    if (document.activeElement !== notes) notes.value = state.notes;
  }
  if (!document.getElementById("wardrobeModal").classList.contains("hidden")) renderWardrobe();
  if (!document.getElementById("shopModal").classList.contains("hidden")) renderRoomShop();
  if (!document.getElementById("spotifyHubModal").classList.contains("hidden")) renderSpotifyHub();
}

// Replaces this device's data with a copy from the account (called by account.js).
function applyRemoteState(remote) {
  state = normalizeState(remote);
  saveState({ fromSync: true });
  applyStateToUI();
}

// Boot Application
window.addEventListener("resize", resizeStudyCanvas);
// This script sits at the end of <body>, so the page is ready now. Starting here instead of on
// window "load" means the room appears without waiting for web fonts on a slow connection.
resizeStudyCanvas();
syncModeButtons();
updateTimerDisplay();
applyStateToUI();
requestAnimationFrame(drawStudyRoom);
