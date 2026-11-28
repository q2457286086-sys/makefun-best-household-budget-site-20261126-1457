// HTML for every page of Household Ledger. The budget lives in main.js and
// is passed in; every figure on the page comes from it, so the planner, the
// dashboard and the rule check can never disagree.

import { GUIDES, PRESETS, RULE_503020, US_AVERAGES } from './data.js';
import { escapeHtml, money, monthsToWords, monthYearFromNow, percent } from './format.js';
import { GROUP_COLORS, donutChart, rankedBars, ruleBars } from './charts.js';

export const GROUP_LABELS = { needs: 'Needs', wants: 'Wants', savings: 'Savings & debt' };

export function budgetTotals(budget) {
  const sums = { needs: 0, wants: 0, savings: 0 };
  for (const item of budget.items) sums[item.group] += item.amount;
  const spent = sums.needs + sums.wants + sums.savings;
  return {
    ...sums,
    spent,
    leftover: budget.income - spent,
    savingsRate: budget.income > 0 ? sums.savings / budget.income : 0,
    shares: {
      needs: budget.income > 0 ? (sums.needs / budget.income) * 100 : 0,
      wants: budget.income > 0 ? (sums.wants / budget.income) * 100 : 0,
      savings: budget.income > 0 ? (sums.savings / budget.income) * 100 : 0,
    },
  };
}

function presetPills(activeId) {
  return `<div class="preset-pills" role="group" aria-label="Example households">${PRESETS.map(
    (p) => `<button type="button" class="pill${p.id === activeId ? ' active' : ''}" data-preset="${p.id}">${escapeHtml(p.name)}</button>`,
  ).join('')}</div>`;
}

function verdict(totals, income) {
  if (totals.leftover < 0)
    return `<p class="verdict bad">Over budget by ${money(-totals.leftover)} a month. Spending is ${percent(totals.spent / income)} of income — trim wants first, or the shortfall comes out of savings.</p>`;
  if (totals.shares.savings < 20)
    return `<p class="verdict ok">Balanced, with ${money(totals.leftover)} a month unassigned. Savings are at ${totals.shares.savings.toFixed(1)}% of income — the 50/30/20 rule aims for 20%.</p>`;
  return `<p class="verdict good">On track: ${money(totals.leftover)} a month unassigned and savings at ${totals.shares.savings.toFixed(1)}% of income, above the 20% the rule aims for.</p>`;
}

// ---------- dashboard ----------

export function dashboard(budget) {
  const t = budgetTotals(budget);
  const preset = PRESETS.find((p) => p.id === budget.presetId) ?? PRESETS[0];
  const slices = [
    { label: 'Needs', value: t.needs, color: GROUP_COLORS.needs },
    { label: 'Wants', value: t.wants, color: GROUP_COLORS.wants },
    { label: 'Savings & debt', value: t.savings, color: GROUP_COLORS.savings },
  ];
  const biggest = budget.items
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6)
    .map((i) => ({ label: i.name, value: i.amount }));
  const averages = US_AVERAGES.map(
    (a) => `<li><span>${escapeHtml(a.name)}</span><span>${a.share}%</span></li>`,
  ).join('');
  return `<section class="hero">
  <p class="kicker">Monthly budget · 50/30/20 rule · No account, no sign-up</p>
  <h1>Where does the household money go?</h1>
  <p class="lede">A working budget for a real household. Pick an example below, then open the planner
  and change every number to your own — the dashboard, the rule check and the leftover update at once.</p>
  ${presetPills(budget.presetId)}
  <p class="muted">Showing: ${escapeHtml(preset.name)} · income ${money(budget.income)} a month</p>
</section>
<section class="stat-cards">
  <div><strong>${money(budget.income)}</strong><span>income a month</span></div>
  <div><strong>${money(t.spent)}</strong><span>planned spending</span></div>
  <div><strong>${money(t.leftover)}</strong><span>left unassigned</span></div>
  <div><strong>${percent(t.savingsRate)}</strong><span>going to savings &amp; debt</span></div>
</section>
${verdict(t, budget.income)}
<section class="duo">
  <div>
    <h2>How the month splits</h2>
    ${donutChart(slices, t.spent)}
  </div>
  <div>
    <h2>Against the 50/30/20 rule</h2>
    ${ruleBars([
      { label: 'Needs', actualPct: Math.round(t.shares.needs), targetPct: RULE_503020.needs, color: GROUP_COLORS.needs },
      { label: 'Wants', actualPct: Math.round(t.shares.wants), targetPct: RULE_503020.wants, color: GROUP_COLORS.wants },
      { label: 'Savings & debt', actualPct: Math.round(t.shares.savings), targetPct: RULE_503020.savings, color: GROUP_COLORS.savings },
    ])}
    <p class="muted">Bars show your share of income; the tick is where the rule puts it. This household spends
    ${Math.round(t.shares.needs)}% on needs, ${Math.round(t.shares.wants)}% on wants and ${Math.round(t.shares.savings)}% on savings and debt.</p>
    <h2>Biggest costs</h2>
    ${rankedBars(biggest)}
  </div>
</section>
<section class="duo">
  <div>
    <h2>How the average US household spends</h2>
    <p>Shares of total spending, Bureau of Labor Statistics 2023. Housing alone is about a third of every dollar.</p>
    <ul class="averages">${averages}</ul>
  </div>
  <div>
    <h2>Next steps</h2>
    <ul class="next-steps">
      <li><a href="#/planner">Open the planner</a> and put in your real numbers.</li>
      <li><a href="#/goals">Set a savings goal</a> or work out a debt payoff date.</li>
      <li><a href="#/guides">Read the guides</a> — the 50/30/20 rule, emergency funds, food costs.</li>
    </ul>
  </div>
</section>`;
}

// ---------- planner ----------

function plannerGroupRows(budget, group) {
  return budget.items
    .map((item, i) => {
      if (item.group !== group) return '';
      return `<li class="plan-row" data-index="${i}">
      <span class="plan-name">${escapeHtml(item.name)}</span>
      <input type="range" min="0" max="${Math.max(500, budget.income)}" step="5" value="${item.amount}" data-amount="${i}" aria-label="${escapeHtml(item.name)} amount">
      <span class="plan-amount"><span>$</span><input type="number" min="0" step="1" value="${item.amount}" data-amount="${i}" aria-label="${escapeHtml(item.name)} amount in dollars"></span>
      <button type="button" class="remove" data-remove="${i}" aria-label="Remove ${escapeHtml(item.name)}">×</button>
    </li>`;
    })
    .join('');
}

export function planner(budget) {
  const t = budgetTotals(budget);
  const groups = ['needs', 'wants', 'savings'].map(
    (group) => `<section class="plan-group">
    <h2>${GROUP_LABELS[group]} — <span id="group-total-${group}">${money(t[group])}</span></h2>
    <ul class="plan-list">${plannerGroupRows(budget, group)}</ul>
  </section>`,
  ).join('');
  return `<h1>Budget planner</h1>
<p class="lede">Change any number and the totals move at once. Add your own lines, remove what does not apply,
and your budget is saved on this device — come back tomorrow and it is still here.</p>
<div class="income-row">
  <label for="income">Monthly income after tax</label>
  <span class="money-input"><span>$</span><input id="income" type="number" min="0" step="10" value="${budget.income}"></span>
  <button type="button" id="reset-budget" class="button-quiet">Reset to the ${escapeHtml((PRESETS.find((p) => p.id === budget.presetId) ?? PRESETS[0]).name)} example</button>
</div>
<div class="live-summary" id="live-summary">
  <div><strong id="sum-spent">${money(t.spent)}</strong><span>planned spending</span></div>
  <div><strong id="sum-leftover">${money(t.leftover)}</strong><span>left unassigned</span></div>
  <div><strong id="sum-rate">${percent(t.savingsRate)}</strong><span>to savings &amp; debt</span></div>
</div>
<div id="verdict-slot">${verdict(t, budget.income)}</div>
${groups}
<section class="add-item">
  <h2>Add your own line</h2>
  <div class="add-form">
    <label>Name <input id="new-name" type="text" placeholder="e.g. Piano lessons" maxlength="40"></label>
    <label>Amount <span class="money-input"><span>$</span><input id="new-amount" type="number" min="0" step="1" value="50"></span></label>
    <label>Group <select id="new-group"><option value="needs">Needs</option><option value="wants">Wants</option><option value="savings">Savings &amp; debt</option></select></label>
    <button type="button" id="add-item-btn">Add line</button>
  </div>
  <p class="muted" id="add-error" role="alert"></p>
</section>
<p><a class="button" href="#/">See the dashboard &rarr;</a></p>`;
}

// ---------- goals & debt ----------

export function goals() {
  return `<h1>Goals &amp; debt</h1>
<p class="lede">Two calculators that answer the questions every household asks: how long until I can afford it,
and when will this debt be gone?</p>
<section class="calc">
  <h2>Savings goal</h2>
  <p>How many months until you reach a target, at a fixed amount a month?</p>
  <div class="calc-form">
    <label>Target amount <span class="money-input"><span>$</span><input id="goal-target" type="number" min="0" step="50" value="5000"></span></label>
    <label>Already saved <span class="money-input"><span>$</span><input id="goal-have" type="number" min="0" step="50" value="1200"></span></label>
    <label>Saving per month <span class="money-input"><span>$</span><input id="goal-monthly" type="number" min="0" step="10" value="400"></span></label>
  </div>
  <div class="calc-result" id="goal-result"></div>
</section>
<section class="calc">
  <h2>Debt payoff</h2>
  <p>When a card or loan is gone, and what the interest costs you, at a fixed payment.</p>
  <div class="calc-form">
    <label>Balance owed <span class="money-input"><span>$</span><input id="debt-balance" type="number" min="0" step="50" value="4500"></span></label>
    <label>APR <span class="pct-input"><input id="debt-apr" type="number" min="0" max="60" step="0.1" value="19.9"><span>%</span></span></label>
    <label>Payment per month <span class="money-input"><span>$</span><input id="debt-payment" type="number" min="0" step="10" value="300"></span></label>
  </div>
  <div class="calc-result" id="debt-result"></div>
  <p class="muted">Example: a $4,500 balance at 19.9% APR, paying $300 a month, is gone in about a year and a half.
  Paying only the interest each month — about $75 here — never clears it at all.</p>
</section>`;
}

export function savingsGoalResult(target, have, monthly) {
  if (monthly <= 0) return '<p>Put in a monthly amount above $0 and the date appears here.</p>';
  const remaining = target - have;
  if (remaining <= 0)
    return `<p class="result-big">Already there — you have ${money(have)} saved toward a ${money(target)} goal.</p>`;
  const months = Math.ceil(remaining / monthly);
  return `<p class="result-big">${monthsToWords(months)} to go — done around ${monthYearFromNow(months)}.</p>
  <p>${money(remaining)} still to save, at ${money(monthly)} a month. Raising it to ${money(monthly + 100)} a month would finish in ${monthsToWords(Math.ceil(remaining / (monthly + 100)))}.</p>`;
}

export function debtResult(balance, apr, payment) {
  if (balance <= 0) return '<p>Put in a balance above $0 and the payoff date appears here.</p>';
  if (payment <= 0) return '<p>Put in a monthly payment above $0 and the payoff date appears here.</p>';
  const r = apr / 100 / 12;
  const monthlyInterest = balance * r;
  if (r > 0 && payment <= monthlyInterest)
    return `<p class="result-big">This payment never clears the debt.</p>
    <p>Interest alone is ${money(monthlyInterest)} a month at ${apr}% APR, and your payment of ${money(payment)} does not cover it. Raise the payment above ${money(Math.ceil(monthlyInterest))} to start reducing the balance.</p>`;
  const months = r === 0 ? balance / payment : -Math.log(1 - (r * balance) / payment) / Math.log(1 + r);
  const totalInterest = months * payment - balance;
  return `<p class="result-big">Debt-free in ${monthsToWords(months)} — around ${monthYearFromNow(months)}.</p>
  <p>${months < 60 ? `You will pay about ${money(totalInterest)} in interest on top of the ${money(balance)} balance.` : ''} Paying ${money(payment + 50)} a month instead would finish in ${monthsToWords(r === 0 ? balance / (payment + 50) : -Math.log(1 - (r * balance) / (payment + 50)) / Math.log(1 + r))}.</p>`;
}

// ---------- guides ----------

export function guides() {
  const items = GUIDES.map(
    (g) => `<article class="guide">
    <h2>${escapeHtml(g.title)}</h2>
    <p>${escapeHtml(g.body)}</p>
  </article>`,
  ).join('');
  return `<h1>Guides</h1>
<p class="lede">Short, practical guides to the three things that make or break a household budget.</p>
${items}
<p><a class="button" href="#/planner">Try it in the planner &rarr;</a></p>`;
}

// ---------- about ----------

export function about() {
  return `<h1>About Household Ledger</h1>
<p class="lede">A budget planner that runs entirely in your browser. No account, no tracking, no data leaves your device.</p>
<h2>What it does</h2>
<ul>
  <li><strong>Dashboard</strong> — your budget at a glance, checked against the 50/30/20 rule.</li>
  <li><strong>Planner</strong> — edit every line, add your own, and watch the totals move. Your budget is saved on this device.</li>
  <li><strong>Goals &amp; debt</strong> — how long a savings goal takes, and when a debt is gone at a fixed payment.</li>
  <li><strong>Guides</strong> — the 50/30/20 rule, emergency funds, and food costs, with figures.</li>
</ul>
<h2>Where the figures come from</h2>
<p>The three example households are realistic worked examples, labelled as such. Average US spending shares are from the
Bureau of Labor Statistics, Consumer Expenditure Survey 2023. The 50/30/20 rule is the budgeting rule popularised by
Elizabeth Warren's book <em>All Your Worth</em>: 50% of after-tax income for needs, 30% for wants, 20% for savings and debt payoff.</p>
<h2>Methods</h2>
<p>Debt payoff uses the standard amortisation formula: with monthly rate r, balance B and payment P, the months to clear it are
−ln(1 − rB/P) / ln(1 + r), as long as P covers the monthly interest. Savings goals divide the remaining amount by the monthly
contribution and round up to whole months.</p>
<p><a href="#/">Back to the dashboard &rarr;</a></p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no page at this address. <a href="#/">Go to the dashboard</a>, or <a href="#/planner">open the planner</a>.</p>`;
}
