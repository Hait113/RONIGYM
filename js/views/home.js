/* =========================================================================
   RONIGYM 4.0 — Home View
   ========================================================================= */

import { esc, fmtUnitShort, plural } from "../defaults.js";
import {
  state, getProgram, getAllExercises, getDayById, getUnit,
  countDraftDone, getInProgressDayId
} from "../store.js";
import { calcTotalTonnage, calcWeekCount, evalProg } from "../progression.js";

export function renderHome() {
  const prog = getProgram();
  const unit = fmtUnitShort(getUnit());
  const inProgId = getInProgressDayId();
  const nextDayId = inProgId || state.data.meta.nextDay || prog[0]?.id || 1;
  const heroDay = getDayById(nextDayId) || prog[0];
  const draft = heroDay ? state.data.drafts[heroDay.id] : null;
  const doneCount = countDraftDone(draft);

  const readyList = getAllExercises()
    .map(ex => ({ ex, info: evalProg(ex.id) }))
    .filter(x => x.info.ready);

  const totalSessions = state.data.sessions.length;
  const weekSessions = calcWeekCount();
  const tonnage = calcTotalTonnage();
  const tonnageStr = tonnage >= 1000 ? `${(tonnage / 1000).toFixed(1)} т` : `${tonnage} ${unit}`;

  const heroBtnLabel = inProgId
    ? `Продолжить (${doneCount} ${plural(doneCount, "подход", "подхода", "подходов")})`
    : "Начать тренировку";

  const readyHtml = readyList.length
    ? `
      <section class="stack-xs">
        <div class="row-between">
          <h3 class="h3">Пора повысить вес</h3>
          <span class="badge badge-ready">${readyList.length}</span>
        </div>
        <div class="stack-xs">
          ${readyList.slice(0, 4).map(({ ex, info }) => `
            <div class="card" style="padding:12px 14px;">
              <div class="row-between">
                <div style="min-width:0;">
                  <div class="truncate" style="font-weight:700;font-size:13.5px;">${esc(ex.name)}</div>
                  <div class="dim">${info.cfg.weight} → <b style="color:var(--green);">${info.nextW} ${unit}</b></div>
                </div>
                <button type="button" class="mini-pill-btn active" data-action="apply-increase" data-ex-id="${esc(ex.id)}">
                  +${info.cfg.step}
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `
    : "";

  const daysHtml = prog.map(d => {
    const exCount = (d.groups || []).reduce((s, g) => s + (g.exercises?.length || 0), 0);
    const dDone = countDraftDone(state.data.drafts[d.id]);
    const isNext = heroDay && d.id === heroDay.id;
    return `
      <button type="button" class="day-card ${isNext ? "is-next" : ""}" data-action="nav" data-tab="workout" data-day-id="${d.id}">
        <div style="min-width:0;">
          <div class="row" style="gap:7px;">
            <span style="font-weight:700;font-size:14.5px;">${esc(d.title || d.short)}</span>
            ${dDone > 0 ? `<span class="badge badge-amber">в процессе</span>` : (isNext && !inProgId ? `<span class="badge badge-blue">далее</span>` : "")}
          </div>
          <div class="dim truncate" style="margin-top:3px;">${esc(d.sub || "")}${d.sub ? " • " : ""}${exCount} ${plural(exCount, "упр.", "упр.", "упр.")}</div>
        </div>
        <span class="muted" style="font-size:18px;">›</span>
      </button>
    `;
  }).join("");

  return `
    <div class="stack-lg">
      ${heroDay ? `
        <section class="card-hero stack-md">
          <div class="row-between">
            <div>
              <div class="dim" style="text-transform:uppercase;letter-spacing:0.06em;font-weight:700;font-size:10.5px;">
                ${inProgId ? "Тренировка в процессе" : "Следующая по плану"}
              </div>
              <h1 class="h1" style="margin-top:4px;">${esc(heroDay.title || heroDay.short)}</h1>
              <div class="muted" style="font-size:13px;margin-top:3px;">${esc(heroDay.sub || "Готов к подходу")}</div>
            </div>
          </div>
          <button type="button" class="btn-primary" data-action="nav" data-tab="workout" data-day-id="${heroDay.id}">
            ${esc(heroBtnLabel)}
          </button>
        </section>
      ` : `
        <section class="card-hero stack-md" style="text-align:center;">
          <div style="font-size:34px;">🏋️</div>
          <div>
            <h1 class="h1">Создай свою программу</h1>
            <div class="muted" style="font-size:13px;margin-top:6px;">
              Программа пока пуста — добавь первый тренировочный день, группы мышц и свои упражнения.
            </div>
          </div>
          <button type="button" class="btn-primary" data-action="prog-add-day">Создать первый день</button>
          <button type="button" class="btn-soft" style="width:100%;" data-action="open-import">Импортировать из текста или файла</button>
        </section>
      `}

      <section class="grid-3">
        <div class="stat-tile">
          <div class="stat-value tabular">${totalSessions}</div>
          <div class="stat-label">${plural(totalSessions, "тренировка", "тренировки", "тренировок")}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value tabular">${weekSessions}</div>
          <div class="stat-label">за 7 дней</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value tabular">${tonnageStr}</div>
          <div class="stat-label">общий тоннаж</div>
        </div>
      </section>

      ${readyHtml}

      ${prog.length ? `
      <section class="stack-xs">
        <div class="row-between">
          <h3 class="h3">Твоя программа</h3>
          <div class="row" style="gap:6px;">
            <button type="button" class="btn-ghost" data-action="open-import" data-tab="file">Импорт</button>
            <button type="button" class="btn-ghost" data-action="open-program">Изменить</button>
          </div>
        </div>
        <div class="stack-xs">${daysHtml}</div>
      </section>
      ` : ""}
    </div>
  `;
}
