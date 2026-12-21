/* =========================================================================
   RONIGYM 4.0 — Default Program & Shared Utilities
   ========================================================================= */

export const GROUP_COLORS = [
  "#fb923c", "#60a5fa", "#a78bfa", "#4ade80",
  "#fbbf24", "#f472b6", "#22d3ee", "#a1a1aa"
];

export const DEFAULT_PROGRAM = [];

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
