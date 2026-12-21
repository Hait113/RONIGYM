/* =========================================================================
   RONIGYM 4.0 — UI Helpers (Router, Modal Sheet, Toast)
   ========================================================================= */

import { state, haptic, ensureValidSelections } from "./store.js";

let renderFn = () => {};
let toastTimer = null;

export function setRenderer(fn) {
  renderFn = fn;
}

export function render() {
  ensureValidSelections();
  syncNav();
  renderFn();
}

export function syncNav() {
  const gripBtn = document.getElementById("nav-grip");
  if (gripBtn) {
    gripBtn.classList.toggle("hidden", !state.data.meta.showGrip);
  }
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === state.tab);
  });
}

export function switchTab(tab, opts = {}) {
  if (opts.dayId !== undefined) state.workoutDayId = Number(opts.dayId);
  if (opts.exId) {
    state.selectedExId = opts.exId;
    state.selectedPt = null;
  }
  if (opts.progressTab) state.progressTab = opts.progressTab;
  state.tab = tab;
  haptic("light");
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2100);
}

export function openModal(html) {
  const root = document.getElementById("modal-root");
  const sheet = document.getElementById("modal-sheet");
  if (!root || !sheet) return;
  sheet.innerHTML = `<div class="sheet-handle"></div>${html}`;
  root.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (root) root.classList.add("hidden");
  document.body.style.overflow = "";
}
