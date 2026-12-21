/* =========================================================================
   RONIGYM 4.0 — Workout View (Drafts, Steppers, Copy Prev, Auto Rest)
   ========================================================================= */

import { esc, fmtDate, fmtUnitShort, plural, roundW } from "../defaults.js";
import {
  state, getProgram, getDayById, getExCfg, getExLogs,
  getUnit, haptic, persist, countDraftDone
} from "../store.js";
import { evalProg } from "../progression.js";
import { startRest, stopRest } from "../timer.js";
import { openModal, closeModal, render, switchTab, toast } from "../ui.js";

export function ensureDraft(dayId) {
  const day = getDayById(dayId);
  if (!day) return null;
  if (!state.data.drafts[day.id]) {
    state.data.drafts[day.id] = {
      dayId: day.id,
      startedAt: Date.now(),
      updatedAt: Date.now(),
      sets: {}
    };
  }
  const draft = state.data.drafts[day.id];
  if (!draft.sets) draft.sets = {};

  (day.groups || []).forEach(g => {
    (g.exercises || []).forEach(ex => {
      if (!Array.isArray(draft.sets[ex.id]) || !draft.sets[ex.id].length) {
        const cfg = getExCfg(ex.id);
        const logs = getExLogs(ex.id);
        const lastSets = logs.length ? logs[logs.length - 1].sets || [] : [];
        const count = Math.max(1, Number(ex.sets) || 3);
        draft.sets[ex.id] = Array.from({ length: count }, (_, idx) => {
          const prev = lastSets[idx] || lastSets[lastSets.length - 1];
          return {
            w: cfg.weight,
            r: prev ? Number(prev.r) || Number(ex.repMin) || 8 : Number(ex.repMin) || 8,
            done: false
          };
        });
      }
    });
  });

  return draft;
}

export function renderWorkout() {
  const prog = getProgram();
  const day = getDayById(state.workoutDayId) || prog[0];
  if (!day) {
    return `<div class="card stack-sm" style="text-align:center;">
      <div style="font-weight:700;">Нет тренировочных дней</div>
      <button type="button" class="btn-primary" data-action="open-program">Создать день</button>
    </div>`;
  }

  const draft = ensureDraft(day.id);
  const unit = fmtUnitShort(getUnit());

  let totalSets = 0;
  let doneSets = 0;
  (day.groups || []).forEach(g => {
    (g.exercises || []).forEach(ex => {
      const arr = draft.sets[ex.id] || [];
      totalSets += arr.length;
      doneSets += arr.filter(s => s && s.done).length;
    });
  });
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

  const chipsHtml = prog.map(d => {
    const dDone = countDraftDone(state.data.drafts[d.id]);
    return `
      <button type="button" class="chip ${d.id === day.id ? "active" : ""}" data-action="workout-day" data-day-id="${d.id}">
        <span>${esc(d.short || d.title)}</span>
        ${dDone > 0 ? `<span class="dot" style="background:var(--amber);"></span>` : ""}
      </button>
    `;
  }).join("");

  const groupsHtml = (day.groups || []).map(g => {
    const exCards = (g.exercises || []).map(ex => {
      const cfg = getExCfg(ex.id);
      const info = evalProg(ex.id);
      const logs = getExLogs(ex.id);
      const last = logs.length ? logs[logs.length - 1] : null;
      const arr = draft.sets[ex.id] || [];
      const exDone = arr.filter(s => s && s.done).length;
      const isComplete = arr.length > 0 && exDone === arr.length;
      const repTarget = ex.repMin === ex.repMax ? `${ex.repMin}` : `${ex.repMin}–${ex.repMax}`;

      const prevText = last && Array.isArray(last.sets) && last.sets.length
        ? `${fmtDate(last.date)}: ${last.sets.map(s => `${roundW(s.w)}×${s.r}`).join("  •  ")}`
        : `Ещё не было записей • цель ${ex.sets}×${repTarget}`;

      const rowsHtml = arr.map((s, idx) => `
        <div class="set-row ${s.done ? "is-done" : ""}">
          <div class="set-num tabular">${idx + 1}</div>
          <div class="stepper">
            <button type="button" class="step-btn" data-action="set-step" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="w" data-delta="${-cfg.step}" aria-label="Уменьшить вес">−</button>
            <input type="number" step="0.5" inputmode="decimal" class="step-input tabular" value="${roundW(s.w)}"
              data-change="set-input" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="w" aria-label="Вес (${unit})" />
            <button type="button" class="step-btn" data-action="set-step" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="w" data-delta="${cfg.step}" aria-label="Увеличить вес">+</button>
          </div>
          <div class="stepper">
            <button type="button" class="step-btn" data-action="set-step" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="r" data-delta="-1" aria-label="Уменьшить повторы">−</button>
            <input type="number" step="1" inputmode="numeric" class="step-input tabular" value="${Number(s.r) || 0}"
              data-change="set-input" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="r" aria-label="Повторы" />
            <button type="button" class="step-btn" data-action="set-step" data-ex-id="${esc(ex.id)}" data-idx="${idx}" data-field="r" data-delta="1" aria-label="Увеличить повторы">+</button>
          </div>
          <button type="button" class="done-btn ${s.done ? "is-done" : ""}" data-action="set-toggle" data-ex-id="${esc(ex.id)}" data-idx="${idx}" aria-label="Отметить подход">
            ${s.done ? "✓" : "○"}
          </button>
        </div>
      `).join("");

      return `
        <div class="ex-card ${isComplete ? "is-complete" : ""}">
          <div class="row-between" style="align-items:flex-start;">
            <div style="min-width:0;">
              <div class="ex-title">${esc(ex.name)}</div>
              <div class="row wrap" style="gap:6px;margin-top:5px;">
                <span class="badge ${info.badgeClass}">${esc(info.label)}</span>
                <span class="dim">${ex.sets}×${repTarget} • шаг ${cfg.step} ${unit}</span>
              </div>
            </div>
            <button type="button" class="mini-pill-btn" data-action="nav" data-tab="progress" data-ex-id="${esc(ex.id)}" title="График">📈</button>
          </div>

          <div class="ex-prev row-between">
            <span class="truncate">${esc(prevText)}</span>
            ${last && last.sets?.length ? `<button type="button" style="color:var(--green);font-weight:700;font-size:11px;white-space:nowrap;" data-action="copy-prev" data-ex-id="${esc(ex.id)}">Повторить</button>` : ""}
          </div>

          ${ex.note ? `<div class="dim" style="margin-top:5px;font-style:italic;">${esc(ex.note)}</div>` : ""}

          <div style="margin-top:8px;">
            <div class="set-row" style="padding:2px 0 4px;border-top:none;">
              <div class="dim" style="text-align:center;">#</div>
              <div class="dim" style="text-align:center;">Вес (${unit})</div>
              <div class="dim" style="text-align:center;">Повторы</div>
              <div></div>
            </div>
            ${rowsHtml}
          </div>

          <div class="row-between" style="margin-top:6px;">
            <button type="button" class="btn-ghost" data-action="set-add" data-ex-id="${esc(ex.id)}">+ Подход</button>
            ${arr.length > 1 ? `<button type="button" class="btn-ghost" data-action="set-remove" data-ex-id="${esc(ex.id)}">− Убрать</button>` : ""}
          </div>
        </div>
      `;
    }).join("");

    return `
      <section class="stack-xs">
        <div class="row" style="gap:7px;padding:0 2px;">
          <span class="dot" style="background:${esc(g.color || "#60a5fa")};"></span>
          <h3 class="h3">${esc(g.name)}</h3>
        </div>
        <div class="stack-sm">${exCards}</div>
      </section>
    `;
  }).join("");

  return `
    <div class="stack-md">
      <div class="chip-scroll">${chipsHtml}</div>

      <section class="card stack-xs" style="padding:12px 14px;">
        <div class="row-between">
          <div>
            <div style="font-weight:800;font-size:15px;">${esc(day.title || day.short)}</div>
            <div class="dim">${doneSets} из ${totalSets} ${plural(totalSets, "подхода", "подходов", "подходов")} (${pct}%)</div>
          </div>
          <div class="row" style="gap:6px;">
            ${doneSets > 0 ? `<button type="button" class="mini-pill-btn" data-action="clear-draft">Сброс</button>` : ""}
            <button type="button" class="mini-pill-btn" data-action="rest-preset" data-sec="${state.data.meta.restDefault || 90}">⏱ ${state.data.meta.restDefault || 90}с</button>
          </div>
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%;"></div></div>
      </section>

      ${groupsHtml}

      <button type="button" class="btn-primary" style="margin-top:4px;" data-action="finish-workout">
        Завершить тренировку (${doneSets})
      </button>
    </div>
  `;
}

export function stepSetField(exId, idx, field, delta) {
  const draft = ensureDraft(state.workoutDayId);
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  const d = Number(delta) || 0;
  if (field === "w") s.w = Math.max(0, roundW((Number(s.w) || 0) + d));
  else s.r = Math.max(0, Math.round((Number(s.r) || 0) + d));
  draft.updatedAt = Date.now();
  haptic("light");
  persist();
  render();
}

export function updateSetInput(exId, idx, field, val) {
  const draft = ensureDraft(state.workoutDayId);
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  const n = Number(String(val).replace(",", "."));
  if (field === "w") s.w = Math.max(0, roundW(Number.isNaN(n) ? 0 : n));
  else s.r = Math.max(0, Math.round(Number.isNaN(n) ? 0 : n));
  draft.updatedAt = Date.now();
  persist();
}

export function toggleSetDone(exId, idx) {
  const draft = ensureDraft(state.workoutDayId);
  const s = draft?.sets?.[exId]?.[idx];
  if (!s) return;
  s.done = !s.done;
  draft.updatedAt = Date.now();
  if (s.done) {
    haptic("medium");
    if (state.data.meta.autoRest !== false) {
      startRest(state.data.meta.restDefault || 90);
    }
  } else {
    haptic("light");
  }
  persist();
  render();
}

export function copyPrevToEx(exId) {
  const draft = ensureDraft(state.workoutDayId);
  const logs = getExLogs(exId);
  const last = logs.length ? logs[logs.length - 1] : null;
  if (!draft || !last?.sets?.length) return;
  draft.sets[exId] = last.sets.map(s => ({
    w: roundW(s.w),
    r: Number(s.r) || 0,
    done: false
  }));
  draft.updatedAt = Date.now();
  haptic("light");
  persist();
  toast("Веса и повторы скопированы");
  render();
}

export function addSetRow(exId) {
  const draft = ensureDraft(state.workoutDayId);
  if (!draft) return;
  const arr = draft.sets[exId] || [];
  const last = arr[arr.length - 1] || { w: getExCfg(exId).weight, r: 8 };
  arr.push({ w: roundW(last.w), r: Number(last.r) || 8, done: false });
  draft.sets[exId] = arr;
  draft.updatedAt = Date.now();
  persist();
  render();
}

export function removeSetRow(exId) {
  const draft = ensureDraft(state.workoutDayId);
  const arr = draft?.sets?.[exId];
  if (!arr || arr.length <= 1) return;
  arr.pop();
  draft.updatedAt = Date.now();
  persist();
  render();
}

export function clearCurrentDraft() {
  const day = getDayById(state.workoutDayId);
  if (!day) return;
  delete state.data.drafts[day.id];
  stopRest();
  persist();
  toast("Черновик сброшен");
  render();
}

export function finishWorkout() {
  const prog = getProgram();
  const day = getDayById(state.workoutDayId);
  const draft = day ? state.data.drafts[day.id] : null;
  if (!day || !draft) return;

  const doneCount = countDraftDone(draft);
  if (!doneCount) {
    toast("Отметь хотя бы один подход");
    return;
  }

  const nowIso = new Date().toISOString();
  const sessionId = Date.now();
  const durationMin = draft.startedAt
    ? Math.max(1, Math.round((Date.now() - draft.startedAt) / 60000))
    : null;

  let tonnage = 0;
  let setsDone = 0;
  const upgraded = [];

  (day.groups || []).forEach(g => {
    (g.exercises || []).forEach(ex => {
      const doneSets = (draft.sets[ex.id] || [])
        .filter(s => s && s.done)
        .map(s => ({ w: roundW(s.w), r: Number(s.r) || 0 }));
      if (!doneSets.length) return;

      setsDone += doneSets.length;
      tonnage += doneSets.reduce((sum, s) => sum + s.w * s.r, 0);

      if (!state.data.exLogs[ex.id]) state.data.exLogs[ex.id] = [];
      state.data.exLogs[ex.id].push({ date: nowIso, sessionId, sets: doneSets });

      const maxW = Math.max(...doneSets.map(s => s.w));
      if (!state.data.exConfig[ex.id]) state.data.exConfig[ex.id] = {};
      if (state.data.exConfig[ex.id].weight === undefined || maxW > state.data.exConfig[ex.id].weight) {
        state.data.exConfig[ex.id].weight = maxW;
      }

      const info = evalProg(ex.id);
      if (info.ready) upgraded.push({ ex, info });
    });
  });

  state.data.sessions.unshift({
    id: sessionId,
    dayId: day.id,
    title: day.title || day.short,
    date: nowIso,
    setsDone,
    tonnage: Math.round(tonnage),
    durationMin
  });

  const curIdx = prog.findIndex(d => d.id === day.id);
  state.data.meta.nextDay = prog[(curIdx + 1) % prog.length]?.id || prog[0]?.id || 1;
  delete state.data.drafts[day.id];
  stopRest();
  persist();
  haptic("success");

  const unit = fmtUnitShort(getUnit());
  openModal(`
    <div class="stack-md">
      <div style="text-align:center;">
        <div style="font-size:34px;">🔥</div>
        <h2 class="h1" style="margin-top:4px;">Тренировка сохранена!</h2>
        <div class="dim" style="margin-top:3px;">${esc(day.title || day.short)}</div>
      </div>

      <div class="grid-3">
        <div class="stat-tile" style="text-align:center;">
          <div class="stat-value tabular">${setsDone}</div>
          <div class="stat-label">${plural(setsDone, "подход", "подхода", "подходов")}</div>
        </div>
        <div class="stat-tile" style="text-align:center;">
          <div class="stat-value tabular">${Math.round(tonnage)}</div>
          <div class="stat-label">тоннаж (${unit})</div>
        </div>
        <div class="stat-tile" style="text-align:center;">
          <div class="stat-value tabular">${durationMin || "—"}</div>
          <div class="stat-label">мин</div>
        </div>
      </div>

      ${upgraded.length ? `
        <div class="card stack-xs" style="border-color:rgba(52,211,153,0.4);">
          <div style="font-weight:700;color:var(--green);font-size:13px;">Можно повысить вес в следующий раз:</div>
          ${upgraded.map(({ ex, info }) => `
            <div class="row-between">
              <span class="truncate" style="font-size:13px;">${esc(ex.name)}</span>
              <span class="badge badge-ready">${info.cfg.weight} → ${info.nextW}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}

      <button type="button" class="btn-primary" data-action="modal-close-home">На главную</button>
    </div>
  `);
  render();
}
