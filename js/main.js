/* =========================================================================
   RONIGYM 4.0 — Entry Point & Global Event Delegation
   ========================================================================= */

import { initTelegram, Store, state, mergeLoadedData, persist, haptic, ensureValidSelections } from "./store.js";
import { applyIncrease } from "./progression.js";
import { startRest, addRest, stopRest, syncRestTimer, syncGripTimer } from "./timer.js";
import { setRenderer, render, switchTab, closeModal, toast } from "./ui.js";
import { renderHome } from "./views/home.js";
import {
  renderWorkout, stepSetField, updateSetInput, toggleSetDone,
  copyPrevToEx, addSetRow, removeSetRow, clearCurrentDraft, finishWorkout
} from "./views/workout.js";
import { renderProgress, deleteSession } from "./views/progress.js";
import {
  renderGrip, handleGripStart, handleGripStop, toggleGripCheck, resetGripChecks,
  setGripCustomSec, stepGripCustomSec
} from "./views/grip.js";
import {
  openProgramModal, openDayForm, saveDayForm, deleteDay,
  openGroupForm, saveGroupForm, deleteGroup,
  openExerciseForm, saveExerciseForm, deleteExercise,
  openSettingsModal, copyBackup, downloadBackup, importBackup, resetProgramToDefault
} from "./views/settings.js";
import {
  openImportModal, setImportTab, setImportMode, syncImportText,
  pasteImportClipboard, parseImportText, handleImportFiles,
  backToImportInput, removePreviewDay, removePreviewEx,
  updatePreviewDayTitle, updatePreviewExField, saveImportedProgram
} from "./views/importModal.js";

function renderApp() {
  const root = document.getElementById("app-root");
  if (!root) return;
  if (state.tab === "workout") root.innerHTML = renderWorkout();
  else if (state.tab === "progress") root.innerHTML = renderProgress();
  else if (state.tab === "grip") root.innerHTML = renderGrip();
  else root.innerHTML = renderHome();
}

setRenderer(renderApp);

document.addEventListener("click", ev => {
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case "nav":
      switchTab(el.dataset.tab || "home", {
        dayId: el.dataset.dayId,
        exId: el.dataset.exId
      });
      break;
    case "workout-day":
      state.workoutDayId = Number(el.dataset.dayId);
      haptic("light");
      render();
      break;
    case "set-step":
      stepSetField(el.dataset.exId, Number(el.dataset.idx), el.dataset.field, el.dataset.delta);
      break;
    case "set-toggle":
      toggleSetDone(el.dataset.exId, Number(el.dataset.idx));
      break;
    case "copy-prev":
      copyPrevToEx(el.dataset.exId);
      break;
    case "set-add":
      addSetRow(el.dataset.exId);
      break;
    case "set-remove":
      removeSetRow(el.dataset.exId);
      break;
    case "clear-draft":
      clearCurrentDraft();
      break;
    case "finish-workout":
      finishWorkout();
      break;
    case "rest-preset":
      startRest(Number(el.dataset.sec) || 90);
      break;
    case "rest-add":
      addRest(Number(el.dataset.sec) || 15);
      break;
    case "rest-stop":
      stopRest();
      break;
    case "apply-increase": {
      const nextW = applyIncrease(el.dataset.exId);
      if (nextW !== false) {
        haptic("success");
        toast(`Новый рабочий вес: ${nextW}`);
        render();
      }
      break;
    }
    case "progress-tab":
      state.progressTab = el.dataset.sub || "charts";
      render();
      break;
    case "select-ex":
      state.selectedExId = el.dataset.exId;
      state.selectedPt = null;
      render();
      break;
    case "chart-metric":
      state.chartMetric = el.dataset.metric || "weight";
      render();
      break;
    case "chart-pt":
      state.selectedPt = Number(el.dataset.idx);
      render();
      break;
    case "toggle-session": {
      const id = Number(el.dataset.id);
      state.expandedSessionId = state.expandedSessionId === id ? null : id;
      render();
      break;
    }
    case "del-session":
      deleteSession(Number(el.dataset.id));
      break;
    case "grip-mode":
      state.gripMode = el.dataset.mode || "stopwatch";
      render();
      break;
    case "grip-custom-step":
      stepGripCustomSec(Number(el.dataset.delta) || 0);
      break;
    case "grip-start":
      handleGripStart();
      break;
    case "grip-stop":
      handleGripStop();
      break;
    case "grip-check":
      toggleGripCheck(el.dataset.key, Number(el.dataset.idx));
      break;
    case "grip-reset-checks":
      resetGripChecks();
      break;
    case "open-program":
      openProgramModal();
      break;
    case "prog-select-day":
      openProgramModal(el.dataset.dayId);
      break;
    case "prog-add-day":
      openDayForm();
      break;
    case "prog-edit-day":
      openDayForm(el.dataset.dayId);
      break;
    case "prog-save-day":
      saveDayForm(el.dataset.dayId);
      break;
    case "prog-del-day":
      deleteDay(el.dataset.dayId);
      break;
    case "prog-add-group":
      openGroupForm(el.dataset.dayId);
      break;
    case "prog-save-group":
      saveGroupForm(el.dataset.dayId);
      break;
    case "prog-del-group":
      deleteGroup(el.dataset.dayId, Number(el.dataset.gIdx));
      break;
    case "prog-add-ex":
      openExerciseForm(el.dataset.dayId, Number(el.dataset.gIdx));
      break;
    case "prog-edit-ex":
      openExerciseForm(el.dataset.dayId, Number(el.dataset.gIdx), Number(el.dataset.eIdx));
      break;
    case "prog-save-ex":
      saveExerciseForm(el.dataset.dayId, Number(el.dataset.gIdx), el.dataset.eIdx);
      break;
    case "prog-del-ex":
      deleteExercise(el.dataset.dayId, Number(el.dataset.gIdx), Number(el.dataset.eIdx));
      break;
    case "open-settings":
      openSettingsModal();
      break;
    case "set-unit":
      state.data.meta.unit = el.dataset.unit === "lb" ? "lb" : "kg";
      persist();
      openSettingsModal();
      render();
      break;
    case "set-rest-default":
      state.data.meta.restDefault = Number(el.dataset.sec) || 90;
      persist();
      openSettingsModal();
      render();
      break;
    case "toggle-auto-rest":
      state.data.meta.autoRest = state.data.meta.autoRest === false;
      persist();
      openSettingsModal();
      break;
    case "toggle-grip-tab":
      state.data.meta.showGrip = !state.data.meta.showGrip;
      ensureValidSelections();
      persist();
      openSettingsModal();
      render();
      break;
    case "bk-copy":
      copyBackup();
      break;
    case "bk-download":
      downloadBackup();
      break;
    case "bk-import":
      importBackup();
      break;
    case "prog-reset-default":
      resetProgramToDefault();
      break;
    case "open-import":
      openImportModal(el.dataset.tab || "text");
      break;
    case "imp-tab":
      setImportTab(el.dataset.tab);
      break;
    case "imp-mode":
      setImportMode(el.dataset.mode);
      break;
    case "imp-paste":
      pasteImportClipboard();
      break;
    case "imp-parse-text":
      parseImportText();
      break;
    case "imp-back":
      backToImportInput();
      break;
    case "imp-del-day":
      removePreviewDay(Number(el.dataset.dIdx));
      break;
    case "imp-del-ex":
      removePreviewEx(Number(el.dataset.dIdx), Number(el.dataset.gIdx), Number(el.dataset.eIdx));
      break;
    case "imp-save":
      saveImportedProgram();
      break;
    case "modal-close":
      closeModal();
      break;
    case "modal-backdrop":
      if (ev.target.id === "modal-root") closeModal();
      break;
    case "modal-close-home":
      closeModal();
      switchTab("home");
      break;
    default:
      break;
  }
});

document.addEventListener("change", ev => {
  const el = ev.target.closest("[data-change]");
  if (!el) return;
  if (el.dataset.change === "set-input") {
    updateSetInput(el.dataset.exId, Number(el.dataset.idx), el.dataset.field, el.value);
  } else if (el.dataset.change === "grip-custom-input") {
    setGripCustomSec(el.value);
  } else if (el.dataset.change === "imp-file") {
    if (el.files?.length) handleImportFiles(el.files);
    el.value = "";
  } else if (el.dataset.change === "imp-day-title") {
    updatePreviewDayTitle(Number(el.dataset.dIdx), el.value);
  } else if (el.dataset.change === "imp-ex-field") {
    updatePreviewExField(
      Number(el.dataset.dIdx),
      Number(el.dataset.gIdx),
      Number(el.dataset.eIdx),
      el.dataset.field,
      el.value
    );
  } else if (el.dataset.change === "set-gemini-key") {
    const key = String(el.value || "").trim();
    state.data.meta.geminiApiKey = key;
    try {
      if (key) localStorage.setItem("ronigym_gemini_key", key);
      else localStorage.removeItem("ronigym_gemini_key");
    } catch (_) {}
    persist();
    toast(key ? "Ключ Gemini сохранён" : "Ключ Gemini удалён");
  }
});

document.addEventListener("input", ev => {
  const el = ev.target.closest("[data-input]");
  if (!el) return;
  if (el.dataset.input === "imp-text") {
    syncImportText(el.value);
  }
});

// Desktop drag-and-drop support inside the import dropzone
document.addEventListener("dragover", ev => {
  const dz = ev.target.closest?.("#imp-dropzone");
  if (!dz) return;
  ev.preventDefault();
  dz.classList.add("is-dragover");
});

document.addEventListener("dragleave", ev => {
  const dz = ev.target.closest?.("#imp-dropzone");
  if (!dz) return;
  if (!dz.contains(ev.relatedTarget)) dz.classList.remove("is-dragover");
});

document.addEventListener("drop", ev => {
  const dz = ev.target.closest?.("#imp-dropzone");
  if (!dz) return;
  ev.preventDefault();
  dz.classList.remove("is-dragover");
  if (ev.dataTransfer?.files?.length) {
    handleImportFiles(ev.dataTransfer.files);
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncRestTimer();
    syncGripTimer();
  }
});

function boot() {
  // Мгновенный старт: сначала сразу читаем localStorage и рисуем интерфейс без ожидания сети
  const local = Store.loadLocal();
  if (local) {
    state.data = mergeLoadedData(local);
  }
  ensureValidSelections();
  render();

  // Telegram SDK подгружаем только если приложение реально открыто внутри Telegram Mini App
  const isTgContext = Boolean(
    window.Telegram?.WebApp ||
    /[#?&]tgWebApp/.test(location.href)
  );
  if (isTgContext) {
    const syncTg = () => {
      initTelegram();
      Store.load().then(cloud => {
        if (cloud) {
          state.data = mergeLoadedData(cloud);
          ensureValidSelections();
          render();
        }
      }).catch(() => {});
    };
    if (window.Telegram?.WebApp) {
      syncTg();
    } else {
      const s = document.createElement("script");
      s.src = "https://telegram.org/js/telegram-web-app.js";
      s.async = true;
      s.onload = syncTg;
      document.head.appendChild(s);
    }
  }
}

boot();

// В нативном Android APK все файлы уже внутри приложения — SW нужен только для веб/PWA
const isNativeCapacitor = Boolean(window.Capacitor?.isNativePlatform?.());
if (!isNativeCapacitor && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
