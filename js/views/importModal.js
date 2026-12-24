/* =========================================================================
   RONIGYM 4.6 — Universal Import Bottom Sheet & Preview Screen
   Accepts ANY file: Notes, Word (.doc/.docx/.rtf), OpenDocument (.odt/.ods),
   Excel (.xlsx/.xls/.csv/.tsv), PDF, HTML/XML/EPUB/ICS/ZIP, JSON, and images.
   Supports multiple files at once and desktop drag-and-drop.
   ========================================================================= */

import { esc, fmtUnitShort, plural, roundW } from "../defaults.js";
import {
  state, getProgram, getUnit, mergeLoadedData,
  haptic, persist, ensureValidSelections
} from "../store.js";
import { openModal, closeModal, render, toast } from "../ui.js";
import { extractFileContent } from "../fileExtractor.js";
import { parseProgramHybrid } from "../programParser.js";

const importState = {
  tab: "text",       // "text" | "file"
  step: "input",     // "input" | "preview" | "json-preview"
  mode: "replace",   // "replace" | "append"
  rawText: "",
  fileName: "",
  source: "local",   // "local" | "gemini"
  notice: "",
  error: "",
  busy: false,
  program: [],
  jsonBackup: null
};

const ENCODING_LABELS = {
  "windows-1251": "Windows-1251",
  "utf-16le": "UTF-16",
  "utf-16be": "UTF-16",
  "doc": "Word (.doc)",
  "docx": "Word (.docx)",
  "rtf": "RTF",
  "odt": "OpenDocument",
  "xlsx": "Excel (.xlsx)",
  "xls": "Excel (.xls)",
  "pdf-text": "PDF",
  "html": "HTML",
  "xml": "XML",
  "epub": "EPUB",
  "zip": "Архив ZIP",
  "json-text": "JSON-заметка"
};

export function openImportModal(tab = "text") {
  importState.tab = tab === "file" ? "file" : "text";
  importState.step = "input";
  importState.mode = getProgram().length ? "append" : "replace";
  importState.error = "";
  importState.notice = "";
  importState.busy = false;
  importState.fileName = "";
  importState.jsonBackup = null;
  renderImportSheet();
}

export function setImportTab(tab) {
  importState.tab = tab === "file" ? "file" : "text";
  importState.error = "";
  importState.notice = "";
  importState.step = "input";
  renderImportSheet();
}

export function setImportMode(mode) {
  importState.mode = mode === "append" ? "append" : "replace";
  renderImportSheet();
}

export function syncImportText(val) {
  importState.rawText = String(val ?? "");
}

export async function pasteImportClipboard() {
  importState.error = "";
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
      toast("Буфер обмена недоступен — вставьте вручную");
      return;
    }
    const text = await navigator.clipboard.readText();
    if (!text || !text.trim()) {
      toast("Буфер обмена пуст");
      return;
    }
    importState.rawText = text;
    const ta = document.getElementById("imp-text");
    if (ta) {
      ta.value = text;
      ta.focus();
    } else {
      renderImportSheet();
    }
    haptic("light");
    toast("Текст вставлен");
  } catch (_) {
    toast("Нет доступа к буферу — вставьте долгим нажатием");
  }
}

export async function parseImportText() {
  const ta = document.getElementById("imp-text");
  if (ta) importState.rawText = ta.value;

  const text = (importState.rawText || "").trim();
  if (!text) {
    importState.error = "Вставьте текст программы";
    renderImportSheet();
    return;
  }

  importState.busy = true;
  importState.error = "";
  importState.notice = "";
  renderImportSheet();

  try {
    const res = await parseProgramHybrid({ text, meta: state.data.meta });
    if (!res.program || !res.program.length) {
      importState.busy = false;
      importState.error = "Не удалось найти упражнения. Попробуйте добавить названия по одному на строку.";
      renderImportSheet();
      return;
    }
    importState.program = res.program;
    importState.source = res.source;
    importState.notice = res.fallbackReason
      ? "ИИ недоступен — использован локальный офлайн-парсер"
      : "";
    importState.step = "preview";
    haptic("success");
  } catch (err) {
    importState.error = err?.message || "Ошибка при распознавании текста";
  } finally {
    importState.busy = false;
    renderImportSheet();
  }
}

/**
 * Handle single or multiple selected/dropped files of ANY format.
 */
export async function handleImportFiles(fileList) {
  const files = Array.from(fileList || []).filter(Boolean);
  if (!files.length) return;

  importState.fileName = files.length === 1 ? files[0].name : `${files.length} файлов`;
  importState.error = "";
  importState.notice = "";
  importState.busy = true;
  renderImportSheet();

  try {
    // Fast path: single JSON backup file
    if (files.length === 1) {
      const extracted = await extractFileContent(files[0]);

      if (extracted.kind === "json") {
        importState.jsonBackup = extracted.data;
        importState.step = "json-preview";
        haptic("success");
        return;
      }

      if (extracted.kind === "text") {
        importState.rawText = extracted.text;
        const res = await parseProgramHybrid({ text: extracted.text, meta: state.data.meta });
        if (!res.program || !res.program.length) {
          importState.tab = "text";
          importState.error = "Текст извлечён, но упражнения не распознаны автоматически. Отредактируйте его ниже и нажмите «Распознать программу».";
          return;
        }
        importState.program = res.program;
        importState.source = res.source;
        const fmtLabel = ENCODING_LABELS[extracted.encoding];
        const parts = [];
        if (fmtLabel) parts.push(`Формат: ${fmtLabel}`);
        if (res.fallbackReason) parts.push("ИИ недоступен — использован офлайн-парсер");
        importState.notice = parts.join(" • ");
        importState.step = "preview";
        haptic("success");
        return;
      }

      if (extracted.kind === "media") {
        const res = await parseProgramHybrid({
          text: "",
          media: { mimeType: extracted.mimeType, base64: extracted.base64 },
          meta: state.data.meta
        });
        if (!res.program || !res.program.length) {
          importState.error = "Не удалось распознать упражнения на изображении.";
          return;
        }
        importState.program = res.program;
        importState.source = res.source;
        importState.step = "preview";
        haptic("success");
        return;
      }
    }

    // Multi-file path: extract text from every file and combine them
    const textParts = [];
    const errors = [];
    const formats = new Set();
    let mediaProgram = [];

    for (const f of files) {
      try {
        const extracted = await extractFileContent(f);
        if (extracted.kind === "json") {
          if (Array.isArray(extracted.data?.program) && extracted.data.program.length) {
            mediaProgram.push(...extracted.data.program);
          }
          formats.add("JSON");
        } else if (extracted.kind === "text") {
          textParts.push(extracted.text);
          if (ENCODING_LABELS[extracted.encoding]) formats.add(ENCODING_LABELS[extracted.encoding]);
        } else if (extracted.kind === "media") {
          const res = await parseProgramHybrid({
            text: "",
            media: { mimeType: extracted.mimeType, base64: extracted.base64 },
            meta: state.data.meta
          });
          if (res.program?.length) mediaProgram.push(...res.program);
          formats.add("Изображение/Скан");
        }
      } catch (e) {
        errors.push(`${f.name}: ${e?.message || "ошибка"}`);
      }
    }

    const combinedText = textParts.join("\n\n").trim();
    let combinedProgram = [...mediaProgram];
    let source = mediaProgram.length ? "gemini" : "local";
    let fallbackReason = "";

    if (combinedText) {
      importState.rawText = combinedText;
      const res = await parseProgramHybrid({ text: combinedText, meta: state.data.meta });
      if (res.program?.length) combinedProgram.push(...res.program);
      source = res.source;
      fallbackReason = res.fallbackReason || "";
    }

    if (!combinedProgram.length) {
      if (combinedText) {
        importState.tab = "text";
        importState.error = "Текст извлечён, но упражнения не распознаны. Проверьте его ниже.";
      } else {
        importState.error = errors.join(" | ") || "Не удалось прочитать выбранные файлы";
      }
      return;
    }

    importState.program = combinedProgram.map((d, idx) => ({ ...d, id: idx + 1 }));
    importState.source = source;
    const notes = [];
    if (formats.size) notes.push(`Форматы: ${Array.from(formats).join(", ")}`);
    if (fallbackReason) notes.push("офлайн-парсер");
    if (errors.length) notes.push(`пропущено: ${errors.length}`);
    importState.notice = notes.join(" • ");
    importState.step = "preview";
    haptic("success");
  } catch (err) {
    importState.error = err?.message || "Не удалось прочитать файл";
  } finally {
    importState.busy = false;
    renderImportSheet();
  }
}

export async function handleImportFile(file) {
  return handleImportFiles(file ? [file] : []);
}

export function backToImportInput() {
  importState.step = "input";
  importState.error = "";
  renderImportSheet();
}

export function removePreviewDay(dIdx) {
  importState.program.splice(dIdx, 1);
  if (!importState.program.length) {
    importState.step = "input";
    importState.error = "Все дни удалены — введите текст заново";
  }
  renderImportSheet();
}

export function removePreviewEx(dIdx, gIdx, eIdx) {
  const day = importState.program[dIdx];
  const grp = day?.groups?.[gIdx];
  if (!grp) return;
  grp.exercises.splice(eIdx, 1);
  if (!grp.exercises.length) day.groups.splice(gIdx, 1);
  if (!day.groups.length) importState.program.splice(dIdx, 1);
  if (!importState.program.length) {
    importState.step = "input";
    importState.error = "Все упражнения удалены";
  }
  renderImportSheet();
}

export function updatePreviewDayTitle(dIdx, val) {
  const day = importState.program[dIdx];
  if (!day) return;
  const clean = String(val || "").trim();
  if (clean) {
    day.title = clean;
    day.short = clean.length <= 12 ? clean : clean.slice(0, 11).trim();
  }
}

export function updatePreviewExField(dIdx, gIdx, eIdx, field, val) {
  const ex = importState.program[dIdx]?.groups?.[gIdx]?.exercises?.[eIdx];
  if (!ex) return;
  if (field === "name") {
    const clean = String(val || "").trim();
    if (clean) ex.name = clean;
  } else if (field === "sets") {
    ex.sets = Math.max(1, parseInt(val, 10) || 1);
  } else if (field === "reps") {
    const parts = String(val || "").split(/[-–—]/).map(s => parseInt(s.trim(), 10));
    const minR = Math.max(1, parts[0] || ex.repMin || 10);
    const maxR = Math.max(minR, parts[1] || minR);
    ex.repMin = minR;
    ex.repMax = maxR;
  } else if (field === "weight") {
    const w = Math.max(0, roundW(String(val || "").replace(",", ".")));
    ex.startWeight = w;
    ex.goalDefault = w;
    ex.step = w >= 20 ? 2.5 : 1;
  }
}

export function saveImportedProgram() {
  if (importState.step === "json-preview" && importState.jsonBackup) {
    state.data = mergeLoadedData(importState.jsonBackup);
    ensureValidSelections();
    persist();
    closeModal();
    haptic("success");
    toast("Бэкап восстановлен");
    render();
    return;
  }

  if (!importState.program.length) {
    toast("Нет данных для сохранения");
    return;
  }

  const incoming = importState.program.map(d => ({
    ...d,
    groups: (d.groups || []).filter(g => (g.exercises || []).length > 0)
  })).filter(d => d.groups.length > 0);

  if (!incoming.length) {
    toast("Программа пуста");
    return;
  }

  const current = getProgram();
  const nextProgram = importState.mode === "append" && current.length
    ? [
        ...current,
        ...incoming.map((d, idx) => ({
          ...d,
          id: Math.max(0, ...current.map(x => Number(x.id) || 0)) + idx + 1
        }))
      ]
    : incoming.map((d, idx) => ({ ...d, id: idx + 1 }));

  const nextSnapshot = {
    ...state.data,
    program: nextProgram,
    drafts: importState.mode === "replace" ? {} : state.data.drafts
  };
  state.data = mergeLoadedData(nextSnapshot);
  ensureValidSelections();
  persist();
  closeModal();
  haptic("success");
  const totalEx = incoming.reduce(
    (sum, d) => sum + d.groups.reduce((gs, g) => gs + g.exercises.length, 0),
    0
  );
  toast(`Сохранено: ${incoming.length} ${plural(incoming.length, "день", "дня", "дней")}, ${totalEx} упр.`);
  render();
}

function renderInputView() {
  const isText = importState.tab === "text";
  const busyAttr = importState.busy ? "disabled" : "";

  const tabBody = isText
    ? `
      <div class="stack-sm">
        <div class="row-between">
          <label class="field-label" style="margin:0;">Заметки, Telegram или список упражнений</label>
          <button type="button" class="mini-pill-btn" data-action="imp-paste" ${busyAttr}>
            Вставить из буфера
          </button>
        </div>
        <textarea
          id="imp-text"
          class="field-textarea imp-textarea"
          rows="7"
          data-input="imp-text"
          placeholder="Например:&#10;Пн грудь: жим лежа 4х8 80кг, брусья 3 по макс&#10;&#10;Ср спина&#10;Подтягивания 4х10 свой вес&#10;Тяга блока 3х12 55кг"
        >${esc(importState.rawText)}</textarea>
        <button type="button" class="btn-primary" data-action="imp-parse-text" ${busyAttr}>
          ${importState.busy ? "Распознавание..." : "Распознать программу"}
        </button>
        <div class="dim" style="text-align:center;">
          Работает офлайн без интернета и API-ключей
        </div>
      </div>
    `
    : `
      <div class="stack-sm">
        <label class="imp-dropzone ${importState.busy ? "is-busy" : ""}" id="imp-dropzone" for="imp-file-input">
          <input
            id="imp-file-input"
            type="file"
            multiple
            data-change="imp-file"
            class="hidden"
          />
          <div class="imp-drop-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="12" y1="18" x2="12" y2="12"/>
              <line x1="9" y1="15" x2="12" y2="12"/>
              <line x1="15" y1="15" x2="12" y2="12"/>
            </svg>
          </div>
          <div style="font-weight:700;font-size:14px;">
            ${importState.busy ? "Читаем файл..." : (importState.fileName ? esc(importState.fileName) : "Выберите или перетащите файл")}
          </div>
          <div class="dim" style="text-align:center;">
            Любой файл: заметки, Word (.doc/.docx/.rtf), Excel (.xlsx/.xls/.csv), .odt, .pdf, .html, .xml, .epub, .zip, .json или фото
          </div>
        </label>
        <div class="dim" style="text-align:center;line-height:1.45;">
          Документы, таблицы, заметки и PDF с текстом разбираются прямо на телефоне офлайн. Фото и сканы — через Gemini API (ключ в Настройках). Можно выбрать сразу несколько файлов.
        </div>
      </div>
    `;

  const errHtml = importState.error
    ? `<div class="imp-alert">${esc(importState.error)}</div>`
    : "";

  return `
    <div class="stack-md">
      <div class="row-between">
        <h2 class="h2">Импорт программы</h2>
        <button type="button" class="mini-pill-btn" data-action="modal-close" aria-label="Закрыть">✕</button>
      </div>

      <div class="seg" role="tablist">
        <button type="button" class="seg-btn ${isText ? "active" : ""}" data-action="imp-tab" data-tab="text" role="tab" aria-selected="${isText}">Текст</button>
        <button type="button" class="seg-btn ${!isText ? "active" : ""}" data-action="imp-tab" data-tab="file" role="tab" aria-selected="${!isText}">Файл</button>
      </div>

      ${errHtml}
      ${tabBody}
    </div>
  `;
}

function renderJsonPreview() {
  const b = importState.jsonBackup || {};
  const days = Array.isArray(b.program) ? b.program.length : 0;
  const exCount = Array.isArray(b.program)
    ? b.program.reduce(
        (s, d) => s + (d.groups || []).reduce((gs, g) => gs + (g.exercises?.length || 0), 0),
        0
      )
    : 0;
  const sessions = Array.isArray(b.sessions) ? b.sessions.length : 0;

  return `
    <div class="stack-md">
      <div class="row-between">
        <h2 class="h2">JSON-бэкап найден</h2>
        <span class="badge badge-working">100% совместим</span>
      </div>

      <div class="card stack-xs">
        <div class="dim">${esc(importState.fileName || "backup.json")}</div>
        <div class="grid-3" style="margin-top:4px;">
          <div class="imp-mini-stat">
            <div class="tabular" style="font-size:18px;font-weight:800;">${days}</div>
            <div class="dim">${plural(days, "день", "дня", "дней")}</div>
          </div>
          <div class="imp-mini-stat">
            <div class="tabular" style="font-size:18px;font-weight:800;">${exCount}</div>
            <div class="dim">упр.</div>
          </div>
          <div class="imp-mini-stat">
            <div class="tabular" style="font-size:18px;font-weight:800;">${sessions}</div>
            <div class="dim">сессий</div>
          </div>
        </div>
      </div>

      <div class="dim" style="text-align:center;">
        Бэкап заменит текущую программу и восстановит историю тренировок.
      </div>

      <div class="grid-2">
        <button type="button" class="btn-soft" data-action="imp-back">Назад</button>
        <button type="button" class="btn-primary" style="padding:11px 12px;" data-action="imp-save">Восстановить</button>
      </div>
    </div>
  `;
}

function renderPreviewView() {
  const unit = fmtUnitShort(getUnit());
  const days = importState.program;
  const totalEx = days.reduce(
    (sum, d) => sum + d.groups.reduce((gs, g) => gs + g.exercises.length, 0),
    0
  );

  const daysHtml = days.map((d, dIdx) => `
    <div class="imp-day-card stack-xs">
      <div class="row" style="gap:6px;">
        <input
          type="text"
          class="imp-day-input"
          value="${esc(d.title)}"
          data-change="imp-day-title"
          data-d-idx="${dIdx}"
          aria-label="Название дня"
        />
        <button
          type="button"
          class="imp-del-btn"
          data-action="imp-del-day"
          data-d-idx="${dIdx}"
          aria-label="Удалить день"
        >✕</button>
      </div>

      ${d.groups.map((g, gIdx) => `
        <div class="imp-group">
          <div class="row" style="gap:6px;margin-bottom:4px;">
            <span class="dot" style="background:${esc(g.color || "#a1a1aa")};"></span>
            <span class="imp-group-label">${esc(g.name)}</span>
          </div>

          ${g.exercises.map((ex, eIdx) => {
            const repsVal = ex.repMin === ex.repMax ? `${ex.repMin}` : `${ex.repMin}-${ex.repMax}`;
            return `
              <div class="imp-ex-row">
                <div class="imp-ex-main">
                  <input
                    type="text"
                    class="imp-ex-name"
                    value="${esc(ex.name)}"
                    data-change="imp-ex-field"
                    data-field="name"
                    data-d-idx="${dIdx}"
                    data-g-idx="${gIdx}"
                    data-e-idx="${eIdx}"
                    aria-label="Название упражнения"
                  />
                  ${ex.note ? `<div class="dim truncate" style="font-size:11px;">${esc(ex.note)}</div>` : ""}
                  <div class="imp-ex-nums tabular">
                    <label class="imp-num-pill">
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value="${ex.sets}"
                        data-change="imp-ex-field"
                        data-field="sets"
                        data-d-idx="${dIdx}"
                        data-g-idx="${gIdx}"
                        data-e-idx="${eIdx}"
                      />
                      <span>подх.</span>
                    </label>
                    <span class="dim">×</span>
                    <label class="imp-num-pill">
                      <input
                        type="text"
                        inputmode="numeric"
                        value="${esc(repsVal)}"
                        data-change="imp-ex-field"
                        data-field="reps"
                        data-d-idx="${dIdx}"
                        data-g-idx="${gIdx}"
                        data-e-idx="${eIdx}"
                      />
                      <span>повт.</span>
                    </label>
                    <label class="imp-num-pill">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value="${ex.startWeight}"
                        data-change="imp-ex-field"
                        data-field="weight"
                        data-d-idx="${dIdx}"
                        data-g-idx="${gIdx}"
                        data-e-idx="${eIdx}"
                      />
                      <span>${unit}</span>
                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  class="imp-del-btn"
                  data-action="imp-del-ex"
                  data-d-idx="${dIdx}"
                  data-g-idx="${gIdx}"
                  data-e-idx="${eIdx}"
                  aria-label="Удалить строку"
                >✕</button>
              </div>
            `;
          }).join("")}
        </div>
      `).join("")}
    </div>
  `).join("");

  return `
    <div class="stack-md">
      <div class="row-between">
        <div style="min-width:0;">
          <h2 class="h2">Проверьте программу</h2>
          <div class="dim tabular">${days.length} ${plural(days.length, "день", "дня", "дней")} • ${totalEx} упр.</div>
        </div>
        <span class="badge badge-working">${importState.source === "gemini" ? "Gemini AI" : "Офлайн"}</span>
      </div>

      ${importState.notice ? `<div class="imp-note">${esc(importState.notice)}</div>` : ""}

      <div class="seg" role="radiogroup" aria-label="Режим импорта">
        <button type="button" class="seg-btn ${importState.mode === "replace" ? "active" : ""}" data-action="imp-mode" data-mode="replace">Заменить текущую</button>
        <button type="button" class="seg-btn ${importState.mode === "append" ? "active" : ""}" data-action="imp-mode" data-mode="append">Добавить к текущей</button>
      </div>

      <div class="imp-preview-list stack-xs">
        ${daysHtml}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1.65fr;gap:10px;">
        <button type="button" class="btn-soft" data-action="imp-back">Назад</button>
        <button type="button" class="btn-primary" style="padding:11px 12px;white-space:nowrap;" data-action="imp-save">Сохранить программу</button>
      </div>
    </div>
  `;
}

export function renderImportSheet() {
  if (importState.step === "preview") {
    openModal(renderPreviewView());
  } else if (importState.step === "json-preview") {
    openModal(renderJsonPreview());
  } else {
    openModal(renderInputView());
  }
}
