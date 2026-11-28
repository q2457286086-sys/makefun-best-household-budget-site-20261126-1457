// Money and number formatting for the site, in one place.

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// 6400 -> "$6,400"; 1250.5 -> "$1,251"
export function money(value) {
  const rounded = Math.round(value);
  return `$${rounded.toLocaleString('en-US')}`;
}

// 0.173 -> "17.3%"
export function percent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

// Months to a date: 14 months from now -> "about 1 year 2 months".
export function monthsToWords(months) {
  if (!Number.isFinite(months) || months <= 0) return '—';
  const m = Math.round(months);
  if (m < 12) return `${m} month${m === 1 ? '' : 's'}`;
  const y = Math.floor(m / 12);
  const r = m % 12;
  return r === 0 ? `${y} year${y === 1 ? '' : 's'}` : `${y} year${y === 1 ? '' : 's'} ${r} month${r === 1 ? '' : 's'}`;
}

// A date N months from today, as "March 2027".
export function monthYearFromNow(months) {
  const d = new Date();
  d.setMonth(d.getMonth() + Math.round(months));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
