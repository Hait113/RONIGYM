/* =========================================================================
   RONIGYM 4.0 — Telegram SDK, CloudStorage / LocalStorage & State
   ========================================================================= */

import { DEFAULT_PROGRAM, clone, esc, splitUtf8Chunks } from "./defaults.js";

export const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

// Прежние ключи сохранены для 100% совместимости с существующими тренировками
const META_KEY = "iv3_m";
const CHUNK_PREFIX = "iv3_c_";
const LOCAL_KEY = "ironverse_v3_0_data";

export function initTelegram() {
  if (!tg) return;
  try { tg.ready(); } catch (_) {}
  try { tg.expand(); } catch (_) {}
  try { tg.setHeaderColor?.("#09090b"); } catch (_) {}
  try { tg.setBackgroundColor?.("#09090b"); } catch (_) {}
  try { tg.disableVerticalSwipes?.(); } catch (_) {}

  const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
  const av = document.getElementById("avatar-btn");
  if (av && u) {
    if (u.photo_url && /^https?:\/\//i.test(u.photo_url)) {
      av.innerHTML = `<img src="${esc(u.photo_url)}" alt="" />`;
    } else if (u.first_name) {
      av.textContent = u.first_name.charAt(0).toUpperCase();
    }
  }
}

export function haptic(type = "light") {
  try {
    if (!tg || !tg.HapticFeedback) return;
    if (type === "success" || type === "warning" || type === "error") {
      tg.HapticFeedback.notificationOccurred(type);
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch (_) {}
}

export const Store = {
  _lastChunkCount: 0,
  _saving: false,
  _pendingObj: null,

  hasCloud() {
    try {
      return Boolean(
        tg && tg.CloudStorage &&
        typeof tg.isVersionAtLeast === "function" &&
        tg.isVersionAtLeast("6.9")
      );
    } catch (_) {
      return false;
    }
  },

  loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  saveLocal(obj) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(obj)); } catch (_) {}
  },

  async load() {
    const local = this.loadLocal();
    if (!this.hasCloud()) return local;
    return new Promise(resolve => {
      try {
        tg.CloudStorage.getItem(META_KEY, (err, countStr) => {
          const count = parseInt(countStr || "0", 10);
          if (err || !count || Number.isNaN(count)) return resolve(local);
          this._lastChunkCount = count;
          const keys = Array.from({ length: count }, (_, i) => CHUNK_PREFIX + i);
          tg.CloudStorage.getItems(keys, (err2, map) => {
            if (err2 || !map) return resolve(local);
            try {
              const joined = keys.map(k => map[k] || "").join("");
              if (!joined) return resolve(local);
              const parsed = JSON.parse(joined);
              this.saveLocal(parsed);
              resolve(parsed);
            } catch (_) {
              resolve(local);
            }
          });
        });
      } catch (_) {
        resolve(local);
      }
    });
  },

  async save(obj) {
    this.saveLocal(obj);
    if (!this.hasCloud()) return;
    this._pendingObj = obj;
    if (this._saving) return;
    this._saving = true;
    try {
      while (this._pendingObj) {
        const current = this._pendingObj;
        this._pendingObj = null;
        await this._writeCloud(current);
      }
    } finally {
      this._saving = false;
    }
  },

  async _writeCloud(obj) {
    try {
      const str = JSON.stringify(obj);
      const chunks = splitUtf8Chunks(str, 3800);
      const results = await Promise.all(
        chunks.map((c, i) => new Promise(res => {
          tg.CloudStorage.setItem(CHUNK_PREFIX + i, c, err => res(!err));
        }))
      );
      if (results.some(ok => !ok)) return;

      const metaOk = await new Promise(res => {
        tg.CloudStorage.setItem(META_KEY, String(chunks.length), err => res(!err));
      });
      if (!metaOk) return;

      if (this._lastChunkCount > chunks.length) {
        const stale = [];
        for (let i = chunks.length; i < this._lastChunkCount; i++) {
          stale.push(CHUNK_PREFIX + i);
        }
        if (stale.length && typeof tg.CloudStorage.removeItems === "function") {
          await new Promise(res => tg.CloudStorage.removeItems(stale, () => res()));
        }
      }
      this._lastChunkCount = chunks.length;
    } catch (_) {}
  }
};

export function defaultData() {
  return {
    program: clone(DEFAULT_PROGRAM),
    exConfig: {},
    exLogs: {},
    sessions: [],
    drafts: {},
    active: null,
    grip: {
      bestHoldSec: 0,
      customSec: 30,
      logs: [],
      checks: { s1: [false, false, false], s2: [false, false], p1: [false, false, false] }
    },
    meta: {
      nextDay: 1,
      restDefault: 90,
      autoRest: true,
      unit: "kg",
      showGrip: true,
      hasDemo: false
    }
  };
}

export const state = {
  tab: "home",
  workoutDayId: 1,
  progressTab: "charts", // charts | history
  expandedSessionId: null,
  selectedExId: "d3_e1",
  chartMetric: "weight", // weight | e1rm | volume
  selectedPt: null,
  gripMode: "stopwatch", // stopwatch | 15 | 20
  data: defaultData()
};

export function getProgram() {
  const p = state.data.program;
  return Array.isArray(p) && p.length ? p : DEFAULT_PROGRAM;
}

export function getAllExercises() {
  const list = [];
  getProgram().forEach(d => {
    (d.groups || []).forEach(g => {
      (g.exercises || []).forEach(ex => {
        list.push({
          ...ex,
          dayId: d.id,
          dayShort: d.short || d.title,
          groupName: g.name,
          groupColor: g.color || "#60a5fa"
        });
      });
    });
  });
  return list;
}

export function getExById(exId) {
  return getAllExercises().find(e => e.id === exId) || null;
}

export function getDayById(dayId) {
  const prog = getProgram();
  return prog.find(d => d.id === Number(dayId)) || prog[0] || null;
}

export function mergeLoadedData(loaded) {
  const base = defaultData();
  if (!loaded || typeof loaded !== "object" || Array.isArray(loaded)) return base;

  const program = Array.isArray(loaded.program) && loaded.program.length
    ? clone(loaded.program)
    : clone(DEFAULT_PROGRAM);

  const merged = {
    ...base,
    ...loaded,
    program,
    exConfig: loaded.exConfig && typeof loaded.exConfig === "object" ? loaded.exConfig : {},
    exLogs: loaded.exLogs && typeof loaded.exLogs === "object" ? loaded.exLogs : {},
    sessions: Array.isArray(loaded.sessions) ? loaded.sessions : [],
    drafts: loaded.drafts && typeof loaded.drafts === "object" ? { ...loaded.drafts } : {},
    grip: {
      ...base.grip,
      ...(loaded.grip && typeof loaded.grip === "object" ? loaded.grip : {}),
      logs: Array.isArray(loaded.grip?.logs) ? loaded.grip.logs : [],
      checks: {
        ...base.grip.checks,
        ...(loaded.grip?.checks && typeof loaded.grip.checks === "object" ? loaded.grip.checks : {})
      }
    },
    meta: {
      ...base.meta,
      ...(loaded.meta && typeof loaded.meta === "object" ? loaded.meta : {})
    }
  };

  // Миграция старого поля active -> drafts[dayId]
  if (loaded.active && loaded.active.dayId && loaded.active.sets && !merged.drafts[loaded.active.dayId]) {
    merged.drafts[loaded.active.dayId] = loaded.active;
  }
  merged.active = null;
  return merged;
}

let saveTimer = null;
export function persist() {
  Store.saveLocal(state.data);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => Store.save(state.data), 220);
}

export function persistNow() {
  clearTimeout(saveTimer);
  return Store.save(state.data);
}

export function getUnit() {
  return state.data.meta.unit === "lb" ? "lb" : "kg";
}

export function getExCfg(exId) {
  const base = getExById(exId) || { startWeight: 0, step: 2.5, goalDefault: 0 };
  const c = state.data.exConfig[exId] || {};
  return {
    weight: c.weight !== undefined ? Number(c.weight) : Number(base.startWeight || 0),
    step: c.step !== undefined ? Number(c.step) : Number(base.step || 2.5),
    goal: c.goal !== undefined ? Number(c.goal) : Number(base.goalDefault || 0)
  };
}

export function getExLogs(exId) {
  return Array.isArray(state.data.exLogs[exId]) ? state.data.exLogs[exId] : [];
}

export function countDraftDone(draft) {
  if (!draft || !draft.sets) return 0;
  let count = 0;
  Object.values(draft.sets).forEach(arr => {
    if (Array.isArray(arr)) count += arr.filter(s => s && s.done).length;
  });
  return count;
}

export function getInProgressDayId() {
  const drafts = state.data.drafts || {};
  let bestDay = null;
  let bestTs = -1;
  Object.values(drafts).forEach(d => {
    if (d && d.dayId && countDraftDone(d) > 0 && getProgram().some(p => p.id === Number(d.dayId))) {
      const ts = d.updatedAt || d.startedAt || 0;
      if (ts >= bestTs) {
        bestTs = ts;
        bestDay = Number(d.dayId);
      }
    }
  });
  return bestDay;
}

export function ensureValidSelections() {
  const prog = getProgram();
  if (!prog.some(d => d.id === Number(state.workoutDayId))) {
    state.workoutDayId = prog[0]?.id ?? 1;
  }
  const all = getAllExercises();
  if (!all.some(e => e.id === state.selectedExId) && all.length) {
    state.selectedExId = all[0].id;
  }
  if (!state.data.meta.showGrip && state.tab === "grip") {
    state.tab = "home";
  }
}
