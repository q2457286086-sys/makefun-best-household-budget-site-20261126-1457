// SVG charts, drawn by hand with no library and no network: a donut for the
// spending split and horizontal bars for rule comparisons and rankings.

import { escapeHtml, money, percent } from './format.js';

const GROUP_COLORS = { needs: '#0e7c6b', wants: '#c77b21', savings: '#3b6ea5' };

// Donut chart of the three groups, with a legend. slices: [{label, value, color}].
export function donutChart(slices, total) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100;
  const inner = 62;
  let angle = -Math.PI / 2;
  const paths = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const a0 = angle;
      const a1 = angle + frac * Math.PI * 2;
      angle = a1;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const xi1 = cx + inner * Math.cos(a1);
      const yi1 = cy + inner * Math.sin(a1);
      const xi0 = cx + inner * Math.cos(a0);
      const yi0 = cy + inner * Math.sin(a0);
      return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"/>`;
    })
    .join('');
  const center = `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">a month</text>`;
  const legend = slices
    .map(
      (s) => `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} — ${money(s.value)} (${percent(s.value / total)})</li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending split donut chart">${paths}${center}</svg><ul class="legend">${legend}</ul></div>`;
}

// One row: label, an actual bar against a target marker. Used for 50/30/20.
export function ruleBars(rows) {
  // rows: [{label, actualPct, targetPct}]
  const bars = rows
    .map(
      (row) => `<div class="rule-row">
    <div class="rule-head"><span>${escapeHtml(row.label)}</span><span>${row.actualPct}% actual · ${row.targetPct}% rule</span></div>
    <div class="rule-track"><span class="rule-actual" style="width:${Math.min(100, row.actualPct)}%;background:${row.color}"></span><span class="rule-target" style="left:${row.targetPct}%"></span></div>
  </div>`,
    )
    .join('');
  return `<div class="rule-bars">${bars}</div>`;
}

// Ranked horizontal bars for the biggest categories.
export function rankedBars(rows) {
  const max = Math.max(...rows.map((r) => r.value));
  const width = 800;
  const labelWidth = 150;
  const valueWidth = 90;
  const barWidth = width - labelWidth - valueWidth;
  const height = 26;
  const gap = 8;
  const totalHeight = rows.length * (height + gap) + gap;
  const bars = rows
    .map((r, i) => {
      const y = gap + i * (height + gap);
      const w = Math.max(2, (r.value / max) * barWidth);
      return `<g class="chart-row"><text x="0" y="${y + height / 2 + 5}" class="chart-label">${escapeHtml(r.label)}</text><rect x="${labelWidth}" y="${y}" width="${w}" height="${height}" rx="3" class="bar"/><text x="${labelWidth + w + 10}" y="${y + height / 2 + 5}" class="chart-value">${money(r.value)}</text></g>`;
    })
    .join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${totalHeight}" role="img" aria-label="Ranked bar chart">${bars}</svg>`;
}

export { GROUP_COLORS };
