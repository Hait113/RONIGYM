/* =========================================================================
   RONIGYM — Telegram Mini App Logic
   ========================================================================= */

/* =========================================================================
   1. ПРОГРАММА ТРЕНИРОВОК (3 ДНЯ)
   ========================================================================= */
const PROGRAM = [
  {
    id: 1,
    short: "Верх А",
    title: "День 1 • ВЕРХ А",
    sub: "Грудь, спина, руки",
    groups: [
      {
        name: "Грудь", color: "#fb923c",
        exercises: [
          { id: "d1_e1", num: 1, name: "Жим гантелей на наклонной", startWeight: 18.5, step: 1.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 26 },
          { id: "d1_e2", num: 2, name: "Пек-дек", startWeight: 55, step: 5, sets: 4, repMin: 10, repMax: 12, goalDefault: 70 }
        ]
      },
      {
        name: "Спина", color: "#60a5fa",
        exercises: [
          { id: "d1_e3", num: 3, name: "Тяга Т-грифа с упором груди, широкий хват", startWeight: 35, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 45 },
          { id: "d1_e4", num: 4, name: "Тяга верх. блока, узкая V", startWeight: 40, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 52.5 },
          { id: "d1_e5", num: 5, name: "Пуловер с канатом", startWeight: 22.5, step: 2.5, sets: 3, repMin: 12, repMax: 15, note: "20-25", goalDefault: 30 }
        ]
      },
      {
        name: "Руки", color: "#a78bfa",
        exercises: [
          { id: "d1_e6", num: 6, name: "Бицепс на скамье Скотта", startWeight: 30, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 40 },
          { id: "d1_e7", num: 7, name: "Разгибания гантели из-за головы", startWeight: 21, step: 1.5, sets: 3, repMin: 12, repMax: 15, goalDefault: 27 },
          { id: "d1_e8", num: 8, name: "Разгибания на трицепс в блоке", startWeight: 40, step: 2.5, sets: 3, repMin: 12, repMax: 15, goalDefault: 52.5 }
        ]
      }
    ]
  },
  {
    id: 2,
    short: "Низ+Плечи",
    title: "День 2 • НИЗ + ПЛЕЧИ",
    sub: "Ноги, плечи, трапеции",
    groups: [
      {
        name: "Ноги", color: "#4ade80",
        exercises: [
          { id: "d2_e1", num: 1, name: "Присед со штангой", startWeight: 60, step: 2.5, sets: 4, repMin: 8, repMax: 8, goalDefault: 80 },
          { id: "d2_e2", num: 2, name: "Платформа (ноги высоко и широко)", startWeight: 0, step: 5, sets: 4, repMin: 10, repMax: 12, note: "3-4×10-12", goalDefault: 120 },
          { id: "d2_e3", num: 3, name: "Сгибания ног лежа/сидя", startWeight: 40, step: 2.5, sets: 5, repMin: 10, repMax: 12, note: "или 4×10-12 + 3×12-15 гиперэкстензия на задн. цепь", goalDefault: 55 },
          { id: "d2_e4", num: 4, name: "Разгибания ног в тренажере", startWeight: 80, step: 5, sets: 3, repMin: 12, repMax: 15, goalDefault: 95 },
          { id: "d2_e5", num: 5, name: "Икры", startWeight: 70, step: 5, sets: 3, repMin: 15, repMax: 15, goalDefault: 90 }
        ]
      },
      {
        name: "Плечи", color: "#fbbf24",
        exercises: [
          { id: "d2_e6", num: 6, name: "Жим гантелей сидя", startWeight: 10, step: 1.5, sets: 3, repMin: 12, repMax: 12, goalDefault: 17.5 },
          { id: "d2_e7", num: 7, name: "Махи гантелями в стороны", startWeight: 7, step: 1, sets: 3, repMin: 12, repMax: 15, goalDefault: 11 },
          { id: "d2_e8", num: 8, name: "Махи на заднюю дельту лежа", startWeight: 8, step: 1, sets: 3, repMin: 12, repMax: 12, goalDefault: 12 }
        ]
      },
      {
        name: "Трапеции", color: "#d97706",
        exercises: [
          { id: "d2_e9", num: 9, name: "Шраги с гантелями", startWeight: 16, step: 2, sets: 3, repMin: 12, repMax: 15, goalDefault: 24 }
        ]
      }
    ]
  },
  {
    id: 3,
    short: "Верх Б",
    title: "День 3 • ВЕРХ Б",
    sub: "Грудь, спина, руки, пресс",
    groups: [
      {
        name: "Грудь", color: "#fb923c",
        exercises: [
          { id: "d3_e1", num: 1, name: "Жим штанги лежа", startWeight: 57.5, step: 2.5, sets: 4, repMin: 8, repMax: 10, note: "55-60 | макс 70×2", goalDefault: 70 },
          { id: "d3_e2", num: 2, name: "Жим штанги на наклонной", startWeight: 40, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 52.5 },
          { id: "d3_e3", num: 3, name: "Пек-дек", startWeight: 50, step: 5, sets: 3, repMin: 10, repMax: 10, goalDefault: 65 }
        ]
      },
      {
        name: "Спина", color: "#60a5fa",
        exercises: [
          { id: "d3_e4", num: 4, name: "Тяга Т-грифа без упора, узкий хват", startWeight: 30, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 45 },
          { id: "d3_e5", num: 5, name: "Тяга горизонт. блока, широкий/средний хват", startWeight: 40, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 52.5 },
          { id: "d3_e6", num: 6, name: "Тяга верх. блока, широкий хват", startWeight: 37.5, step: 2.5, sets: 3, repMin: 10, repMax: 12, note: "35-40", goalDefault: 50 }
        ]
      },
      {
        name: "Руки", color: "#a78bfa",
        exercises: [
          { id: "d3_e7", num: 7, name: "Подъем штанги на бицепс стоя", startWeight: 30, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 40 },
          { id: "d3_e8", num: 8, name: "Молоточки с гантелями", startWeight: 13.5, step: 1.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 18 },
          { id: "d3_e9", num: 9, name: "Разгибания на трицепс в блоке", startWeight: 40, step: 2.5, sets: 4, repMin: 12, repMax: 15, goalDefault: 52.5 }
        ]
      },
      {
        name: "Пресс", color: "#a1a1aa",
        exercises: [
          { id: "d3_e10", num: 10, name: "Скручивания лежа", startWeight: 0, step: 2.5, sets: 3, repMin: 15, repMax: 20, goalDefault: 10 }
        ]
      }
    ]
  }
];

const ALL_EX = [];
const EX_MAP = {};
PROGRAM.forEach(d => {
  d.groups.forEach(g => {
    g.exercises.forEach(ex => {
      const item = { ...ex, dayId: d.id, dayShort: d.short, groupName: g.name, groupColor: g.color };
      ALL_EX.push(item);
      EX_MAP[ex.id] = item;
    });
  });
});

/* =========================================================================
   2. УТИЛИТЫ (XSS-ЭКРАНИРОВАНИЕ, СКЛОНЕНИЯ, ЧАНКИ UTF-8, АУДИО)
   ========================================================================= */
function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

function roundW(v) {
  return Math.round(v * 10) / 10;
}

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  } catch (_) {
    return String(iso || "");
  }
}

function fmtMMSS(sec) {
  const sAll = Math.max(0, Math.floor(sec));
  const m = Math.floor(sAll / 60);
  const s = sAll % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function splitUtf8Chunks(str, maxBytes = 3800) {
  const chunks = [];
  let cur = "";
  let curBytes = 0;

  for (const ch of str) {
    const code = ch.codePointAt(0);
    const chBytes = code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
    if (curBytes + chBytes > maxBytes && cur.length > 0) {
      chunks.push(cur);
      cur = ch;
      curBytes = chBytes;
    } else {
      cur += ch;
      curBytes += chBytes;
    }
  }
  if (cur.length > 0 || chunks.length === 0) chunks.push(cur);
  return chunks;
}

let sharedAudioCtx = null;
function beep(freq = 880, dur = 0.25) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch (_) {}
}

/* =========================================================================
   3. TELEGRAM SDK И ХРАНИЛИЩЕ (СОВМЕСТИМО С СУЩЕСТВУЮЩИМИ ДАННЫМИ)
   ========================================================================= */
const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
// Сохраняем прежние ключи, чтобы существующие тренировки пользователя не потерялись
const META_KEY = "iv3_m";
const CHUNK_PREFIX = "iv3_c_";
const LOCAL_KEY = "ironverse_v3_0_data";

function initTelegram() {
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
      av.innerHTML = `<img src="${esc(u.photo_url)}" alt="" style="width:100%;height:100%;object-fit:cover;" />`;
    } else if (u.first_name) {
      av.textContent = u.first_name.charAt(0).toUpperCase();
    }
  }
}

function haptic(type = "light") {
  try {
    if (!tg || !tg.HapticFeedback) return;
    if (type === "success" || type === "warning" || type === "error") {
      tg.HapticFeedback.notificationOccurred(type);
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch (_) {}
}

const Store = {
  _lastChunkCount: 0,
  _saving: false,
  _pendingObj: null,

  hasCloud() {
    try {
      return Boolean(tg && tg.CloudStorage && typeof tg.isVersionAtLeast === "function" && tg.isVersionAtLeast("6.9"));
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
          if (err || !count || isNaN(count)) return resolve(local);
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

      const results = await Promise.all(chunks.map((c, i) => new Promise(res => {
        tg.CloudStorage.setItem(CHUNK_PREFIX + i, c, (err) => res(!err));
      })));

      if (results.some(ok => !ok)) return;

      const metaOk = await new Promise(res => {
        tg.CloudStorage.setItem(META_KEY, String(chunks.length), (err) => res(!err));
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

/* =========================================================================
   4. СОСТОЯНИЕ ПРИЛОЖЕНИЯ И МИГРАЦИЯ ЧЕРНОВИКОВ
   ========================================================================= */
function defaultData() {
  return {
    exConfig: {},
    exLogs: {},
    sessions: [],
    drafts: {},
    active: null,
    grip: {
      bestHoldSec: 0,
      logs: [],
      checks: { s1: [false, false, false], s2: [false, false], p1: [false, false, false] }
    },
    meta: {
      nextDay: 1,
      restDefault: 90,
      hasDemo: false
    }
  };
}

const state = {
  tab: "home",
  workoutDayId: 1,
  selectedExId: "d3_e1",
  chartMetric: "weight", // weight | e1rm | volume
  selectedPt: null,
  gripMode: "stopwatch", // stopwatch | 15 | 20
  data: defaultData()
};

function mergeLoadedData(loaded) {
  const base = defaultData();
  if (!loaded || typeof loaded !== "object" || Array.isArray(loaded)) return base;

  const merged = {
    ...base,
    ...loaded,
    exConfig: (loaded.exConfig && typeof loaded.exConfig === "object") ? loaded.exConfig : {},
    exLogs: (loaded.exLogs && typeof loaded.exLogs === "object") ? loaded.exLogs : {},
    sessions: Array.isArray(loaded.sessions) ? loaded.sessions : [],
    drafts: (loaded.drafts && typeof loaded.drafts === "object") ? { ...loaded.drafts } : {},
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

  // Миграция legacy-поля active -> drafts[dayId]
  if (loaded.active && loaded.active.dayId && loaded.active.sets && !merged.drafts[loaded.active.dayId]) {
    merged.drafts[loaded.active.dayId] = loaded.active;
  }
  merged.active = null;
  return merged;
}

let saveTimer = null;
function persist() {
  Store.saveLocal(state.data);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => Store.save(state.data), 250);
}

function getExCfg(exId) {
  const base = EX_MAP[exId];
  const c = state.data.exConfig[exId] || {};
  return {
    weight: c.weight !== undefined ? Number(c.weight) : base.startWeight,
    step: c.step !== undefined ? Number(c.step) : base.step,
    goal: c.goal !== undefined ? Number(c.goal) : base.goalDefault
  };
}

function getExLogs(exId) {
  return state.data.exLogs[exId] || [];
}

function countDraftDone(draft) {
  if (!draft || !draft.sets) return 0;
  let count = 0;
  Object.values(draft.sets).forEach(arr => {
    if (Array.isArray(arr)) count += arr.filter(s => s && s.done).length;
  });
  return count;
}

function getInProgressDayId() {
  const drafts = state.data.drafts || {};
  let bestDay = null;
  let bestTs = -1;
  Object.values(drafts).forEach(d => {
    if (d && d.dayId && countDraftDone(d) > 0) {
      const ts = d.updatedAt || d.startedAt || 0;
      if (ts >= bestTs) {
        bestTs = ts;
        bestDay = d.dayId;
      }
    }
  });
  return bestDay;
}

/* =========================================================================
   5. ДВИЖОК ДВОЙНОЙ ПРОГРЕССИИ
   ========================================================================= */
function calc1RM(w, r) {
  if (!w || w <= 0 || !r || r <= 0) return 0;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

function calcVol(log) {
  if (!log || !Array.isArray(log.reps)) return 0;
  if (Array.isArray(log.setWeights) && log.setWeights.length === log.reps.length) {
    return Math.round(log.reps.reduce((s, r, i) => s + (Number(log.setWeights[i]) || 0) * (Number(r) || 0), 0));
  }
  const w = Number(log.weight) || 0;
  return Math.round(log.reps.reduce((s, r) => s + w * (Number(r) || 0), 0));
}

function evalProg(exId) {
  const ex = EX_MAP[exId];
  const cfg = getExCfg(exId);
  const logs = getExLogs(exId);

  if (!logs.length) {
    return {
      status: "working",
      label: "В работе",
      badge: "badge-working",
      hint: `Цель: ${ex.sets}×${ex.repMax} с весом ${cfg.weight} кг`,
      canIncrease: false
    };
  }

  const last = logs[logs.length - 1];
  const reps = last.reps || [];
  const hasPerSetW = Array.isArray(last.setWeights) && last.setWeights.length === reps.length;

  const atMax = reps.filter((r, i) => {
    const w = hasPerSetW ? (Number(last.setWeights[i]) || 0) : (Number(last.weight) || 0);
    return r >= ex.repMax && w >= cfg.weight;
  }).length;

  if (reps.length >= ex.sets && atMax === reps.length && Number(last.weight) >= cfg.weight) {
    return {
      status: "ready",
      label: `↑ +${cfg.step} кг`,
      badge: "badge-ready",
      hint: `Верх диапазона (${ex.repMax}) закрыт → ${roundW(cfg.weight + cfg.step)} кг`,
      canIncrease: true
    };
  }

  if (logs.length >= 3) {
    const l3 = logs.slice(-3);
    const r0 = l3[0].reps.reduce((a, b) => a + b, 0);
    const r1 = l3[1].reps.reduce((a, b) => a + b, 0);
    const r2 = l3[2].reps.reduce((a, b) => a + b, 0);
    if (l3[2].weight <= l3[1].weight && l3[1].weight <= l3[0].weight && r2 <= r1 && r1 <= r0) {
      return {
        status: "plateau",
        label: "Плато",
        badge: "badge-plateau",
        hint: `3 сессии без роста. Попробуй разгрузку до ${roundW(cfg.weight * 0.9)} кг`,
        canIncrease: false
      };
    }
  }

  const targetSum = ex.sets * ex.repMax;
  const curSum = reps.reduce((a, b) => a + b, 0);
  if ((targetSum - curSum <= 2 && curSum > 0) || (reps.length && atMax / reps.length >= 0.5)) {
    return {
      status: "almost",
      label: "Почти готово",
      badge: "badge-almost",
      hint: `Осталось ~${Math.max(1, targetSum - curSum)} повт. до прибавки`,
      canIncrease: false
    };
  }

  return {
    status: "working",
    label: "В работе",
    badge: "badge-working",
    hint: `Цель: ${ex.sets}×${ex.repMax} с весом ${cfg.weight} кг`,
    canIncrease: false
  };
}

function applyIncrease(exId, opts = {}) {
  const cfg = getExCfg(exId);
  const nextW = roundW(cfg.weight + cfg.step);
  state.data.exConfig[exId] = { ...cfg, weight: nextW };

  Object.values(state.data.drafts || {}).forEach(draft => {
    if (draft?.sets?.[exId]) {
      draft.sets[exId].forEach(s => { if (!s.done) s.weight = nextW; });
    }
  });

  persist();
  haptic("success");
  toast(`${EX_MAP[exId].name}: новый вес ${nextW} кг`);
  if (!opts.skipRender) render();
}

function applyIncreaseFromModal(exId, btn) {
  applyIncrease(exId, { skipRender: false });
  if (btn) {
    btn.disabled = true;
    btn.textContent = "✓ Применено";
  }
}

/* =========================================================================
   6. НАВИГАЦИЯ, МОДАЛКА И TOAST
   ========================================================================= */
function switchTab(tab, opts = {}) {
  if (opts.dayId) state.workoutDayId = opts.dayId;
  if (opts.exId) {
    state.selectedExId = opts.exId;
    state.selectedPt = null;
  }
  state.tab = tab;
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  haptic("light");
  render();
  try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (_) { window.scrollTo(0, 0); }
}

let toastT = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("show"), 2300);
}

function openModal(html) {
  document.getElementById("modal-sheet").innerHTML = `<div class="sheet-handle"></div>` + html;
  document.getElementById("modal-root").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-root").classList.add("hidden");
}

function render() {
  const root = document.getElementById("app-root");
  if (state.tab === "home") root.innerHTML = renderHome();
  else if (state.tab === "workout") root.innerHTML = renderWorkout();
  else if (state.tab === "progress") root.innerHTML = renderProgress();
  else if (state.tab === "grip") root.innerHTML = renderGrip();
}

/* =========================================================================
   7. ВКЛАДКА 1: ГЛАВНАЯ
   ========================================================================= */
function renderHome() {
  const rawName = (tg?.initDataUnsafe?.user?.first_name || "").trim();
  const firstName = rawName && rawName !== "." ? rawName : "Атлет";
  const ready = ALL_EX.filter(e => evalProg(e.id).status === "ready");
  const inProgressDayId = getInProgressDayId();
  const nextDayId = inProgressDayId || state.data.meta.nextDay || 1;
  const day = PROGRAM.find(d => d.id === nextDayId) || PROGRAM[0];
  const totalWorkouts = state.data.sessions.length;
  const workoutsWord = plural(totalWorkouts, "тренировка выполнена", "тренировки выполнено", "тренировок выполнено");

  return `
    <div class="stack-md">
      <div>
        <h1 class="h1">Привет, ${esc(firstName)}</h1>
        <p class="muted" style="margin-top:4px;">Программа, рабочие веса и прогрессия</p>
      </div>

      <!-- Hero Card -->
      <section class="hero-card">
        <svg class="hero-watermark" width="120" height="80" viewBox="0 0 120 80" fill="none" aria-hidden="true">
          <rect x="14" y="22" width="12" height="36" rx="4" fill="#FFFFFF" />
          <rect x="30" y="12" width="14" height="56" rx="5" fill="#FFFFFF" />
          <rect x="44" y="34" width="32" height="12" fill="#FFFFFF" />
          <rect x="76" y="12" width="14" height="56" rx="5" fill="#FFFFFF" />
          <rect x="94" y="22" width="12" height="36" rx="4" fill="#FFFFFF" />
        </svg>

        <div class="row-between" style="margin-bottom:14px;">
          <span class="muted">Программа • 3 дня</span>
          <span class="badge ${inProgressDayId ? "badge-almost" : "badge-ready"}">
            <span class="dot" style="background:${inProgressDayId ? "var(--amber)" : "var(--emerald)"};"></span>
            ${inProgressDayId ? "В процессе" : "Активна"}
          </span>
        </div>

        <div style="margin-bottom:16px;">
          <div class="tabular" style="font-size:44px;font-weight:800;line-height:1;letter-spacing:-0.03em;">
            ${totalWorkouts}
          </div>
          <div style="font-size:13px;font-weight:500;margin-top:6px;color:var(--text-muted);">
            ${workoutsWord} • к докидке: <strong style="color:var(--text-main);">${ready.length}</strong>
          </div>
        </div>

        <div class="row-between muted" style="padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid var(--border);">
          <span>${inProgressDayId ? "Текущая" : "Следующая"}: <strong style="color:var(--text-main);">${esc(day.short)}</strong></span>
          <span>${Store.hasCloud() ? "Telegram Cloud" : "LocalStorage"}</span>
        </div>

        <button class="btn-primary" onclick="startWorkout(${day.id})">
          <span>${inProgressDayId ? "Продолжить тренировку" : "Начать тренировку"}</span>
          <span>→</span>
        </button>
      </section>

      <!-- 2x2 Quick Action Grid -->
      <section class="grid-2">
        <button class="card card-tap" style="text-align:left;min-height:106px;display:flex;flex-direction:column;justify-content:space-between;" onclick="switchTab('workout', { dayId: ${day.id} })">
          <div class="row-between" style="width:100%;">
            <span class="quick-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>
            </span>
            <span class="dim">→</span>
          </div>
          <div>
            <div class="h3">Тренировки</div>
            <div class="dim" style="margin-top:2px;">${esc(day.short)} • 3 дня</div>
          </div>
        </button>

        <button class="card card-tap" style="text-align:left;min-height:106px;display:flex;flex-direction:column;justify-content:space-between;" onclick="switchTab('progress')">
          <div class="row-between" style="width:100%;">
            <span class="quick-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
            </span>
            <span class="dim">→</span>
          </div>
          <div>
            <div class="h3">Прогресс</div>
            <div class="dim" style="margin-top:2px;">${ready.length ? `Докинуть: ${ready.length}` : "Графики и план"}</div>
          </div>
        </button>

        <button class="card card-tap" style="text-align:left;min-height:106px;display:flex;flex-direction:column;justify-content:space-between;" onclick="switchTab('grip')">
          <div class="row-between" style="width:100%;">
            <span class="quick-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.8-5.9-2.2L3.3 17a2 2 0 0 1 2.8-2.8L8 16"/></svg>
            </span>
            <span class="dim">→</span>
          </div>
          <div>
            <div class="h3">Хват 100 кг</div>
            <div class="dim" style="margin-top:2px;">Рекорд: ${state.data.grip.bestHoldSec} сек</div>
          </div>
        </button>

        <button class="card card-tap" style="text-align:left;min-height:106px;display:flex;flex-direction:column;justify-content:space-between;" onclick="openBackupModal()">
          <div class="row-between" style="width:100%;">
            <span class="quick-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            </span>
            <span class="dim">→</span>
          </div>
          <div>
            <div class="h3">История / Бэкап</div>
            <div class="dim" style="margin-top:2px;">Экспорт и импорт</div>
          </div>
        </button>
      </section>

      ${ready.length ? `
        <section class="card stack-sm" style="border-color:rgba(52,211,153,0.28);">
          <div class="row-between">
            <div class="h3">Пора докинуть вес</div>
            <span class="badge badge-ready">${ready.length}</span>
          </div>
          ${ready.slice(0, 4).map(ex => {
            const c = getExCfg(ex.id);
            return `
              <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border);">
                <div style="min-width:0;">
                  <div style="font-size:13px;font-weight:600;">${esc(ex.name)}</div>
                  <div class="dim">${c.weight} кг → <strong style="color:#6ee7b7;">${roundW(c.weight + c.step)} кг</strong></div>
                </div>
                <button class="btn-emerald" onclick="applyIncrease('${ex.id}')">+${c.step} кг</button>
              </div>
            `;
          }).join("")}
        </section>
      ` : ""}
    </div>
  `;
}

/* =========================================================================
   8. ВКЛАДКА 2: ТРЕНИРОВКА (НЕЗАВИСИМЫЕ ЧЕРНОВИКИ ПО ДНЯМ)
   ========================================================================= */
function ensureDraft(dayId) {
  if (!state.data.drafts) state.data.drafts = {};
  if (!state.data.drafts[dayId]) {
    const day = PROGRAM.find(d => d.id === dayId) || PROGRAM[0];
    const setsMap = {};
    day.groups.forEach(g => g.exercises.forEach(ex => {
      const cfg = getExCfg(ex.id);
      const logs = getExLogs(ex.id);
      const lastReps = logs.length ? logs[logs.length - 1].reps : [];
      setsMap[ex.id] = Array.from({ length: ex.sets }, (_, i) => ({
        weight: cfg.weight,
        reps: lastReps[i] !== undefined ? lastReps[i] : ex.repMin,
        done: false
      }));
    }));
    state.data.drafts[dayId] = { dayId, startedAt: Date.now(), updatedAt: Date.now(), sets: setsMap };
    persist();
  }
  return state.data.drafts[dayId];
}

function getWorkoutStats(dayId) {
  const day = PROGRAM.find(d => d.id === dayId) || PROGRAM[0];
  const draft = ensureDraft(day.id);
  let doneSets = 0, totalSets = 0;
  day.groups.forEach(g => g.exercises.forEach(ex => {
    const arr = draft.sets[ex.id] || [];
    totalSets += arr.length;
    doneSets += arr.filter(s => s.done).length;
  }));
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
  return { doneSets, totalSets, pct };
}

function updateWorkoutHeaderDOM() {
  const { doneSets, totalSets, pct } = getWorkoutStats(state.workoutDayId);
  const txt = document.getElementById("workout-progress-text");
  const bar = document.getElementById("workout-progress-bar");
  if (txt) txt.innerHTML = `Выполнено: <strong style="color:var(--text-main);">${doneSets} / ${totalSets}</strong> (${pct}%)`;
  if (bar) bar.style.width = `${pct}%`;
}

function startWorkout(dayId) {
  ensureDraft(dayId);
  switchTab("workout", { dayId });
}

function renderWorkout() {
  const day = PROGRAM.find(d => d.id === state.workoutDayId) || PROGRAM[0];
  const draft = ensureDraft(day.id);
  const { doneSets, totalSets, pct } = getWorkoutStats(day.id);
  const restDef = state.data.meta.restDefault || 90;

  return `
    <div class="stack-md">
      <div class="grid-3">
        ${PROGRAM.map(d => {
          const hasProgress = countDraftDone(state.data.drafts?.[d.id]) > 0;
          return `
            <button class="day-tab ${d.id === day.id ? "active" : ""}" onclick="selectDay(${d.id})">
              ${esc(d.short)}${hasProgress ? `<span class="day-tab-dot"></span>` : ""}
            </button>
          `;
        }).join("")}
      </div>

      <div class="card">
        <div class="row-between" style="margin-bottom:10px;">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">${esc(day.title)}</div>
            <div id="workout-progress-text" class="muted" style="margin-top:2px;">Выполнено: <strong style="color:var(--text-main);">${doneSets} / ${totalSets}</strong> (${pct}%)</div>
          </div>
          <button id="rest-quick-btn" class="btn-soft" style="padding:7px 10px;" onclick="startRest(${restDef})">⏱ ${restDef}с</button>
        </div>
        <div class="pbar"><div id="workout-progress-bar" class="pbar-fill" style="width:${pct}%;"></div></div>
      </div>

      ${day.groups.map(g => `
        <div class="stack-sm">
          <div class="row" style="gap:8px;padding:2px 4px;">
            <span class="dot" style="width:8px;height:8px;background:${g.color};"></span>
            <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;">${esc(g.name)}</span>
          </div>

          ${g.exercises.map(ex => {
            const cfg = getExCfg(ex.id);
            const prog = evalProg(ex.id);
            const logs = getExLogs(ex.id);
            const last = logs.length ? logs[logs.length - 1] : null;
            const sets = draft.sets[ex.id] || [];
            const repTxt = ex.repMin === ex.repMax ? `${ex.repMin}` : `${ex.repMin}-${ex.repMax}`;

            return `
              <div class="card">
                <div class="row-between" style="align-items:flex-start;margin-bottom:6px;">
                  <div style="min-width:0;">
                    <div class="h3"><span style="color:var(--text-dim);">${ex.num}.</span> ${esc(ex.name)}</div>
                    <div class="dim" style="margin-top:3px;">
                      Цель: ${ex.sets}×${repTxt} • шаг +${cfg.step} кг${ex.note ? ` • ${esc(ex.note)}` : ""}
                    </div>
                  </div>
                  <button class="badge ${prog.badge}" onclick="switchTab('progress', { exId: '${ex.id}' })">${esc(prog.label)}</button>
                </div>

                ${last ? `
                  <div style="font-size:11.5px;color:var(--text-muted);background:var(--bg-input);border:1px solid var(--border);padding:6px 9px;border-radius:9px;margin-bottom:8px;">
                    Прошлый раз (${fmtDate(last.date)}): <strong style="color:var(--text-main);">${last.weight} кг × ${last.reps.join(", ")}</strong>
                  </div>
                ` : ""}

                ${prog.canIncrease ? `
                  <div class="row-between" style="background:rgba(52,211,153,0.08);border:1px solid rgba(52,211,153,0.28);padding:7px 10px;border-radius:10px;margin-bottom:8px;">
                    <span style="font-size:12px;color:#6ee7b7;font-weight:600;">Пора докинуть вес</span>
                    <button class="btn-emerald" onclick="applyIncrease('${ex.id}')">+${cfg.step} кг</button>
                  </div>
                ` : ""}

                <div class="set-row" style="border-top:none;padding:2px 0 4px;">
                  <div class="dim" style="text-align:center;">#</div>
                  <div class="dim" style="text-align:center;">Вес (кг)</div>
                  <div class="dim" style="text-align:center;">Повторы</div>
                  <div class="dim" style="text-align:center;">✓</div>
                </div>

                ${sets.map((s, idx) => `
                  <div class="set-row">
                    <div class="set-num">${idx + 1}</div>
                    <div class="stepper">
                      <button class="step-btn" onclick="stepVal('${ex.id}', ${idx}, 'weight', -${cfg.step})">−</button>
                      <input id="inp-${ex.id}-${idx}-weight" class="step-input tabular" type="number" inputmode="decimal" step="0.5" value="${s.weight}" oninput="directVal('${ex.id}', ${idx}, 'weight', this.value)" />
                      <button class="step-btn" onclick="stepVal('${ex.id}', ${idx}, 'weight', ${cfg.step})">+</button>
                    </div>
                    <div class="stepper">
                      <button class="step-btn" onclick="stepVal('${ex.id}', ${idx}, 'reps', -1)">−</button>
                      <input id="inp-${ex.id}-${idx}-reps" class="step-input tabular" type="number" inputmode="numeric" step="1" value="${s.reps}" oninput="directVal('${ex.id}', ${idx}, 'reps', this.value)" />
                      <button class="step-btn" onclick="stepVal('${ex.id}', ${idx}, 'reps', 1)">+</button>
                    </div>
                    <button id="chk-${ex.id}-${idx}" class="check-btn ${s.done ? "done" : ""}" onclick="toggleSet('${ex.id}', ${idx})" aria-label="Выполнено">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </button>
                  </div>
                `).join("")}

                <div class="row-between" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);">
                  <button class="btn-soft" style="padding:6px 10px;font-size:11.5px;" onclick="addSet('${ex.id}')">+ Подход</button>
                  ${sets.length > 1 ? `<button class="btn-soft" style="padding:6px 10px;font-size:11.5px;color:var(--text-muted);" onclick="removeSet('${ex.id}')">− Убрать</button>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `).join("")}

      <div class="stack-xs">
        <button class="btn-primary" onclick="finishWorkout()">
          <span>Завершить тренировку</span>
          <span>✓</span>
        </button>
        ${doneSets > 0 ? `
          <button class="btn-soft" style="width:100%;color:var(--text-muted);" onclick="confirmResetDraft(${day.id})">
            Сбросить отметки дня
          </button>
        ` : ""}
      </div>
    </div>
  `;
}

function selectDay(dayId) {
  haptic("light");
  state.workoutDayId = dayId;
  ensureDraft(dayId);
  render();
}

function stepVal(exId, idx, field, delta) {
  haptic("light");
  const draft = state.data.drafts?.[state.workoutDayId];
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  s[field] = Math.max(0, roundW((Number(s[field]) || 0) + delta));
  draft.updatedAt = Date.now();
  persist();
  const inp = document.getElementById(`inp-${exId}-${idx}-${field}`);
  if (inp) inp.value = s[field];
}

function directVal(exId, idx, field, val) {
  const draft = state.data.drafts?.[state.workoutDayId];
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  const n = parseFloat(val);
  s[field] = isNaN(n) ? 0 : Math.max(0, roundW(n));
  draft.updatedAt = Date.now();
  persist();
}

function toggleSet(exId, idx) {
  haptic("light");
  const draft = state.data.drafts?.[state.workoutDayId];
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  s.done = !s.done;
  draft.updatedAt = Date.now();
  persist();
  if (s.done) startRest(state.data.meta.restDefault || 90);
  const btn = document.getElementById(`chk-${exId}-${idx}`);
  if (btn) btn.classList.toggle("done", s.done);
  updateWorkoutHeaderDOM();
}

function addSet(exId) {
  haptic("light");
  const draft = state.data.drafts?.[state.workoutDayId];
  const arr = draft?.sets?.[exId];
  if (!arr) return;
  const last = arr[arr.length - 1] || { weight: getExCfg(exId).weight, reps: EX_MAP[exId].repMin };
  arr.push({ weight: last.weight, reps: last.reps, done: false });
  draft.updatedAt = Date.now();
  persist();
  render();
}

function removeSet(exId) {
  haptic("light");
  const draft = state.data.drafts?.[state.workoutDayId];
  const arr = draft?.sets?.[exId];
  if (!arr || arr.length <= 1) return;
  arr.pop();
  draft.updatedAt = Date.now();
  persist();
  render();
}

function confirmResetDraft(dayId) {
  openModal(`
    <div class="stack-md">
      <h2 class="h2">Сбросить отметки?</h2>
      <p class="muted">Все галочки и изменённые веса в текущем черновике этого дня будут очищены.</p>
      <div class="grid-2">
        <button class="btn-soft" onclick="closeModal()">Отмена</button>
        <button class="btn-primary" style="background:var(--coral);color:#09090b;" onclick="resetDraft(${dayId})">Сбросить</button>
      </div>
    </div>
  `);
}

function resetDraft(dayId) {
  if (state.data.drafts) delete state.data.drafts[dayId];
  persist();
  closeModal();
  haptic("warning");
  toast("Черновик сброшен");
  render();
}

function finishWorkout() {
  const dayId = state.workoutDayId;
  const draft = state.data.drafts?.[dayId];
  if (!draft) return;
  const day = PROGRAM.find(d => d.id === draft.dayId) || PROGRAM[0];
  const nowIso = new Date().toISOString();
  const sessionId = Date.now();

  let tonnage = 0, setsDone = 0, prs = 0;
  const readyNow = [];

  day.groups.forEach(g => g.exercises.forEach(ex => {
    const done = (draft.sets[ex.id] || []).filter(s => s.done);
    if (!done.length) return;
    setsDone += done.length;
    const setWeights = done.map(s => Number(s.weight) || 0);
    const maxW = Math.max(...setWeights);
    const repsArr = done.map(s => Number(s.reps) || 0);
    done.forEach(s => { tonnage += (Number(s.weight) || 0) * (Number(s.reps) || 0); });

    const prevLogs = getExLogs(ex.id);
    const prevMax = prevLogs.length ? Math.max(...prevLogs.map(l => Number(l.weight) || 0)) : ex.startWeight;
    if (maxW > prevMax) prs++;

    if (!state.data.exLogs[ex.id]) state.data.exLogs[ex.id] = [];
    state.data.exLogs[ex.id].push({
      sessionId,
      date: nowIso,
      weight: maxW,
      setWeights,
      reps: repsArr
    });
    if (state.data.exLogs[ex.id].length > 30) {
      state.data.exLogs[ex.id] = state.data.exLogs[ex.id].slice(-30);
    }

    const cfg = getExCfg(ex.id);
    if (maxW > 0 && (cfg.weight === 0 || maxW > cfg.weight)) {
      state.data.exConfig[ex.id] = { ...cfg, weight: maxW };
    }
    if (evalProg(ex.id).status === "ready") readyNow.push(ex);
  }));

  if (setsDone === 0) {
    toast("Отметь галочкой хотя бы один подход");
    return;
  }

  state.data.sessions.unshift({
    id: sessionId,
    date: nowIso,
    dayId: day.id,
    title: day.title,
    tonnage: Math.round(tonnage),
    setsDone,
    prs
  });
  if (state.data.sessions.length > 40) {
    state.data.sessions = state.data.sessions.slice(0, 40);
  }

  state.data.meta.nextDay = day.id === 1 ? 2 : day.id === 2 ? 3 : 1;
  delete state.data.drafts[day.id];
  stopRest();
  persist();
  haptic("success");
  beep(660, 0.22);

  openModal(`
    <div class="stack-md">
      <div style="text-align:center;">
        <h2 class="h2">Тренировка сохранена</h2>
        <p class="muted" style="margin-top:3px;">${esc(day.title)}</p>
      </div>
      <div class="grid-3">
        <div class="card" style="text-align:center;padding:11px;">
          <div class="h2 tabular">${Math.round(tonnage)}</div>
          <div class="dim">Тоннаж (кг)</div>
        </div>
        <div class="card" style="text-align:center;padding:11px;">
          <div class="h2 tabular">${setsDone}</div>
          <div class="dim">${plural(setsDone, "Подход", "Подхода", "Подходов")}</div>
        </div>
        <div class="card" style="text-align:center;padding:11px;">
          <div class="h2 tabular" style="color:var(--emerald);">${prs}</div>
          <div class="dim">${plural(prs, "Рекорд", "Рекорда", "Рекордов")}</div>
        </div>
      </div>
      ${readyNow.length ? `
        <div class="card stack-sm" style="padding:12px;">
          <div style="font-size:12.5px;font-weight:700;color:#6ee7b7;">↑ Готово к повышению веса:</div>
          ${readyNow.map(e => `
            <div class="row-between">
              <span class="muted" style="color:var(--text-main);">${esc(e.name)}</span>
              <button class="btn-emerald" onclick="applyIncreaseFromModal('${e.id}', this)">+${getExCfg(e.id).step} кг</button>
            </div>
          `).join("")}
        </div>
      ` : ""}
      <button class="btn-primary" onclick="closeModal();switchTab('progress');">Открыть прогресс →</button>
    </div>
  `);
}

/* =========================================================================
   9. ТАЙМЕР ОТДЫХА (ТОЧНЫЙ ЧЕРЕЗ Date.now())
   ========================================================================= */
let restTimer = null;
let restEndAt = 0;

function tickRest() {
  const left = Math.ceil((restEndAt - Date.now()) / 1000);
  if (left <= 0) {
    stopRest();
    haptic("success");
    beep(920, 0.35);
    toast("Отдых завершён — к снаряду");
  } else {
    const el = document.getElementById("rest-display");
    if (el) el.textContent = fmtMMSS(left);
  }
}

function startRest(sec) {
  const duration = Math.max(5, Number(sec) || 90);
  restEndAt = Date.now() + duration * 1000;
  state.data.meta.restDefault = duration;
  persist();

  const quickBtn = document.getElementById("rest-quick-btn");
  if (quickBtn) {
    quickBtn.textContent = `⏱ ${duration}с`;
    quickBtn.setAttribute("onclick", `startRest(${duration})`);
  }

  document.getElementById("rest-pill").classList.remove("hidden");
  document.getElementById("rest-display").textContent = fmtMMSS(duration);
  clearInterval(restTimer);
  restTimer = setInterval(tickRest, 250);
}

function addRest(d) {
  haptic("light");
  const now = Date.now();
  restEndAt = Math.max(now + 5000, restEndAt + d * 1000);
  tickRest();
}

function stopRest() {
  clearInterval(restTimer);
  restTimer = null;
  restEndAt = 0;
  const pill = document.getElementById("rest-pill");
  if (pill) pill.classList.add("hidden");
}

/* =========================================================================
   10. ВКЛАДКА 3: ПРОГРЕСС И АНАЛИТИКА
   ========================================================================= */
function renderProgress() {
  const radar = ALL_EX.map(e => ({ ex: e, prog: evalProg(e.id) }))
    .filter(x => x.prog.status === "ready" || x.prog.status === "almost" || x.prog.status === "plateau");

  const ex = EX_MAP[state.selectedExId] || ALL_EX[0];
  const cfg = getExCfg(ex.id);
  const prog = evalProg(ex.id);
  const logs = getExLogs(ex.id);
  const todayIso = new Date().toISOString().slice(0, 10);

  const roadmap = [];
  if (cfg.step > 0 && cfg.goal > cfg.weight) {
    let cur = cfg.weight, guard = 0;
    while (cur < cfg.goal && guard < 10) {
      roadmap.push(roundW(cur));
      cur = roundW(cur + cfg.step);
      guard++;
    }
    roadmap.push(roundW(cfg.goal));
  } else {
    roadmap.push(roundW(cfg.weight));
  }

  const stepOptions = [1, 1.5, 2, 2.5, 5];
  if (!stepOptions.includes(cfg.step)) stepOptions.push(cfg.step);
  stepOptions.sort((a, b) => a - b);

  return `
    <div class="stack-md">
      <div class="row-between">
        <div>
          <h1 class="h2">Прогресс и веса</h1>
          <p class="muted" style="margin-top:2px;">Радар докидки, графики и план до цели</p>
        </div>
        <button class="btn-soft" style="padding:7px 10px;font-size:11.5px;" onclick="toggleDemo()">
          ${state.data.meta.hasDemo ? "Убрать демо" : "Демо-данные"}
        </button>
      </div>

      <!-- Радар -->
      <section class="card stack-sm">
        <div class="row-between">
          <div class="h3">Где можно докинуть вес</div>
          <span class="badge ${radar.length ? "badge-ready" : "badge-working"}">${radar.length}</span>
        </div>
        ${radar.length === 0 ? `
          <div class="muted">Пока нет сигналов. Запиши тренировку или включи «Демо-данные», чтобы посмотреть работу радара.</div>
        ` : radar.map(({ ex: item, prog: p }) => {
          const c = getExCfg(item.id);
          return `
            <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border);">
              <div style="min-width:0;cursor:pointer;" onclick="state.selectedExId='${item.id}';state.selectedPt=null;render();">
                <div class="row" style="gap:6px;">
                  <span class="dot" style="background:${item.groupColor};"></span>
                  <span style="font-size:13px;font-weight:600;">${esc(item.name)}</span>
                </div>
                <div class="dim" style="margin-top:2px;">${esc(p.hint)}</div>
              </div>
              ${p.canIncrease
                ? `<button class="btn-emerald" onclick="applyIncrease('${item.id}')">+${c.step} кг</button>`
                : `<span class="badge ${p.badge}">${esc(p.label)}</span>`
              }
            </div>
          `;
        }).join("")}
      </section>

      <!-- График -->
      <section class="card stack-sm">
        <div class="row-between">
          <div class="h3">График</div>
          <div class="row" style="gap:4px;">
            ${[["weight", "Вес"], ["e1rm", "1ПМ"], ["volume", "Объём"]].map(([m, lbl]) => `
              <button class="mini-pill-btn ${state.chartMetric === m ? "active" : ""}" onclick="state.chartMetric='${m}';state.selectedPt=null;render();">${lbl}</button>
            `).join("")}
          </div>
        </div>

        <select class="field-select" onchange="state.selectedExId=this.value;state.selectedPt=null;render();">
          ${PROGRAM.map(d => `
            <optgroup label="${esc(d.title)}">
              ${d.groups.flatMap(g => g.exercises).map(item => `
                <option value="${item.id}" ${item.id === ex.id ? "selected" : ""}>${esc(item.name)} (${getExCfg(item.id).weight} кг)</option>
              `).join("")}
            </optgroup>
          `).join("")}
        </select>

        <div class="row-between" style="flex-wrap:wrap;gap:6px;">
          <span class="badge ${prog.badge}">${esc(prog.label)}</span>
          ${prog.canIncrease
            ? `<button class="btn-emerald" onclick="applyIncrease('${ex.id}')">Применить +${cfg.step} кг</button>`
            : `<span class="dim">${esc(prog.hint)}</span>`}
        </div>

        ${renderSVGChart(ex, cfg, logs)}
        ${renderPointBox(ex, logs)}
      </section>

      <!-- План до цели -->
      <section class="card stack-sm">
        <div class="h3">План до цели</div>
        <div class="grid-2">
          <div>
            <div class="dim" style="margin-bottom:4px;">Целевой вес (кг)</div>
            <input class="field-input tabular" type="number" inputmode="decimal" step="0.5" value="${cfg.goal}" onchange="updatePlan('${ex.id}', 'goal', this.value)" />
          </div>
          <div>
            <div class="dim" style="margin-bottom:4px;">Шаг прибавки</div>
            <select class="field-select" onchange="updatePlan('${ex.id}', 'step', this.value)">
              ${stepOptions.map(s => `<option value="${s}" ${cfg.step === s ? "selected" : ""}>+${s} кг</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="roadmap-wrap">
          ${roadmap.map((w, i) => `
            <span class="road-chip ${i === 0 ? "current" : (i === roadmap.length - 1 ? "target" : "")}">${w} кг</span>
            ${i < roadmap.length - 1 ? `<span class="dim">→</span>` : ""}
          `).join("")}
        </div>
      </section>

      <!-- Ручная запись -->
      <section class="card stack-sm">
        <div class="h3">Записать вес вручную</div>
        <div class="grid-2">
          <div>
            <div class="dim" style="margin-bottom:4px;">Дата</div>
            <input id="m-date" class="field-input" type="date" value="${todayIso}" />
          </div>
          <div>
            <div class="dim" style="margin-bottom:4px;">Вес (кг)</div>
            <input id="m-weight" class="field-input tabular" type="number" inputmode="decimal" step="0.5" value="${cfg.weight}" />
          </div>
        </div>
        <div>
          <div class="dim" style="margin-bottom:4px;">Повторения через запятую</div>
          <input id="m-reps" class="field-input" type="text" value="${Array(ex.sets).fill(ex.repMax).join(", ")}" />
        </div>
        <button class="btn-soft" style="width:100%;border-color:var(--border-strong);" onclick="saveManual('${ex.id}')">Сохранить запись</button>
      </section>
    </div>
  `;
}

function renderSVGChart(ex, cfg, logs) {
  const W = 360, H = 170, padL = 36, padR = 14, padT = 16, padB = 24;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  const metricVal = l => {
    if (state.chartMetric === "e1rm") {
      const avg = l.reps.length ? l.reps.reduce((a, b) => a + b, 0) / l.reps.length : ex.repMin;
      return calc1RM(l.weight, avg);
    }
    if (state.chartMetric === "volume") return calcVol(l);
    return Number(l.weight) || 0;
  };

  const pts = logs.length
    ? logs.map((l, i) => ({ x: i, y: metricVal(l) }))
    : [{ x: 0, y: state.chartMetric === "weight" ? cfg.weight : 0 }];

  const plan = [];
  if (state.chartMetric === "weight" && cfg.goal > cfg.weight && cfg.step > 0) {
    const n = Math.min(4, Math.ceil((cfg.goal - cfg.weight) / cfg.step));
    for (let i = 1; i <= n; i++) {
      plan.push({ x: pts.length - 1 + i, y: Math.min(cfg.goal, roundW(cfg.weight + cfg.step * i)) });
    }
  }

  const vals = [...pts, ...plan].map(p => p.y);
  const minV = Math.max(0, Math.min(...vals) * 0.9);
  const maxV = Math.max(minV + 5, Math.max(...vals) * 1.08);
  const maxX = Math.max(1, pts.length + plan.length - 1);

  const gx = i => padL + (i / maxX) * plotW;
  const gy = v => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${gx(p.x).toFixed(1)} ${gy(p.y).toFixed(1)}`).join(" ");
  const planLine = plan.length
    ? `M ${gx(pts[pts.length - 1].x).toFixed(1)} ${gy(pts[pts.length - 1].y).toFixed(1)} ` +
      plan.map(p => `L ${gx(p.x).toFixed(1)} ${gy(p.y).toFixed(1)}`).join(" ")
    : "";

  return `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">
      ${[0, 0.5, 1].map(t => {
        const y = padT + plotH * (1 - t);
        const v = Math.round((minV + (maxV - minV) * t) * 10) / 10;
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3 3" />
                <text x="${padL - 5}" y="${y + 4}" text-anchor="end" fill="#71717a" font-size="10">${v}</text>`;
      }).join("")}
      ${pts.length > 1 ? `<path d="${line}" fill="none" stroke="#f4f4f5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ""}
      ${planLine ? `<path d="${planLine}" fill="none" stroke="#34d399" stroke-width="1.8" stroke-dasharray="5 5" />` : ""}
      ${plan.map(p => `<circle cx="${gx(p.x)}" cy="${gy(p.y)}" r="3.2" fill="#09090b" stroke="#34d399" stroke-width="1.6" />`).join("")}
      ${pts.map((p, i) => {
        const active = state.selectedPt === i || (state.selectedPt === null && i === pts.length - 1);
        return `<circle cx="${gx(p.x)}" cy="${gy(p.y)}" r="${active ? 5.5 : 3.8}" fill="${active ? "#f4f4f5" : "#121215"}" stroke="#f4f4f5" stroke-width="2" style="cursor:pointer;" onclick="state.selectedPt=${i};render();" />`;
      }).join("")}
      <text x="${padL}" y="${H - 5}" fill="#71717a" font-size="10">${logs.length ? fmtDate(logs[0].date) : "Старт"}</text>
      <text x="${W - padR}" y="${H - 5}" text-anchor="end" fill="#34d399" font-size="10">${plan.length ? `Цель ${cfg.goal} кг` : ""}</text>
    </svg>
  `;
}

function renderPointBox(ex, logs) {
  if (!logs.length) return `<div class="dim" style="text-align:center;">Нет записей — нажми «Демо-данные» или запиши тренировку.</div>`;
  const idx = state.selectedPt !== null && logs[state.selectedPt] ? state.selectedPt : logs.length - 1;
  const l = logs[idx];
  const avg = l.reps.length ? l.reps.reduce((a, b) => a + b, 0) / l.reps.length : ex.repMin;
  return `
    <div style="background:var(--bg-input);border:1px solid var(--border);border-radius:10px;padding:9px 11px;font-size:12px;">
      <div class="row-between">
        <strong style="color:var(--text-main);">${fmtDate(l.date)}</strong>
        <span class="dim">1ПМ: <strong style="color:var(--text-main);">${calc1RM(l.weight, avg)} кг</strong> • Объём: <strong style="color:var(--text-main);">${calcVol(l)} кг</strong></span>
      </div>
      <div style="margin-top:3px;font-weight:600;color:var(--text-muted);">${l.weight} кг × ${l.reps.join(", ")}</div>
    </div>
  `;
}

function updatePlan(exId, field, val) {
  const n = parseFloat(val);
  if (isNaN(n) || n <= 0) return;
  const cfg = getExCfg(exId);
  state.data.exConfig[exId] = { ...cfg, [field]: roundW(n) };
  persist();
  render();
}

function saveManual(exId) {
  const dateStr = document.getElementById("m-date").value || new Date().toISOString().slice(0, 10);
  const weight = Math.max(0, parseFloat(document.getElementById("m-weight").value) || 0);
  const reps = document.getElementById("m-reps").value.split(/[\s,;]+/).map(n => parseInt(n, 10)).filter(n => !isNaN(n) && n > 0);
  if (!reps.length) { toast("Укажи повторения"); return; }
  if (!state.data.exLogs[exId]) state.data.exLogs[exId] = [];
  state.data.exLogs[exId].push({ date: new Date(dateStr).toISOString(), weight, reps });
  state.data.exLogs[exId].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (weight > 0) state.data.exConfig[exId] = { ...getExCfg(exId), weight };
  persist();
  haptic("success");
  toast("Запись добавлена");
  render();
}

function toggleDemo() {
  haptic("light");
  if (state.data.meta.hasDemo) {
    Object.keys(state.data.exLogs).forEach(k => {
      state.data.exLogs[k] = state.data.exLogs[k].filter(l => !l.demo);
      if (!state.data.exLogs[k].length) delete state.data.exLogs[k];
    });
    state.data.sessions = state.data.sessions.filter(s => !s.demo);
    state.data.meta.hasDemo = false;
    persist();
    toast("Демо-данные удалены");
    render();
    return;
  }
  const ago = d => new Date(Date.now() - d * 86400000).toISOString();
  const demo = {
    d3_e1: [
      { date: ago(21), weight: 55, reps: [9, 9, 8, 8], demo: true },
      { date: ago(14), weight: 57.5, reps: [9, 9, 9, 8], demo: true },
      { date: ago(7), weight: 57.5, reps: [10, 10, 10, 10], demo: true }
    ],
    d1_e1: [
      { date: ago(18), weight: 18.5, reps: [8, 8, 8], demo: true },
      { date: ago(11), weight: 18.5, reps: [10, 9, 9], demo: true },
      { date: ago(4), weight: 18.5, reps: [10, 10, 10], demo: true }
    ],
    d2_e1: [
      { date: ago(16), weight: 60, reps: [8, 8, 7, 7], demo: true },
      { date: ago(9), weight: 60, reps: [8, 8, 8, 7], demo: true }
    ],
    d1_e6: [
      { date: ago(20), weight: 30, reps: [10, 10, 9], demo: true },
      { date: ago(13), weight: 30, reps: [10, 10, 9], demo: true },
      { date: ago(6), weight: 30, reps: [10, 10, 9], demo: true }
    ]
  };
  Object.entries(demo).forEach(([k, arr]) => {
    state.data.exLogs[k] = [...(state.data.exLogs[k] || []), ...arr];
  });
  state.data.sessions.unshift(
    { id: 9001, date: ago(4), dayId: 1, title: "День 1 • ВЕРХ А", tonnage: 6420, setsDone: 25, prs: 1, demo: true },
    { id: 9002, date: ago(7), dayId: 3, title: "День 3 • ВЕРХ Б", tonnage: 7150, setsDone: 30, prs: 2, demo: true }
  );
  state.data.meta.hasDemo = true;
  persist();
  toast("Демо-данные загружены");
  render();
}

/* =========================================================================
   11. ВКЛАДКА 4: ХВАТ (ЭСПАНДЕР 100 КГ) + ТОЧНЫЙ ТАЙМЕР
   ========================================================================= */
let gripTimer = null;
let gripSec = 0;
let gripRunning = false;
let gripStartAt = 0;
let gripCue15 = false;
let gripCue20 = false;

function renderGrip() {
  const g = state.data.grip;
  const mode = state.gripMode;
  const maxS = mode === "15" ? 15 : 20;
  const shown = mode === "stopwatch" ? gripSec : Math.max(0, maxS - gripSec);
  const pct = Math.min(100, Math.round((gripSec / maxS) * 100));

  return `
    <div class="stack-md">
      <div>
        <h1 class="h2">Хват • Эспандер 100 кг</h1>
        <p class="muted" style="margin-top:3px;">Через 2-3 часа после зала или в дни отдыха</p>
      </div>

      <section class="card stack-sm">
        <div class="row-between">
          <div class="row" style="gap:7px;">
            <span class="dot" style="background:var(--coral);"></span>
            <span class="h3">Сила</span>
          </div>
          <span class="dim">после Низа + 1-2 дня отдыха</span>
        </div>
        <div>
          <div class="muted" style="margin-bottom:6px;">Силовые сжатия — 3×8-12</div>
          <div class="grid-3">
            ${g.checks.s1.map((done, i) => `
              <button class="btn-soft ${done ? "active-toggle" : ""}" onclick="toggleGripCheck('s1', ${i})">${done ? "✓ " : ""}Сет ${i + 1}</button>
            `).join("")}
          </div>
        </div>
        <div>
          <div class="muted" style="margin-bottom:6px;">Удержание — 2×макс (15-20 сек)</div>
          <div class="grid-2" style="margin-bottom:10px;">
            ${g.checks.s2.map((done, i) => `
              <button class="btn-soft ${done ? "active-toggle" : ""}" onclick="toggleGripCheck('s2', ${i})">${done ? "✓ " : ""}Подход ${i + 1}</button>
            `).join("")}
          </div>
          <div style="background:var(--bg-input);border:1px solid var(--border);border-radius:12px;padding:11px;">
            <div class="grid-3" style="margin-bottom:10px;">
              ${[["stopwatch", "Секундомер"], ["15", "15 сек"], ["20", "20 сек"]].map(([m, lbl]) => `
                <button class="mini-pill-btn ${mode === m ? "active" : ""}" onclick="setGripMode('${m}')">${lbl}</button>
              `).join("")}
            </div>
            <div class="row-between" style="margin-bottom:8px;">
              <div>
                <div id="grip-val" class="tabular" style="font-size:28px;font-weight:800;letter-spacing:-0.02em;">${shown} сек</div>
                <div class="dim">Рекорд: <strong style="color:var(--text-main);">${g.bestHoldSec} сек</strong></div>
              </div>
              <div class="row" style="gap:6px;">
                <button class="btn-primary" style="width:auto;padding:10px 18px;" onclick="toggleGripTimer()">${gripRunning ? "Стоп" : "Старт"}</button>
                <button class="btn-soft" onclick="resetGripTimer()">↺</button>
              </div>
            </div>
            <div class="pbar"><div id="grip-bar" class="pbar-fill" style="width:${pct}%;"></div></div>
          </div>
        </div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <div class="row" style="gap:7px;">
            <span class="dot" style="background:var(--emerald);"></span>
            <span class="h3">Пампинг</span>
          </div>
          <span class="dim">1-2 дня отдыха</span>
        </div>
        <div class="muted">Быстрые сжатия — 3×25-30</div>
        <div class="grid-3">
          ${g.checks.p1.map((done, i) => `
            <button class="btn-soft ${done ? "active-toggle" : ""}" onclick="toggleGripCheck('p1', ${i})">${done ? "✓ " : ""}Сет ${i + 1}</button>
          `).join("")}
        </div>
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <div class="row" style="gap:7px;">
            <span class="dot" style="background:var(--text-muted);"></span>
            <span class="h3">Восстановление</span>
          </div>
          <span class="dim">1-2 дня перед Верх А/Б</span>
        </div>
        <div class="muted">Полный отдых связок без эспандера</div>
        <button class="btn-soft" onclick="logGrip('Восстановление', 'Полный отдых связок')">Отметить день отдыха</button>
      </section>

      <button class="btn-primary" onclick="saveGrip()">Сохранить тренировку хвата ✓</button>

      ${g.logs.length ? `
        <section class="card stack-sm">
          <div class="h3">История хвата</div>
          ${g.logs.slice(0, 6).map(item => `
            <div style="padding-top:8px;border-top:1px solid var(--border);">
              <div style="font-size:13px;font-weight:600;">${esc(item.mode)}</div>
              <div class="dim">${fmtDate(item.date)} • ${esc(item.detail)}</div>
            </div>
          `).join("")}
        </section>
      ` : ""}
    </div>
  `;
}

function setGripMode(m) {
  resetGripTimer();
  state.gripMode = m;
  render();
}

function toggleGripCheck(grp, i) {
  haptic("light");
  state.data.grip.checks[grp][i] = !state.data.grip.checks[grp][i];
  persist();
  render();
}

function tickGrip() {
  if (!gripRunning) return;
  const mode = state.gripMode;
  const maxS = mode === "15" ? 15 : 20;
  gripSec = Math.floor((Date.now() - gripStartAt) / 1000);

  if (mode === "stopwatch") {
    if (gripSec >= 15 && !gripCue15) { gripCue15 = true; haptic("warning"); beep(760, 0.2); }
    if (gripSec >= 20 && !gripCue20) { gripCue20 = true; haptic("success"); beep(960, 0.3); }
  } else if (gripSec >= maxS) {
    gripSec = maxS;
    clearInterval(gripTimer);
    gripTimer = null;
    gripRunning = false;
    if (maxS > state.data.grip.bestHoldSec) {
      state.data.grip.bestHoldSec = maxS;
      persist();
    }
    haptic("success");
    beep(960, 0.35);
    toast(`Удержание ${maxS} сек выполнено`);
    render();
    return;
  }

  const vEl = document.getElementById("grip-val");
  const bEl = document.getElementById("grip-bar");
  if (vEl) vEl.textContent = `${mode === "stopwatch" ? gripSec : Math.max(0, maxS - gripSec)} сек`;
  if (bEl) bEl.style.width = `${Math.min(100, Math.round((gripSec / maxS) * 100))}%`;
}

function toggleGripTimer() {
  haptic("light");
  const mode = state.gripMode;
  const maxS = mode === "15" ? 15 : 20;

  if (gripRunning) {
    gripSec = Math.floor((Date.now() - gripStartAt) / 1000);
    clearInterval(gripTimer);
    gripTimer = null;
    gripRunning = false;
    if (gripSec > state.data.grip.bestHoldSec) {
      state.data.grip.bestHoldSec = gripSec;
      persist();
      haptic("success");
      toast(`Новый рекорд удержания: ${gripSec} сек`);
    }
    render();
    return;
  }

  if (mode !== "stopwatch" && gripSec >= maxS) gripSec = 0;
  gripStartAt = Date.now() - gripSec * 1000;
  gripCue15 = gripSec >= 15;
  gripCue20 = gripSec >= 20;
  gripRunning = true;
  render();
  gripTimer = setInterval(tickGrip, 250);
}

function resetGripTimer() {
  clearInterval(gripTimer);
  gripTimer = null;
  gripRunning = false;
  gripSec = 0;
  gripCue15 = false;
  gripCue20 = false;
  render();
}

function logGrip(mode, detail) {
  state.data.grip.logs.unshift({ id: Date.now(), date: new Date().toISOString(), mode, detail });
  if (state.data.grip.logs.length > 30) state.data.grip.logs = state.data.grip.logs.slice(0, 30);
  persist();
  haptic("success");
  toast(`Хват (${mode}) записан`);
  render();
}

function saveGrip() {
  const c = state.data.grip.checks;
  const p = c.s1.filter(Boolean).length + c.s2.filter(Boolean).length;
  const m = c.p1.filter(Boolean).length;
  if (p + m === 0) { toast("Отметь хотя бы один подход"); return; }
  logGrip(p >= m ? "Сила (100 кг)" : "Пампинг (100 кг)", `${p + m} подх.${gripSec ? ` • удерж. ${gripSec}с` : ""}`);
  state.data.grip.checks = { s1: [false, false, false], s2: [false, false], p1: [false, false, false] };
  resetGripTimer();
  persist();
}

/* =========================================================================
   12. ИСТОРИЯ И БЭКАП (JSON ЭКСПОРТ / ИМПОРТ)
   ========================================================================= */
function openBackupModal() {
  haptic("light");
  const jsonStr = JSON.stringify(state.data);
  const sessionsHtml = state.data.sessions.length
    ? state.data.sessions.slice(0, 8).map(s => `
        <div class="row-between" style="padding:7px 0;border-top:1px solid var(--border);">
          <div>
            <div style="font-size:12.5px;font-weight:600;">${esc(s.title)}</div>
            <div class="dim">${fmtDate(s.date)} • ${s.setsDone} подх. • ${s.tonnage} кг</div>
          </div>
          <button class="mini-pill-btn" style="color:var(--coral);" onclick="delSession(${s.id})">✕</button>
        </div>
      `).join("")
    : `<div class="dim">История тренировок пока пуста.</div>`;

  openModal(`
    <div class="stack-md">
      <div class="row-between">
        <h2 class="h2">История и бэкап</h2>
        <span class="badge ${Store.hasCloud() ? "badge-ready" : "badge-working"}">${Store.hasCloud() ? "CloudStorage" : "LocalStorage"}</span>
      </div>

      <div class="card" style="padding:12px;">
        <div class="h3" style="margin-bottom:6px;">Последние тренировки</div>
        ${sessionsHtml}
      </div>

      <div>
        <div class="dim" style="margin-bottom:4px;">JSON-бэкап (экспорт / импорт)</div>
        <textarea id="bk-json" class="field-textarea" rows="4" style="font-size:11px;font-family:monospace;">${esc(jsonStr)}</textarea>
      </div>

      <div class="grid-2">
        <button class="btn-soft" onclick="copyBackup()">Скопировать</button>
        <button class="btn-primary" style="padding:10px 12px;" onclick="importBackup()">Импорт JSON</button>
      </div>
    </div>
  `);
}

function delSession(id) {
  const target = state.data.sessions.find(s => s.id === id);
  state.data.sessions = state.data.sessions.filter(s => s.id !== id);

  // Удаляем связанные логи упражнений (по sessionId или по точному совпадению даты для старых записей)
  if (target) {
    Object.keys(state.data.exLogs).forEach(exId => {
      state.data.exLogs[exId] = state.data.exLogs[exId].filter(l => {
        if (l.sessionId !== undefined) return l.sessionId !== id;
        return l.date !== target.date;
      });
      if (!state.data.exLogs[exId].length) delete state.data.exLogs[exId];
    });
  }

  persist();
  openBackupModal();
  render();
}

async function copyBackup() {
  const ta = document.getElementById("bk-json");
  if (!ta) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(ta.value);
      toast("JSON скопирован");
      return;
    }
  } catch (_) {}

  ta.select();
  try {
    document.execCommand("copy");
    toast("JSON скопирован");
  } catch (_) {
    toast("Выдели текст и скопируй вручную");
  }
}

function importBackup() {
  const ta = document.getElementById("bk-json");
  if (!ta) return;
  try {
    const parsed = JSON.parse(ta.value.trim());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      toast("Нужен JSON-объект бэкапа");
      return;
    }
    state.data = mergeLoadedData(parsed);
    persist();
    closeModal();
    haptic("success");
    toast("Бэкап восстановлен");
    render();
  } catch (_) {
    toast("Неверный формат JSON");
  }
}

/* =========================================================================
   13. ЗАПУСК ПРИЛОЖЕНИЯ И СИНХРОНИЗАЦИЯ ТАЙМЕРОВ ПОСЛЕ ФОНА
   ========================================================================= */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    if (restTimer) tickRest();
    if (gripRunning) tickGrip();
  }
});

async function bootstrap() {
  initTelegram();
  const loaded = await Store.load();
  if (loaded) {
    state.data = mergeLoadedData(loaded);
  }
  state.workoutDayId = getInProgressDayId() || state.data.meta.nextDay || 1;
  render();
}

document.addEventListener("DOMContentLoaded", bootstrap);
