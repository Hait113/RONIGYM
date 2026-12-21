/* =========================================================================
   RONIGYM 4.0 — Double Progression Engine & Analytics
   ========================================================================= */

import { roundW } from "./defaults.js";
import { state, getExById, getExCfg, getExLogs, persist } from "./store.js";

export function calc1RM(w, r) {
  const weight = Number(w) || 0;
  const reps = Number(r) || 0;
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return roundW(weight);
  return roundW(weight * (1 + reps / 30));
}

export function calcVol(log) {
  if (!log || !Array.isArray(log.sets)) return 0;
  return Math.round(
    log.sets.reduce((sum, s) => sum + (Number(s.w) || 0) * (Number(s.r) || 0), 0)
  );
}

export function getBestSet(logs) {
  let best = { w: 0, r: 0, e1rm: 0, date: null };
  (logs || []).forEach(log => {
    (log.sets || []).forEach(s => {
      const w = Number(s.w) || 0;
      const r = Number(s.r) || 0;
      const e = calc1RM(w, r);
      if (w > best.w || (w === best.w && r > best.r)) {
        best = { w, r, e1rm: e, date: log.date };
      }
    });
  });
  return best;
}

export function evalProg(exId) {
  const ex = getExById(exId);
  if (!ex) return { status: "start", label: "Нет данных", badgeClass: "badge-working", nextW: 0, cfg: { weight: 0, step: 2.5, goal: 0 }, last: null, ready: false };

  const cfg = getExCfg(exId);
  const logs = getExLogs(exId);
  const last = logs.length ? logs[logs.length - 1] : null;
  const repMin = Number(ex.repMin) || 8;
  const repMax = Number(ex.repMax) || repMin;
  const targetSets = Number(ex.sets) || 3;

  if (!last || !Array.isArray(last.sets) || !last.sets.length) {
    return {
      status: "start",
      label: "Первый раз",
      hint: `Цель: ${targetSets}×${repMin === repMax ? repMin : `${repMin}-${repMax}`}`,
      badgeClass: "badge-working",
      nextW: cfg.weight,
      cfg,
      last: null,
      ready: false
    };
  }

  const sets = last.sets;
  const workSets = sets.filter(s => (Number(s.w) || 0) >= cfg.weight - 0.01);
  const allHitMax =
    sets.length >= targetSets &&
    workSets.length >= targetSets &&
    workSets.slice(0, targetSets).every(s => (Number(s.r) || 0) >= repMax);

  if (allHitMax) {
    const nextW = roundW(cfg.weight + cfg.step);
    return {
      status: "ready",
      label: `Пора +${cfg.step}`,
      hint: `Все ${targetSets} подх. ≥ ${repMax} повт. — переходи на ${nextW}`,
      badgeClass: "badge-ready",
      nextW,
      cfg,
      last,
      ready: true
    };
  }

  const minReps = Math.min(...sets.map(s => Number(s.r) || 0));
  if (sets.length >= targetSets && minReps >= repMin) {
    return {
      status: "working",
      label: `Дотяни до ${repMax}`,
      hint: `Рабочий вес ${cfg.weight} • осталось поднять повторы`,
      badgeClass: "badge-amber",
      nextW: cfg.weight,
      cfg,
      last,
      ready: false
    };
  }

  return {
    status: "hold",
    label: "Закрепи вес",
    hint: `Цель: ${targetSets}×${repMin === repMax ? repMin : `${repMin}-${repMax}`} с ${cfg.weight}`,
    badgeClass: "badge-working",
    nextW: cfg.weight,
    cfg,
    last,
    ready: false
  };
}

export function applyIncrease(exId) {
  const info = evalProg(exId);
  if (!info.ready) return false;
  if (!state.data.exConfig[exId]) state.data.exConfig[exId] = {};
  state.data.exConfig[exId].weight = info.nextW;
  state.data.exConfig[exId].step = info.cfg.step;
  state.data.exConfig[exId].goal = info.cfg.goal;
  persist();
  return info.nextW;
}

export function calcWeekCount() {
  const now = new Date();
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  return state.data.sessions.filter(s => {
    const ts = new Date(s.date).getTime();
    return !Number.isNaN(ts) && ts >= weekAgo;
  }).length;
}

export function calcTotalTonnage() {
  return Math.round(
    state.data.sessions.reduce((sum, s) => sum + (Number(s.tonnage) || 0), 0)
  );
}
