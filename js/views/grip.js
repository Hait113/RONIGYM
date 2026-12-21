/* =========================================================================
   RONIGYM 4.0 — Grip View (Expander Tracker & Timer)
   ========================================================================= */

import { esc, fmtDate } from "../defaults.js";
import { state, haptic, persist } from "../store.js";
import { getGripState, startGrip, stopGrip, setGripCallbacks } from "../timer.js";
import { render, toast } from "../ui.js";

function updateClockDOM(sec) {
  const el = document.getElementById("grip-clock");
  if (el) el.textContent = `${Number(sec).toFixed(1)}с`;
}

function recordGripHold(sec) {
  const rounded = Math.round(sec * 10) / 10;
  if (rounded < 1) return;
  const isPR = rounded > (state.data.grip.bestHoldSec || 0);
  if (isPR) state.data.grip.bestHoldSec = rounded;
  state.data.grip.logs.unshift({ date: new Date().toISOString(), sec: rounded });
  state.data.grip.logs = state.data.grip.logs.slice(0, 30);
  persist();
  toast(isPR ? `Новый рекорд хвата: ${rounded}с!` : `Записано: ${rounded}с`);
  render();
}

setGripCallbacks(
  shown => updateClockDOM(shown),
  finished => recordGripHold(finished)
);

export function renderGrip() {
  const g = state.data.grip;
  const gs = getGripState();
  const mode = state.gripMode;
  const customSec = Math.max(1, Math.round(Number(g.customSec) || 30));
  const targetSec = mode === "stopwatch" ? 0 : (mode === "custom" ? customSec : Number(mode));
  const displaySec = gs.running
    ? (gs.durationSec > 0 ? Math.max(0, gs.durationSec - gs.elapsedSec) : gs.elapsedSec)
    : targetSec;

  const groups = [
    { key: "s1", label: "Сжатия (основной хват)" },
    { key: "s2", label: "Обратный хват" },
    { key: "p1", label: "Удержание на максимум" }
  ];

  const checksHtml = groups.map(grp => {
    const arr = Array.isArray(g.checks[grp.key]) ? g.checks[grp.key] : [false, false, false];
    return `
      <div class="stack-xs">
        <div class="dim" style="font-weight:600;">${esc(grp.label)}</div>
        <div class="row">
          ${arr.map((done, idx) => `
            <button type="button" class="check-chip ${done ? "is-done" : ""}" data-action="grip-check" data-key="${grp.key}" data-idx="${idx}">
              ${done ? "✓" : `${idx + 1}`}
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");

  const logsHtml = (g.logs || []).slice(0, 6).map(l => `
    <div class="row-between" style="padding:6px 0;border-top:1px solid var(--border);">
      <span class="dim">${esc(fmtDate(l.date))}</span>
      <span style="font-weight:700;" class="tabular">${Number(l.sec).toFixed(1)} с</span>
    </div>
  `).join("");

  return `
    <div class="stack-md">
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="h2">Трекер хвата</h2>
          <span class="badge badge-ready">Рекорд: ${Number(g.bestHoldSec || 0).toFixed(1)}с</span>
        </div>

        <div class="seg">
          <button type="button" class="seg-btn ${mode === "stopwatch" ? "active" : ""}" data-action="grip-mode" data-mode="stopwatch">Секунд.</button>
          <button type="button" class="seg-btn ${mode === "15" ? "active" : ""}" data-action="grip-mode" data-mode="15">15с</button>
          <button type="button" class="seg-btn ${mode === "20" ? "active" : ""}" data-action="grip-mode" data-mode="20">20с</button>
          <button type="button" class="seg-btn ${mode === "custom" ? "active" : ""}" data-action="grip-mode" data-mode="custom">Своё</button>
        </div>

        ${mode === "custom" && !gs.running ? `
          <div class="row-between" style="gap:10px;padding:2px 2px 0;">
            <span class="dim" style="white-space:nowrap;">Таймер (сек):</span>
            <div class="stepper" style="max-width:168px;">
              <button type="button" class="step-btn" data-action="grip-custom-step" data-delta="-5" aria-label="Уменьшить">−</button>
              <input id="grip-custom-input" type="number" min="1" max="3600" inputmode="numeric" class="step-input tabular" value="${customSec}" data-change="grip-custom-input" aria-label="Своё время в секундах" />
              <button type="button" class="step-btn" data-action="grip-custom-step" data-delta="5" aria-label="Увеличить">+</button>
            </div>
          </div>
        ` : ""}

        <div id="grip-clock" class="grip-clock tabular">${displaySec.toFixed(1)}с</div>

        ${gs.running
          ? `<button type="button" class="btn-danger" style="width:100%;" data-action="grip-stop">Стоп и сохранить</button>`
          : `<button type="button" class="btn-primary" data-action="grip-start">Старт</button>`
        }
      </section>

      <section class="card stack-sm">
        <div class="row-between">
          <h3 class="h3">Чек-лист тренировки</h3>
          <button type="button" class="btn-ghost" data-action="grip-reset-checks">Сброс</button>
        </div>
        ${checksHtml}
      </section>

      ${logsHtml ? `
        <section class="card stack-xs">
          <h3 class="h3" style="margin-bottom:4px;">Последние удержания</h3>
          ${logsHtml}
        </section>
      ` : ""}
    </div>
  `;
}

export function setGripCustomSec(val) {
  const sec = Math.max(1, Math.min(3600, Math.round(Number(val) || 30)));
  state.data.grip.customSec = sec;
  persist();
  render();
}

export function stepGripCustomSec(delta) {
  const cur = Math.max(1, Math.round(Number(state.data.grip.customSec) || 30));
  const next = Math.max(1, Math.min(3600, cur + Number(delta || 0)));
  state.data.grip.customSec = next;
  haptic("light");
  persist();
  render();
}

export function handleGripStart() {
  const modeArg = state.gripMode === "custom"
    ? String(Math.max(1, Math.round(Number(state.data.grip.customSec) || 30)))
    : state.gripMode;
  startGrip(modeArg);
  render();
}

export function handleGripStop() {
  const sec = stopGrip();
  haptic("medium");
  if (state.gripMode === "stopwatch" && sec >= 1) {
    recordGripHold(sec);
  } else {
    render();
  }
}

export function toggleGripCheck(key, idx) {
  const arr = state.data.grip.checks[key];
  if (!Array.isArray(arr)) return;
  arr[idx] = !arr[idx];
  haptic("light");
  persist();
  render();
}

export function resetGripChecks() {
  state.data.grip.checks = {
    s1: [false, false, false],
    s2: [false, false],
    p1: [false, false, false]
  };
  persist();
  render();
}
