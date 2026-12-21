/* =========================================================================
   RONIGYM 4.0 — Responsive SVG Progress Chart
   ========================================================================= */

import { esc, fmtDate, roundW } from "./defaults.js";
import { calc1RM, calcVol } from "./progression.js";

export function metricValue(log, metric) {
  if (!log || !Array.isArray(log.sets) || !log.sets.length) return 0;
  if (metric === "volume") return calcVol(log);
  if (metric === "e1rm") {
    return Math.max(...log.sets.map(s => calc1RM(s.w, s.r)));
  }
  return Math.max(...log.sets.map(s => Number(s.w) || 0));
}

export function renderSVGChart(logs, metric, goalValue, selectedIdx) {
  if (!logs || !logs.length) {
    return `<div class="dim" style="text-align:center;padding:34px 12px;">
      Пока нет записей по этому упражнению.<br/>Заверши первую тренировку — график появится сам.
    </div>`;
  }

  const pts = logs.map((l, i) => ({
    i,
    date: l.date,
    val: metricValue(l, metric)
  }));

  const W = 360;
  const H = 175;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const vals = pts.map(p => p.val);
  if (metric === "weight" && goalValue > 0) vals.push(goalValue);

  let minV = Math.min(...vals);
  let maxV = Math.max(...vals);
  if (minV === maxV) {
    minV = Math.max(0, minV - 5);
    maxV = maxV + 5;
  } else {
    const pad = (maxV - minV) * 0.16;
    minV = Math.max(0, minV - pad);
    maxV = maxV + pad;
  }

  const xOf = idx => pts.length === 1 ? padL + plotW / 2 : padL + (idx / (pts.length - 1)) * plotW;
  const yOf = v => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

  const coords = pts.map((p, i) => ({ ...p, x: xOf(i), y: yOf(p.val) }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath = coords.length > 1
    ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
    : "";

  const gridLines = [0, 0.5, 1].map(t => {
    const y = padT + plotH * t;
    const v = maxV - (maxV - minV) * t;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#222228" stroke-width="1" />
      <text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#7d7d88" font-size="9.5">${roundW(v)}</text>
    `;
  }).join("");

  let goalLine = "";
  if (metric === "weight" && goalValue > 0 && goalValue >= minV && goalValue <= maxV) {
    const gy = yOf(goalValue);
    goalLine = `
      <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#34d399" stroke-width="1" stroke-dasharray="4 3" opacity="0.7" />
      <text x="${W - padR}" y="${(gy - 4).toFixed(1)}" text-anchor="end" fill="#34d399" font-size="9">Цель ${roundW(goalValue)}</text>
    `;
  }

  const labelStep = Math.max(1, Math.ceil(coords.length / 5));
  const xLabels = coords
    .filter((_, i) => i === 0 || i === coords.length - 1 || i % labelStep === 0)
    .map(c => `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#7d7d88" font-size="9">${esc(fmtDate(c.date))}</text>`)
    .join("");

  const activeIdx = selectedIdx !== null && selectedIdx < coords.length ? selectedIdx : coords.length - 1;
  const dots = coords.map((c, i) => {
    const isSel = i === activeIdx;
    return `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isSel ? 5.5 : 3.5}"
        fill="${isSel ? "#34d399" : "#f4f4f5"}" stroke="#09090b" stroke-width="2"
        data-action="chart-pt" data-idx="${i}" style="cursor:pointer;" />
    `;
  }).join("");

  return `
    <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="rgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#34d399" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridLines}
      ${goalLine}
      ${areaPath ? `<path d="${areaPath}" fill="url(#rgGrad)" />` : ""}
      ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="#f4f4f5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ""}
      ${dots}
      ${xLabels}
    </svg>
  `;
}
