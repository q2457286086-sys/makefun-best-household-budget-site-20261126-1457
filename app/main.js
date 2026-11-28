// Household Ledger: hash router and the budget state. The budget is one
// object — { presetId, income, items } — kept in localStorage so edits
// survive a reload, and every page reads from it.
//
//   #/          dashboard: summary, donut, 50/30/20 check, biggest costs
//   #/planner   edit income and every line; add and remove lines
//   #/goals     savings-goal and debt-payoff calculators
//   #/guides    three practical guides
//   #/about     methods and sources
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { PRESETS } from './data.js';
import {
  about,
  budgetTotals,
  dashboard,
  debtResult,
  goals,
  guides,
  missing,
  planner,
  savingsGoalResult,
} from './views.js';
import { money, percent } from './format.js';

const STORAGE_KEY = 'household-ledger-v1';
const app = document.getElementById('app');

function loadBudget() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved.income === 'number' && Array.isArray(saved.items) && saved.items.length > 0) {
      return saved;
    }
  } catch {
    // A damaged save is ignored and the example is used instead.
  }
  return { ...structuredClone(PRESETS[0]), presetId: PRESETS[0].id };
}

function saveBudget() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(budget));
  } catch {
    // Private browsing may refuse storage; the site still works in memory.
  }
}

let budget = loadBudget();

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const path = hash.split('?')[0];
  let html;
  let title = 'Household Ledger';
  if (path === '#/' || path === '') {
    html = dashboard(budget);
  } else if (path === '#/planner') {
    html = planner(budget);
    title = 'Budget planner | Household Ledger';
  } else if (path === '#/goals') {
    html = goals();
    title = 'Goals & debt | Household Ledger';
  } else if (path === '#/guides') {
    html = guides();
    title = 'Guides | Household Ledger';
  } else if (path === '#/about') {
    html = about();
    title = 'About | Household Ledger';
  } else {
    html = missing();
    title = 'Not found | Household Ledger';
  }
  document.title = title;
  app.innerHTML = html;
  wireControls();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Live summary on the planner: update the numbers in place so an input never
// loses focus while the user types.
function refreshPlannerSummary() {
  const t = budgetTotals(budget);
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('sum-spent', money(t.spent));
  set('sum-leftover', money(t.leftover));
  set('sum-rate', percent(t.savingsRate));
  for (const group of ['needs', 'wants', 'savings']) set(`group-total-${group}`, money(t[group]));
  const slot = document.getElementById('verdict-slot');
  if (slot) {
    const tmp = document.createElement('div');
    tmp.innerHTML = plannerVerdict(t);
    slot.replaceChildren(...tmp.childNodes);
  }
}

function plannerVerdict(t) {
  if (t.leftover < 0)
    return `<p class="verdict bad">Over budget by ${money(-t.leftover)} a month. Spending is ${percent(t.spent / budget.income)} of income — trim wants first, or the shortfall comes out of savings.</p>`;
  if (t.shares.savings < 20)
    return `<p class="verdict ok">Balanced, with ${money(t.leftover)} a month unassigned. Savings are at ${t.shares.savings.toFixed(1)}% of income — the 50/30/20 rule aims for 20%.</p>`;
  return `<p class="verdict good">On track: ${money(t.leftover)} a month unassigned and savings at ${t.shares.savings.toFixed(1)}% of income, above the 20% the rule aims for.</p>`;
}

function refreshGoals() {
  const goalResult = document.getElementById('goal-result');
  if (goalResult) {
    const target = Number(document.getElementById('goal-target').value) || 0;
    const have = Number(document.getElementById('goal-have').value) || 0;
    const monthly = Number(document.getElementById('goal-monthly').value) || 0;
    goalResult.innerHTML = savingsGoalResult(target, have, monthly);
  }
  const debtResultEl = document.getElementById('debt-result');
  if (debtResultEl) {
    const balance = Number(document.getElementById('debt-balance').value) || 0;
    const apr = Number(document.getElementById('debt-apr').value) || 0;
    const payment = Number(document.getElementById('debt-payment').value) || 0;
    debtResultEl.innerHTML = debtResult(balance, apr, payment);
  }
}

function wireControls() {
  // Dashboard preset pills: load that example household.
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!preset) return;
      budget = { ...structuredClone(preset), presetId: preset.id };
      saveBudget();
      render();
    });
  });

  // Planner: income, amounts (number + slider kept in sync), remove, reset.
  const income = document.getElementById('income');
  if (income) {
    income.addEventListener('input', () => {
      budget.income = Math.max(0, Number(income.value) || 0);
      saveBudget();
      refreshPlannerSummary();
    });
  }
  document.querySelectorAll('[data-amount]').forEach((input) => {
    input.addEventListener('input', () => {
      const i = Number(input.dataset.amount);
      const value = Math.max(0, Number(input.value) || 0);
      budget.items[i].amount = value;
      // Keep the paired slider/number showing the same value.
      document.querySelectorAll(`[data-amount="${i}"]`).forEach((peer) => {
        if (peer !== input) peer.value = value;
      });
      saveBudget();
      refreshPlannerSummary();
    });
  });
  document.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      budget.items.splice(Number(btn.dataset.remove), 1);
      saveBudget();
      render();
    });
  });
  const reset = document.getElementById('reset-budget');
  if (reset) {
    reset.addEventListener('click', () => {
      const preset = PRESETS.find((p) => p.id === budget.presetId) ?? PRESETS[0];
      budget = { ...structuredClone(preset), presetId: preset.id };
      saveBudget();
      render();
    });
  }
  const addBtn = document.getElementById('add-item-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const name = document.getElementById('new-name').value.trim();
      const amount = Math.max(0, Number(document.getElementById('new-amount').value) || 0);
      const group = document.getElementById('new-group').value;
      const error = document.getElementById('add-error');
      if (!name) {
        error.textContent = 'Give the line a name first.';
        return;
      }
      if (budget.items.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
        error.textContent = 'That line already exists — edit its amount instead.';
        return;
      }
      error.textContent = '';
      budget.items.push({ name, amount, group });
      saveBudget();
      render();
    });
  }

  // Goals calculators: recompute on every keystroke.
  for (const id of ['goal-target', 'goal-have', 'goal-monthly', 'debt-balance', 'debt-apr', 'debt-payment']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', refreshGoals);
  }
  refreshGoals();
}

window.addEventListener('hashchange', render);
render();
