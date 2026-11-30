/* Penyimpanan progres (localStorage)
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   3. STORAGE MANAGER (PROGRES, BINTANG MISI & SUARA)
   ------------------------------------------------------------------------ */
const STORAGE_KEY = 'wave_adventure_stage4_state_v1';
const STORAGE_SCHEMA_VERSION = 2;

const defaultState = {
  schemaVersion: STORAGE_SCHEMA_VERSION,
  sound: { muted: false, bgmVolume: 70, sfxVolume: 80 },
  progress: {
    1: { introDone: false, simVisited: false },
    2: { introDone: false, simVisited: false },
  },
  missions: {
    1: [0, 0, 0],
    2: [0, 0, 0],
  },
  tourSeen: false,
};

function migratePersistedState(parsed) {
  if (!parsed || typeof parsed !== 'object') return structuredClone(defaultState);
  const version = Number(parsed.schemaVersion) || 1;
  const normalized = {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    sound: { ...defaultState.sound, ...(parsed.sound || {}) },
    progress: {
      1: { ...defaultState.progress[1], ...(parsed.progress?.[1] || {}) },
      2: { ...defaultState.progress[2], ...(parsed.progress?.[2] || {}) },
    },
    missions: {
      1: Array.isArray(parsed.missions?.[1]) ? [0, 1, 2].map((i) => Number(parsed.missions[1][i]) || 0) : [0, 0, 0],
      2: Array.isArray(parsed.missions?.[2]) ? [0, 1, 2].map((i) => Number(parsed.missions[2][i]) || 0) : [0, 0, 0],
    },
    tourSeen: Boolean(parsed.tourSeen),
  };
  if (version < STORAGE_SCHEMA_VERSION) {
    savePersistedState(normalized);
  }
  return normalized;
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    return migratePersistedState(JSON.parse(raw));
  } catch {
    return structuredClone(defaultState);
  }
}

function savePersistedState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

const persisted = loadPersistedState();
