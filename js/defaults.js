/* =========================================================================
   RONIGYM 4.0 — Default Program & Shared Utilities
   ========================================================================= */

export const GROUP_COLORS = [
  "#fb923c", "#60a5fa", "#a78bfa", "#4ade80",
  "#fbbf24", "#f472b6", "#22d3ee", "#a1a1aa"
];

export const DEFAULT_PROGRAM = [
  {
    id: 1,
    short: "Верх А",
    title: "День 1 • ВЕРХ А",
    sub: "Грудь, спина, руки",
    groups: [
      {
        name: "Грудь",
        color: "#fb923c",
        exercises: [
          { id: "d1_e1", name: "Жим гантелей на наклонной", startWeight: 18.5, step: 1.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 26 },
          { id: "d1_e2", name: "Пек-дек", startWeight: 55, step: 5, sets: 4, repMin: 10, repMax: 12, goalDefault: 70 }
        ]
      },
      {
        name: "Спина",
        color: "#60a5fa",
        exercises: [
          { id: "d1_e3", name: "Тяга Т-грифа с упором груди, широкий хват", startWeight: 35, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 45 },
          { id: "d1_e4", name: "Тяга верх. блока, узкая V", startWeight: 40, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 52.5 },
          { id: "d1_e5", name: "Пуловер с канатом", startWeight: 22.5, step: 2.5, sets: 3, repMin: 12, repMax: 15, note: "20-25", goalDefault: 30 }
        ]
      },
      {
        name: "Руки",
        color: "#a78bfa",
        exercises: [
          { id: "d1_e6", name: "Бицепс на скамье Скотта", startWeight: 30, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 40 },
          { id: "d1_e7", name: "Разгибания гантели из-за головы", startWeight: 21, step: 1.5, sets: 3, repMin: 12, repMax: 15, goalDefault: 27 },
          { id: "d1_e8", name: "Разгибания на трицепс в блоке", startWeight: 40, step: 2.5, sets: 3, repMin: 12, repMax: 15, goalDefault: 52.5 }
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
        name: "Ноги",
        color: "#4ade80",
        exercises: [
          { id: "d2_e1", name: "Присед со штангой", startWeight: 60, step: 2.5, sets: 4, repMin: 8, repMax: 8, goalDefault: 80 },
          { id: "d2_e2", name: "Платформа (ноги высоко и широко)", startWeight: 0, step: 5, sets: 4, repMin: 10, repMax: 12, note: "3-4×10-12", goalDefault: 120 },
          { id: "d2_e3", name: "Сгибания ног лежа/сидя", startWeight: 40, step: 2.5, sets: 5, repMin: 10, repMax: 12, note: "или 4×10-12 + гиперэкстензия", goalDefault: 55 },
          { id: "d2_e4", name: "Разгибания ног в тренажере", startWeight: 80, step: 5, sets: 3, repMin: 12, repMax: 15, goalDefault: 95 },
          { id: "d2_e5", name: "Икры", startWeight: 70, step: 5, sets: 3, repMin: 15, repMax: 15, goalDefault: 90 }
        ]
      },
      {
        name: "Плечи",
        color: "#fbbf24",
        exercises: [
          { id: "d2_e6", name: "Жим гантелей сидя", startWeight: 10, step: 1.5, sets: 3, repMin: 12, repMax: 12, goalDefault: 17.5 },
          { id: "d2_e7", name: "Махи гантелями в стороны", startWeight: 7, step: 1, sets: 3, repMin: 12, repMax: 15, goalDefault: 11 },
          { id: "d2_e8", name: "Махи на заднюю дельту лежа", startWeight: 8, step: 1, sets: 3, repMin: 12, repMax: 12, goalDefault: 12 }
        ]
      },
      {
        name: "Трапеции",
        color: "#d97706",
        exercises: [
          { id: "d2_e9", name: "Шраги с гантелями", startWeight: 16, step: 2, sets: 3, repMin: 12, repMax: 15, goalDefault: 24 }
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
        name: "Грудь",
        color: "#fb923c",
        exercises: [
          { id: "d3_e1", name: "Жим штанги лежа", startWeight: 57.5, step: 2.5, sets: 4, repMin: 8, repMax: 10, note: "55-60 | макс 70×2", goalDefault: 70 },
          { id: "d3_e2", name: "Жим штанги на наклонной", startWeight: 40, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 52.5 },
          { id: "d3_e3", name: "Пек-дек", startWeight: 50, step: 5, sets: 3, repMin: 10, repMax: 10, goalDefault: 65 }
        ]
      },
      {
        name: "Спина",
        color: "#60a5fa",
        exercises: [
          { id: "d3_e4", name: "Тяга Т-грифа без упора, узкий хват", startWeight: 30, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 45 },
          { id: "d3_e5", name: "Тяга горизонт. блока, широкий/средний хват", startWeight: 40, step: 2.5, sets: 3, repMin: 8, repMax: 10, goalDefault: 52.5 },
          { id: "d3_e6", name: "Тяга верх. блока, широкий хват", startWeight: 37.5, step: 2.5, sets: 3, repMin: 10, repMax: 12, note: "35-40", goalDefault: 50 }
        ]
      },
      {
        name: "Руки",
        color: "#a78bfa",
        exercises: [
          { id: "d3_e7", name: "Подъем штанги на бицепс стоя", startWeight: 30, step: 2.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 40 },
          { id: "d3_e8", name: "Молоточки с гантелями", startWeight: 13.5, step: 1.5, sets: 3, repMin: 10, repMax: 12, goalDefault: 18 },
          { id: "d3_e9", name: "Разгибания на трицепс в блоке", startWeight: 40, step: 2.5, sets: 4, repMin: 12, repMax: 15, goalDefault: 52.5 }
        ]
      },
      {
        name: "Пресс",
        color: "#a1a1aa",
        exercises: [
          { id: "d3_e10", name: "Скручивания лежа", startWeight: 0, step: 2.5, sets: 3, repMin: 15, repMax: 20, goalDefault: 10 }
        ]
      }
    ]
  }
];

export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function uid(prefix = "ex") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

export function roundW(v) {
  return Math.round((Number(v) || 0) * 10) / 10;
}

export function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  } catch (_) {
    return String(iso || "");
  }
}

export function fmtDateFull(iso) {
  try {
    return new Date(iso).toLocaleDateString("ru-RU", {
      weekday: "short", day: "numeric", month: "short"
    });
  } catch (_) {
    return String(iso || "");
  }
}

export function fmtMMSS(sec) {
  const sAll = Math.max(0, Math.floor(sec));
  const m = Math.floor(sAll / 60);
  const s = sAll % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function fmtWeight(val, unit = "kg") {
  const n = roundW(val);
  const label = unit === "lb" ? "фунт" : "кг";
  return `${n} ${label}`;
}

export function fmtUnitShort(unit = "kg") {
  return unit === "lb" ? "lb" : "кг";
}

export function splitUtf8Chunks(str, maxBytes = 3800) {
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
  if (cur) chunks.push(cur);
  return chunks;
}

let audioCtx = null;
export function beep(freq = 880, dur = 0.22) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}
