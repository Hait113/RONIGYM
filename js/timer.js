/* =========================================================================
   RONIGYM 4.0 — Accurate Timers (Rest Pill + Grip Timer)
   ========================================================================= */

import { beep, fmtMMSS } from "./defaults.js";
import { haptic } from "./store.js";

let restEndMs = 0;
let restTotalSec = 90;
let restInterval = null;

function updateRestUI() {
  const pill = document.getElementById("rest-pill");
  const disp = document.getElementById("rest-display");
  const bar = document.getElementById("rest-progress-bar");
  if (!pill || !disp) return;

  const leftMs = restEndMs - Date.now();
  if (leftMs <= 0) {
    stopRest();
    haptic("success");
    beep(880, 0.18);
    setTimeout(() => beep(1174, 0.25), 180);
    return;
  }

  const leftSec = Math.ceil(leftMs / 1000);
  disp.textContent = fmtMMSS(leftSec);
  pill.classList.remove("hidden");

  if (bar && restTotalSec > 0) {
    const pct = Math.max(0, Math.min(100, (leftMs / (restTotalSec * 1000)) * 100));
    bar.style.width = `${pct}%`;
  }
}

export function startRest(sec = 90) {
  const s = Math.max(5, Number(sec) || 90);
  restTotalSec = s;
  restEndMs = Date.now() + s * 1000;
  clearInterval(restInterval);
  updateRestUI();
  restInterval = setInterval(updateRestUI, 250);
}

export function addRest(sec = 15) {
  if (!restInterval) {
    startRest(sec);
    return;
  }
  restEndMs += sec * 1000;
  restTotalSec = Math.max(restTotalSec, Math.ceil((restEndMs - Date.now()) / 1000));
  updateRestUI();
}

export function stopRest() {
  clearInterval(restInterval);
  restInterval = null;
  restEndMs = 0;
  const pill = document.getElementById("rest-pill");
  if (pill) pill.classList.add("hidden");
}

export function syncRestTimer() {
  if (restInterval) updateRestUI();
}

/* ---------------- Grip Timer ---------------- */
let gripStartMs = 0;
let gripDurationSec = 0; // 0 = stopwatch
let gripElapsedSec = 0;
let gripRunning = false;
let gripInterval = null;
let onGripTick = null;
let onGripDone = null;

export function getGripState() {
  return { running: gripRunning, elapsedSec: gripElapsedSec, durationSec: gripDurationSec };
}

export function setGripCallbacks(tickCb, doneCb) {
  onGripTick = tickCb;
  onGripDone = doneCb;
}

export function startGrip(mode = "stopwatch") {
  stopGrip();
  gripDurationSec = mode === "stopwatch" ? 0 : Number(mode) || 15;
  gripStartMs = Date.now();
  gripElapsedSec = 0;
  gripRunning = true;
  haptic("medium");
  tickGrip();
  gripInterval = setInterval(tickGrip, 100);
}

export function stopGrip() {
  const finalSec = gripElapsedSec;
  clearInterval(gripInterval);
  gripInterval = null;
  gripRunning = false;
  return finalSec;
}

export function tickGrip() {
  if (!gripRunning) return;
  const elapsed = (Date.now() - gripStartMs) / 1000;
  gripElapsedSec = elapsed;

  if (gripDurationSec > 0 && elapsed >= gripDurationSec) {
    gripElapsedSec = gripDurationSec;
    const finished = gripDurationSec;
    stopGrip();
    haptic("success");
    beep(1046, 0.3);
    if (onGripDone) onGripDone(finished);
    return;
  }

  if (onGripTick) {
    const shown = gripDurationSec > 0 ? Math.max(0, gripDurationSec - elapsed) : elapsed;
    onGripTick(shown);
  }
}

export function syncGripTimer() {
  if (gripRunning) tickGrip();
}
