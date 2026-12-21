/* =========================================================================
   RONIGYM 4.0 — Progress View (Charts + History by Dates)
   ========================================================================= */

import { esc, fmtDateFull, fmtUnitShort, plural, roundW } from "../defaults.js";
import { state, getAllExercises, getExById, getExCfg, getExLogs, getUnit, persist } from "../store.js";
import { calc1RM, calcVol, evalProg, getBestSet } from "../progression.js";
import { renderSVGChart } from "../charts.js";
import { render, toast } from "../ui.js";

function renderChartsTab() {
  const allEx = getAllExercises();
  if (!allEx.length) {
    return `<div class="card dim" style="text-align:center;">Добавь упражнения в редакторе программы, чтобы видеть прогресс.</div>`;
  }

  const ex = getExById(state.selectedExId) || allEx[0];
  state.selectedExId = ex.id;
  const cfg = getExCfg(ex.id);
  const logs = getExLogs(ex.id);
  const info = evalProg(ex.id);
  const best = getBestSet(logs);
  const unit = fmtUnitShort(getUnit());

  const chipsHtml = allEx.map(item => `
    <button type="button" class="chip ${item.id === ex.id ? "active" : ""}" data-action="select-ex" data-ex-id="${esc(item.id)}">
      <span class="dot" style="background:${esc(item.groupColor)};"></span>
      <span>${esc(item.name)}</span>
    </button>
  `).join("");

  const activeIdx = state.selectedPt !== null && state.selectedPt < logs.length
    ? state.selectedPt
    : (logs.length ? logs.length - 1 : null);
  const activeLog = activeIdx !== null ? logs[activeIdx] : null;

  const ptHtml = activeLog ? `
    <div class="card" style="padding:11px 13px;">
      <div class="row-between">
        <span style="font-weight:700;font-size:13px;">${esc(fmtDateFull(activeLog.date))}</span>
        <span class="dim">объём ${calcVol(activeLog)} ${unit}</span>
      </div>
      <div class="dim" style="margin-top:4px;">
        ${(activeLog.sets || []).map(s => `${roundW(s.w)}×${s.r} (1ПМ ~${calc1RM(s.w, s.r)})`).join("  •  ")}
      </div>
    </div>
  ` : "";

  return `
    <div class="stack-md">
      <div class="chip-scroll">${chipsHtml}</div>

      <section class="card stack-sm">
        <div class="row-between" style="align-items:flex-start;">
          <div style="min-width:0;">
            <div class="h2">${esc(ex.name)}</div>
            <div class="dim" style="margin-top:2px;">${esc(ex.dayShort)} • ${esc(ex.groupName)}</div>
          </div>
          <span class="badge ${info.badgeClass}">${esc(info.label)}</span>
        </div>

        <div class="seg">
          <button type="button" class="seg-btn ${state.chartMetric === "weight" ? "active" : ""}" data-action="chart-metric" data-metric="weight">Вес</button>
          <button type="button" class="seg-btn ${state.chartMetric === "e1rm" ? "active" : ""}" data-action="chart-metric" data-metric="e1rm">1ПМ</button>
          <button type="button" class="seg-btn ${state.chartMetric === "volume" ? "active" : ""}" data-action="chart-metric" data-metric="volume">Объём</button>
        </div>

        <div class="chart-wrap">
          ${renderSVGChart(logs, state.chartMetric, cfg.goal, state.selectedPt)}
        </div>

        ${ptHtml}

        ${info.ready ? `
          <button type="button" class="btn-success" data-action="apply-increase" data-ex-id="${esc(ex.id)}">
            Поднять рабочий вес: ${cfg.weight} → ${info.nextW} ${unit}
          </button>
        ` : `<div class="dim">${esc(info.hint)}</div>`}
      </section>

      <section class="grid-3">
        <div class="stat-tile">
          <div class="stat-value tabular">${best.w ? `${best.w}` : "—"}</div>
          <div class="stat-label">рекорд (${unit})</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value tabular">${best.e1rm ? `${best.e1rm}` : "—"}</div>
          <div class="stat-label">лучший 1ПМ</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value tabular">${logs.length}</div>
          <div class="stat-label">${plural(logs.length, "запись", "записи", "записей")}</div>
        </div>
      </section>
    </div>
  `;
}

function renderHistoryTab() {
  const sessions = state.data.sessions || [];
  const unit = fmtUnitShort(getUnit());

  if (!sessions.length) {
    return `<div class="card dim" style="text-align:center;padding:30px 14px;">
      История пока пуста.<br/>После завершения тренировки она появится здесь.
    </div>`;
  }

  return `
    <div class="stack-sm">
      ${sessions.map(s => {
        const isOpen = state.expandedSessionId === s.id;
        let detailsHtml = "";
        if (isOpen) {
          const exRows = [];
          Object.keys(state.data.exLogs).forEach(exId => {
            const match = (state.data.exLogs[exId] || []).find(l =>
              l.sessionId !== undefined ? l.sessionId === s.id : l.date === s.date
            );
            if (!match) return;
            const ex = getExById(exId);
            exRows.push(`
              <div style="padding:7px 0;border-top:1px solid var(--border);">
                <div style="font-weight:600;font-size:13px;">${esc(ex ? ex.name : exId)}</div>
                <div class="dim">${(match.sets || []).map(st => `${roundW(st.w)}×${st.r}`).join("  •  ")}</div>
              </div>
            `);
          });
          detailsHtml = `
            <div class="history-body">
              ${exRows.join("") || `<div class="dim" style="padding:8px 0;">Нет подробных записей.</div>`}
              <div style="margin-top:8px;display:flex;justify-content:flex-end;">
                <button type="button" class="btn-danger" style="padding:6px 12px;font-size:12px;" data-action="del-session" data-id="${s.id}">Удалить тренировку</button>
              </div>
            </div>
          `;
        }

        return `
          <div class="history-item">
            <button type="button" class="history-head" data-action="toggle-session" data-id="${s.id}">
              <div>
                <div style="font-weight:700;font-size:14px;">${esc(s.title)}</div>
                <div class="dim" style="margin-top:2px;">
                  ${esc(fmtDateFull(s.date))} • ${s.setsDone} подх. • ${s.tonnage} ${unit}${s.durationMin ? ` • ${s.durationMin} мин` : ""}
                </div>
              </div>
              <span class="muted">${isOpen ? "▾" : "▸"}</span>
            </button>
            ${detailsHtml}
          </div>
        `;
      }).join("")}
    </div>
  `;
}

export function renderProgress() {
  return `
    <div class="stack-md">
      <div class="seg">
        <button type="button" class="seg-btn ${state.progressTab === "charts" ? "active" : ""}" data-action="progress-tab" data-sub="charts">Графики</button>
        <button type="button" class="seg-btn ${state.progressTab === "history" ? "active" : ""}" data-action="progress-tab" data-sub="history">История (${state.data.sessions.length})</button>
      </div>
      ${state.progressTab === "history" ? renderHistoryTab() : renderChartsTab()}
    </div>
  `;
}

export function deleteSession(id) {
  const target = state.data.sessions.find(s => s.id === id);
  state.data.sessions = state.data.sessions.filter(s => s.id !== id);
  if (target) {
    Object.keys(state.data.exLogs).forEach(exId => {
      state.data.exLogs[exId] = (state.data.exLogs[exId] || []).filter(l => {
        if (l.sessionId !== undefined) return l.sessionId !== id;
        return l.date !== target.date;
      });
      if (!state.data.exLogs[exId].length) delete state.data.exLogs[exId];
    });
  }
  if (state.expandedSessionId === id) state.expandedSessionId = null;
  persist();
  toast("Тренировка удалена");
  render();
}
