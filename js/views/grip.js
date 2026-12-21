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
  const displaySec = gs.running
    ? (gs.durationSec > 0 ? Math.max(0, gs.durationSec - gs.elapsedSec) : gs.elapsedSec)
    : (mode === "stopwatch" ? 0 : Number(mode));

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
        </div>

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

export function handleGripStart() {
  startGrip(state.gripMode);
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
