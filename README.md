# makefun-best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/q2457286086-sys/makefun-best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/q2457286086-sys/makefun-best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Household Ledger — a household budget site that does the maths: a dashboard checked against the 50/30/20 rule, an editable planner for three example households, savings-goal and debt-payoff calculators, and three practical guides. All in the browser, no account.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or build the hand-in bundle:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What it is

A static site (plain HTML, CSS and ES modules, no build step, no network requests) with:

- **Dashboard** — income, spending, leftover and savings rate for an example household, a donut of the needs/wants/savings split, the 50/30/20 rule check, and the biggest costs.
- **Planner** — edit the income and every line (sliders and numbers stay in sync), add your own lines, remove what does not apply. Totals update live, and the budget is saved on the device.
- **Goals & debt** — how many months a savings goal takes at a fixed monthly amount, and when a debt is gone at a fixed payment (with the interest it costs).
- **Guides** — the 50/30/20 rule, emergency funds, and food costs, with figures.
- **About** — methods (including the amortisation formula) and sources.

The three example households are realistic worked examples in US dollars per month; average US spending shares are from the Bureau of Labor Statistics, Consumer Expenditure Survey 2023.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
