/* =========================================================================
   RONIGYM 4.0 — Program Editor, Settings & Backup Modals
   ========================================================================= */

import { DEFAULT_PROGRAM, GROUP_COLORS, clone, esc, roundW, uid } from "../defaults.js";
import {
  state, Store, getProgram, getDayById, mergeLoadedData,
  haptic, persist, ensureValidSelections
} from "../store.js";
import { openModal, closeModal, render, toast } from "../ui.js";

/* ======================== РЕДАКТОР ПРОГРАММЫ ======================== */
export function openProgramModal(selectedDayId = null) {
  const prog = getProgram();
  const activeDay = prog.find(d => d.id === Number(selectedDayId)) || prog[0];

  const dayTabs = prog.map(d => `
    <button type="button" class="chip ${activeDay && d.id === activeDay.id ? "active" : ""}" data-action="prog-select-day" data-day-id="${d.id}">
      ${esc(d.short || d.title)}
    </button>
  `).join("");

  const groupsHtml = activeDay
    ? (activeDay.groups || []).map((g, gIdx) => `
        <div class="card stack-xs" style="padding:12px;">
          <div class="row-between">
            <div class="row" style="gap:7px;">
              <span class="dot" style="background:${esc(g.color || "#60a5fa")};"></span>
              <span style="font-weight:700;font-size:13.5px;">${esc(g.name)}</span>
            </div>
            <div class="row" style="gap:4px;">
              <button type="button" class="mini-pill-btn" data-action="prog-add-ex" data-day-id="${activeDay.id}" data-g-idx="${gIdx}">+ Упр.</button>
              <button type="button" class="mini-pill-btn" style="color:var(--coral);" data-action="prog-del-group" data-day-id="${activeDay.id}" data-g-idx="${gIdx}">✕</button>
            </div>
          </div>

          ${(g.exercises || []).map((ex, eIdx) => `
            <div class="row-between" style="padding:7px 0;border-top:1px solid var(--border);">
              <div style="min-width:0;">
                <div class="truncate" style="font-size:13px;font-weight:600;">${esc(ex.name)}</div>
                <div class="dim">${ex.sets}×${ex.repMin === ex.repMax ? ex.repMin : `${ex.repMin}-${ex.repMax}`} • старт ${ex.startWeight} • шаг ${ex.step}</div>
              </div>
              <button type="button" class="mini-pill-btn" data-action="prog-edit-ex" data-day-id="${activeDay.id}" data-g-idx="${gIdx}" data-e-idx="${eIdx}">Изм.</button>
            </div>
          `).join("") || `<div class="dim" style="padding-top:4px;">Нет упражнений</div>`}
        </div>
      `).join("")
    : "";

  openModal(`
    <div class="stack-md">
      <div class="row-between">
        <h2 class="h2">Редактор программы</h2>
        <div class="row" style="gap:6px;">
          <button type="button" class="mini-pill-btn" data-action="open-import" data-tab="file">Импорт</button>
          <button type="button" class="mini-pill-btn" data-action="prog-add-day">+ День</button>
        </div>
      </div>

      <div class="chip-scroll">${dayTabs}</div>

      ${activeDay ? `
        <div class="row-between" style="padding:0 2px;">
          <div style="min-width:0;">
            <div style="font-weight:700;font-size:14px;">${esc(activeDay.title)}</div>
            <div class="dim">${esc(activeDay.sub || "Без описания")}</div>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" class="mini-pill-btn" data-action="prog-edit-day" data-day-id="${activeDay.id}">Изм.</button>
            ${prog.length > 0 ? `<button type="button" class="mini-pill-btn" style="color:var(--coral);" data-action="prog-del-day" data-day-id="${activeDay.id}">Удалить</button>` : ""}
          </div>
        </div>

        <div class="stack-xs">${groupsHtml}</div>

        <button type="button" class="btn-soft" style="width:100%;" data-action="prog-add-group" data-day-id="${activeDay.id}">+ Добавить группу мышц</button>
      ` : ""}
    </div>
  `);
}

export function openDayForm(dayId = null) {
  const day = dayId ? getDayById(dayId) : null;
  openModal(`
    <div class="stack-md">
      <h2 class="h2">${day ? "Изменить день" : "Новый день"}</h2>
      <div>
        <label class="field-label">Короткое название (на кнопках)</label>
        <input id="f-day-short" class="field-input" value="${esc(day?.short || "")}" placeholder="Например: Верх" />
      </div>
      <div>
        <label class="field-label">Заголовок</label>
        <input id="f-day-title" class="field-input" value="${esc(day?.title || "")}" placeholder="Например: День 4 • ФУЛБАДИ" />
      </div>
      <div>
        <label class="field-label">Описание</label>
        <input id="f-day-sub" class="field-input" value="${esc(day?.sub || "")}" placeholder="Например: Всё тело, база" />
      </div>
      <div class="grid-2">
        <button type="button" class="btn-soft" data-action="open-program">Назад</button>
        <button type="button" class="btn-primary" style="padding:10px;" data-action="prog-save-day" data-day-id="${day ? day.id : ""}">Сохранить</button>
      </div>
    </div>
  `);
}

export function saveDayForm(dayId) {
  const short = document.getElementById("f-day-short")?.value.trim();
  const title = document.getElementById("f-day-title")?.value.trim() || short;
  const sub = document.getElementById("f-day-sub")?.value.trim() || "";
  if (!short && !title) {
    toast("Укажи название дня");
    return;
  }
  const prog = getProgram();
  if (!Array.isArray(state.data.program)) state.data.program = clone(prog);

  if (dayId) {
    const d = state.data.program.find(x => x.id === Number(dayId));
    if (d) {
      d.short = short || title;
      d.title = title;
      d.sub = sub;
    }
    persist();
    render();
    openProgramModal(dayId);
  } else {
    const nextId = Math.max(0, ...state.data.program.map(d => Number(d.id) || 0)) + 1;
    state.data.program.push({
      id: nextId,
      short: short || title,
      title,
      sub,
      groups: []
    });
    persist();
    render();
    openProgramModal(nextId);
  }
  toast("Сохранено");
}

export function deleteDay(dayId) {
  state.data.program = getProgram().filter(d => d.id !== Number(dayId));
  delete state.data.drafts[dayId];
  ensureValidSelections();
  persist();
  render();
  openProgramModal();
  toast("День удалён");
}

export function openGroupForm(dayId) {
  openModal(`
    <div class="stack-md">
      <h2 class="h2">Новая группа мышц</h2>
      <div>
        <label class="field-label">Название</label>
        <input id="f-grp-name" class="field-input" placeholder="Например: Спина, Кардио, Пресс" />
      </div>
      <div>
        <label class="field-label">Цвет</label>
        <div class="row wrap" style="gap:8px;">
          ${GROUP_COLORS.map((c, i) => `
            <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
              <input type="radio" name="grp-color" value="${c}" ${i === 0 ? "checked" : ""} />
              <span class="dot" style="width:18px;height:18px;background:${c};"></span>
            </label>
          `).join("")}
        </div>
      </div>
      <div class="grid-2">
        <button type="button" class="btn-soft" data-action="prog-select-day" data-day-id="${dayId}">Назад</button>
        <button type="button" class="btn-primary" style="padding:10px;" data-action="prog-save-group" data-day-id="${dayId}">Добавить</button>
      </div>
    </div>
  `);
}

export function saveGroupForm(dayId) {
  const name = document.getElementById("f-grp-name")?.value.trim();
  const color = document.querySelector('input[name="grp-color"]:checked')?.value || "#60a5fa";
  if (!name) {
    toast("Укажи название группы");
    return;
  }
  const day = getDayById(dayId);
  if (!day) return;
  if (!Array.isArray(day.groups)) day.groups = [];
  day.groups.push({ name, color, exercises: [] });
  persist();
  render();
  openProgramModal(dayId);
  toast("Группа добавлена");
}

export function deleteGroup(dayId, gIdx) {
  const day = getDayById(dayId);
  if (!day || !day.groups?.[gIdx]) return;
  day.groups.splice(gIdx, 1);
  ensureValidSelections();
  persist();
  render();
  openProgramModal(dayId);
  toast("Группа удалена");
}

export function openExerciseForm(dayId, gIdx, eIdx = null) {
  const day = getDayById(dayId);
  const group = day?.groups?.[gIdx];
  const ex = eIdx !== null ? group?.exercises?.[eIdx] : null;

  openModal(`
    <div class="stack-md">
      <h2 class="h2">${ex ? "Изменить упражнение" : "Новое упражнение"}</h2>
      <div>
        <label class="field-label">Название</label>
        <input id="f-ex-name" class="field-input" value="${esc(ex?.name || "")}" placeholder="Например: Жим лёжа" />
      </div>
      <div class="grid-3">
        <div>
          <label class="field-label">Подходы</label>
          <input id="f-ex-sets" type="number" class="field-input tabular" value="${ex?.sets ?? 3}" />
        </div>
        <div>
          <label class="field-label">Повт. от</label>
          <input id="f-ex-min" type="number" class="field-input tabular" value="${ex?.repMin ?? 8}" />
        </div>
        <div>
          <label class="field-label">Повт. до</label>
          <input id="f-ex-max" type="number" class="field-input tabular" value="${ex?.repMax ?? 12}" />
        </div>
      </div>
      <div class="grid-3">
        <div>
          <label class="field-label">Старт вес</label>
          <input id="f-ex-start" type="number" step="0.5" class="field-input tabular" value="${ex?.startWeight ?? 20}" />
        </div>
        <div>
          <label class="field-label">Шаг</label>
          <input id="f-ex-step" type="number" step="0.5" class="field-input tabular" value="${ex?.step ?? 2.5}" />
        </div>
        <div>
          <label class="field-label">Цель</label>
          <input id="f-ex-goal" type="number" step="0.5" class="field-input tabular" value="${ex?.goalDefault ?? 40}" />
        </div>
      </div>
      <div>
        <label class="field-label">Заметка (необязательно)</label>
        <input id="f-ex-note" class="field-input" value="${esc(ex?.note || "")}" placeholder="Например: пауза 1 сек внизу" />
      </div>
      <div class="row" style="gap:8px;">
        ${ex ? `<button type="button" class="btn-danger" data-action="prog-del-ex" data-day-id="${dayId}" data-g-idx="${gIdx}" data-e-idx="${eIdx}">Удалить</button>` : ""}
        <button type="button" class="btn-soft" style="flex:1;" data-action="prog-select-day" data-day-id="${dayId}">Назад</button>
        <button type="button" class="btn-primary" style="flex:1;padding:10px;" data-action="prog-save-ex" data-day-id="${dayId}" data-g-idx="${gIdx}" data-e-idx="${eIdx !== null ? eIdx : ""}">Сохранить</button>
      </div>
    </div>
  `);
}

export function saveExerciseForm(dayId, gIdx, eIdxStr) {
  const name = document.getElementById("f-ex-name")?.value.trim();
  if (!name) {
    toast("Укажи название упражнения");
    return;
  }
  const sets = Math.max(1, parseInt(document.getElementById("f-ex-sets")?.value || "3", 10));
  const repMin = Math.max(1, parseInt(document.getElementById("f-ex-min")?.value || "8", 10));
  const repMax = Math.max(repMin, parseInt(document.getElementById("f-ex-max")?.value || String(repMin), 10));
  const startWeight = Math.max(0, roundW(document.getElementById("f-ex-start")?.value || 0));
  const step = Math.max(0.5, roundW(document.getElementById("f-ex-step")?.value || 2.5));
  const goalDefault = Math.max(0, roundW(document.getElementById("f-ex-goal")?.value || 0));
  const note = document.getElementById("f-ex-note")?.value.trim() || "";

  const day = getDayById(dayId);
  const group = day?.groups?.[gIdx];
  if (!group) return;
  if (!Array.isArray(group.exercises)) group.exercises = [];

  if (eIdxStr !== "" && group.exercises[Number(eIdxStr)]) {
    const ex = group.exercises[Number(eIdxStr)];
    Object.assign(ex, { name, sets, repMin, repMax, startWeight, step, goalDefault, note });
    if (state.data.exConfig[ex.id]) {
      state.data.exConfig[ex.id].step = step;
      state.data.exConfig[ex.id].goal = goalDefault;
    }
  } else {
    group.exercises.push({ id: uid("ex"), name, sets, repMin, repMax, startWeight, step, goalDefault, note });
  }

  persist();
  render();
  openProgramModal(dayId);
  toast("Упражнение сохранено");
}

export function deleteExercise(dayId, gIdx, eIdx) {
  const day = getDayById(dayId);
  const group = day?.groups?.[gIdx];
  if (!group || !group.exercises?.[eIdx]) return;
  group.exercises.splice(eIdx, 1);
  ensureValidSelections();
  persist();
  render();
  openProgramModal(dayId);
  toast("Упражнение удалено");
}

/* ======================== НАСТРОЙКИ И БЭКАП ======================== */
export function openSettingsModal() {
  const m = state.data.meta;
  const jsonStr = JSON.stringify(state.data);

  openModal(`
    <div class="stack-md">
      <div class="row-between">
        <h2 class="h2">Настройки и бэкап</h2>
        <span class="badge ${Store.hasCloud() ? "badge-ready" : "badge-working"}">${Store.hasCloud() ? "CloudStorage" : "LocalStorage"}</span>
      </div>

      <div class="card stack-sm">
        <div class="row-between">
          <div>
            <div style="font-weight:600;font-size:13.5px;">Единицы веса</div>
            <div class="dim">Килограммы или фунты</div>
          </div>
          <div class="row" style="gap:4px;">
            <button type="button" class="mini-pill-btn ${m.unit !== "lb" ? "active" : ""}" data-action="set-unit" data-unit="kg">кг</button>
            <button type="button" class="mini-pill-btn ${m.unit === "lb" ? "active" : ""}" data-action="set-unit" data-unit="lb">lb</button>
          </div>
        </div>

        <div class="row-between" style="border-top:1px solid var(--border);padding-top:10px;">
          <div>
            <div style="font-weight:600;font-size:13.5px;">Отдых по умолчанию</div>
            <div class="dim">Секунд между подходами</div>
          </div>
          <div class="row" style="gap:4px;">
            ${[60, 90, 120, 150].map(sec => `
              <button type="button" class="mini-pill-btn ${Number(m.restDefault) === sec ? "active" : ""}" data-action="set-rest-default" data-sec="${sec}">${sec}</button>
            `).join("")}
          </div>
        </div>

        <div class="row-between" style="border-top:1px solid var(--border);padding-top:10px;">
          <div>
            <div style="font-weight:600;font-size:13.5px;">Автозапуск таймера</div>
            <div class="dim">При отметке подхода</div>
          </div>
          <button type="button" class="switch ${m.autoRest !== false ? "on" : ""}" data-action="toggle-auto-rest" aria-label="Автозапуск таймера"></button>
        </div>

        <div class="row-between" style="border-top:1px solid var(--border);padding-top:10px;">
          <div>
            <div style="font-weight:600;font-size:13.5px;">Вкладка «Хват»</div>
            <div class="dim">Трекер эспандера</div>
          </div>
          <button type="button" class="switch ${m.showGrip ? "on" : ""}" data-action="toggle-grip-tab" aria-label="Показать вкладку Хват"></button>
        </div>
      </div>

      <div class="grid-2">
        <button type="button" class="btn-soft" style="width:100%;" data-action="open-program">Редактор программы</button>
        <button type="button" class="btn-soft" style="width:100%;" data-action="open-import">Импорт текста/файла</button>
      </div>

      <div class="card stack-xs">
        <div class="row-between">
          <div class="h3">ИИ-импорт (Gemini)</div>
          <span class="dim" style="font-size:11px;">необязательно</span>
        </div>
        <div class="dim">Для распознавания фото и сканов PDF. Без ключа работает офлайн-парсер.</div>
        <input
          id="f-gemini-key"
          type="password"
          class="field-input"
          value="${esc(m.geminiApiKey || "")}"
          data-change="set-gemini-key"
          placeholder="API-ключ Gemini (AIza...)"
          autocomplete="off"
        />
      </div>

      <div class="card stack-xs">
        <div class="h3">JSON-бэкап</div>
        <textarea id="bk-json" class="field-textarea" rows="3" style="font-size:11px;font-family:monospace;">${esc(jsonStr)}</textarea>
        <div class="grid-3">
          <button type="button" class="btn-soft" style="padding:9px 8px;font-size:12px;" data-action="bk-copy">Копировать</button>
          <button type="button" class="btn-soft" style="padding:9px 8px;font-size:12px;" data-action="bk-download">Скачать</button>
          <button type="button" class="btn-primary" style="padding:9px 8px;font-size:12px;" data-action="bk-import">Импорт</button>
        </div>
      </div>

      <button type="button" class="btn-danger" style="width:100%;" data-action="prog-reset-default">Очистить программу</button>
    </div>
  `);
}

export async function copyBackup() {
  const ta = document.getElementById("bk-json");
  if (!ta) return;
  try {
    if (navigator.clipboard?.writeText) {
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

export function downloadBackup() {
  try {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ronigym-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Файл скачан");
  } catch (_) {
    toast("Не удалось скачать файл");
  }
}

export function importBackup() {
  const ta = document.getElementById("bk-json");
  if (!ta) return;
  try {
    const parsed = JSON.parse(ta.value.trim());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      toast("Нужен JSON-объект бэкапа");
      return;
    }
    state.data = mergeLoadedData(parsed);
    ensureValidSelections();
    persist();
    closeModal();
    haptic("success");
    toast("Бэкап восстановлен");
    render();
  } catch (_) {
    toast("Неверный формат JSON");
  }
}

export function resetProgramToDefault() {
  state.data.program = clone(DEFAULT_PROGRAM);
  state.data.drafts = {};
  ensureValidSelections();
  persist();
  render();
  openSettingsModal();
  toast("Программа очищена (история сохранена)");
}
