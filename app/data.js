// Example household budgets and guide figures for Household Ledger.
// The three presets are realistic worked examples (US dollars per month),
// built from typical spending shares; they are labelled as examples on the
// site, and every figure on the site can be edited in the planner.

export const NEEDS = ['Housing', 'Utilities', 'Food', 'Transport', 'Insurance', 'Health'];
export const WANTS = ['Dining out', 'Entertainment', 'Clothing', 'Subscriptions', 'Travel'];
export const SAVINGS = ['Emergency fund', 'Retirement', 'Debt payoff'];

export const PRESETS = [
  {
    id: 'couple',
    name: 'Maya & Jon — a couple, no kids',
    income: 6400,
    items: [
      { name: 'Housing', amount: 1850, group: 'needs' },
      { name: 'Utilities', amount: 260, group: 'needs' },
      { name: 'Food', amount: 620, group: 'needs' },
      { name: 'Transport', amount: 480, group: 'needs' },
      { name: 'Insurance', amount: 310, group: 'needs' },
      { name: 'Health', amount: 180, group: 'needs' },
      { name: 'Dining out', amount: 240, group: 'wants' },
      { name: 'Entertainment', amount: 150, group: 'wants' },
      { name: 'Clothing', amount: 110, group: 'wants' },
      { name: 'Subscriptions', amount: 65, group: 'wants' },
      { name: 'Travel', amount: 200, group: 'wants' },
      { name: 'Emergency fund', amount: 400, group: 'savings' },
      { name: 'Retirement', amount: 500, group: 'savings' },
      { name: 'Debt payoff', amount: 220, group: 'savings' },
    ],
  },
  {
    id: 'family',
    name: 'The Rivera family — two kids',
    income: 7800,
    items: [
      { name: 'Housing', amount: 2200, group: 'needs' },
      { name: 'Utilities', amount: 340, group: 'needs' },
      { name: 'Food', amount: 980, group: 'needs' },
      { name: 'Transport', amount: 620, group: 'needs' },
      { name: 'Insurance', amount: 420, group: 'needs' },
      { name: 'Health', amount: 260, group: 'needs' },
      { name: 'Childcare', amount: 900, group: 'needs' },
      { name: 'Dining out', amount: 180, group: 'wants' },
      { name: 'Entertainment', amount: 120, group: 'wants' },
      { name: 'Clothing', amount: 160, group: 'wants' },
      { name: 'Subscriptions', amount: 55, group: 'wants' },
      { name: 'Travel', amount: 150, group: 'wants' },
      { name: 'Emergency fund', amount: 350, group: 'savings' },
      { name: 'Retirement', amount: 450, group: 'savings' },
      { name: 'Debt payoff', amount: 300, group: 'savings' },
    ],
  },
  {
    id: 'single',
    name: 'Sam — living alone',
    income: 3900,
    items: [
      { name: 'Housing', amount: 1250, group: 'needs' },
      { name: 'Utilities', amount: 170, group: 'needs' },
      { name: 'Food', amount: 380, group: 'needs' },
      { name: 'Transport', amount: 290, group: 'needs' },
      { name: 'Insurance', amount: 190, group: 'needs' },
      { name: 'Health', amount: 120, group: 'needs' },
      { name: 'Dining out', amount: 160, group: 'wants' },
      { name: 'Entertainment', amount: 90, group: 'wants' },
      { name: 'Clothing', amount: 70, group: 'wants' },
      { name: 'Subscriptions', amount: 45, group: 'wants' },
      { name: 'Travel', amount: 100, group: 'wants' },
      { name: 'Emergency fund', amount: 250, group: 'savings' },
      { name: 'Retirement', amount: 300, group: 'savings' },
      { name: 'Debt payoff', amount: 150, group: 'savings' },
    ],
  },
];

// The 50/30/20 rule: 50% needs, 30% wants, 20% savings and debt payoff.
export const RULE_503020 = { needs: 50, wants: 30, savings: 20 };

// Typical US household spending shares (Bureau of Labor Statistics,
// Consumer Expenditure Survey 2023, rounded): housing about 33 cents of
// every dollar, transport about 17, food about 13.
export const US_AVERAGES = [
  { name: 'Housing', share: 33 },
  { name: 'Transport', share: 17 },
  { name: 'Food', share: 13 },
  { name: 'Insurance & pensions', share: 12 },
  { name: 'Health', share: 8 },
  { name: 'Entertainment', share: 5 },
  { name: 'Everything else', share: 12 },
];

export const GUIDES = [
  {
    id: '503020',
    title: 'The 50/30/20 rule, in one page',
    body: 'Split your after-tax income three ways: 50% for needs (rent, utilities, groceries, transport, insurance), 30% for wants (eating out, streaming, holidays), and 20% for savings and paying off debt. On a $5,000 monthly income that is $2,500 / $1,500 / $1,000. The rule is a starting point, not a law: in an expensive city, needs can run to 60% or more, and the fix is to shrink wants first, not to skip saving entirely. Try the planner with your own numbers and watch the three bars move.',
  },
  {
    id: 'emergency-fund',
    title: 'How big should an emergency fund be?',
    body: 'Three to six months of essential spending is the usual advice. Add up just the needs in your budget — for the Rivera family above that is about $5,720 a month — and three months is roughly $17,000, six months about $34,000. Start smaller: $1,000 covers most surprise car repairs and vet bills, and it is the first milestone that matters. Keep it in a separate savings account so a takeaway does not eat it, and top it back up after every withdrawal.',
  },
  {
    id: 'food-costs',
    title: 'Food: the easiest budget to shrink',
    body: 'Food is about 13% of the average US household budget, and it is the category most people can cut without feeling poorer. Cooking five dinners a week instead of three typically saves a household $150–$250 a month. The planner shows the effect at once: move $200 from dining out to your emergency fund and the savings bar jumps. Meal planning is the mechanism — a list written before the shop, not willpower in the aisle.',
  },
];
