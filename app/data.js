// HomeLedger data: the Alvarez household's budget, November 2026.
// All figures are the household's own demo data, stored in the browser
// (localStorage) so every edit the site offers survives a reload.
// Nothing here is fetched from the network.

const CATEGORIES = [
  { id: 'housing',   name: 'Housing',       color: '#2e6b4f' },
  { id: 'groceries', name: 'Groceries',     color: '#c96f3f' },
  { id: 'dining',    name: 'Dining Out',    color: '#d9a441' },
  { id: 'transport', name: 'Transport',     color: '#4a7fa5' },
  { id: 'utilities', name: 'Utilities',     color: '#7a6aa8' },
  { id: 'health',    name: 'Health',        color: '#c25b7a' },
  { id: 'kids',      name: 'Kids & School', color: '#5a9e6f' },
  { id: 'fun',       name: 'Fun & Leisure', color: '#b0893c' },
  { id: 'clothing',  name: 'Clothing',      color: '#8a6d5b' },
  { id: 'savings',   name: 'Savings',       color: '#3f7d5a' },
];

const MONTHS = [
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
];

// Monthly income: Maya (teacher) + Daniel (electrician) + a little interest.
const INCOME = {
  '2026-10': [
    { source: 'Maya — teaching salary', amount: 4200 },
    { source: 'Daniel — electrician pay', amount: 2650 },
    { source: 'Savings interest', amount: 118 },
  ],
  '2026-11': [
    { source: 'Maya — teaching salary', amount: 4200 },
    { source: 'Daniel — electrician pay', amount: 2650 },
    { source: 'Savings interest', amount: 120 },
  ],
};

// Monthly budget per category, in dollars.
const BUDGETS = {
  '2026-10': {
    housing: 1850, groceries: 700, dining: 240, transport: 360,
    utilities: 295, health: 200, kids: 320, fun: 160, clothing: 100, savings: 900,
  },
  '2026-11': {
    housing: 1850, groceries: 850, dining: 300, transport: 380,
    utilities: 310, health: 220, kids: 340, fun: 180, clothing: 120, savings: 900,
  },
};

// Spending history, June-September, for the Reports trend chart.
// October and November are computed from the transactions above,
// so the chart can never disagree with the itemised lists.
const HISTORY = [
  { month: 'Jun', spent: 4920, income: 6970 },
  { month: 'Jul', spent: 5210, income: 6970 },
  { month: 'Aug', spent: 5480, income: 6970 },
  { month: 'Sep', spent: 5015, income: 6970 },
];

const GOALS_SEED = [
  { id: 'emergency', name: 'Emergency fund', target: 12000, saved: 7400, note: 'Six months of essentials, for peace of mind.' },
  { id: 'vacation',  name: 'Family vacation', target: 3500, saved: 2150, note: 'A week at the coast next summer.' },
  { id: 'car',       name: 'New car down payment', target: 8000, saved: 4800, note: 'Replace the old sedan before winter.' },
  { id: 'college',   name: "Kids' college fund", target: 5000, saved: 1900, note: 'A little each month adds up.' },
];

const BILLS_SEED = [
  { name: 'Rent — Maple Apartments', amount: 1850, due: 'Dec 1',  paid: true },
  { name: 'Electric — City Power',   amount: 132,  due: 'Dec 5',  paid: false },
  { name: 'Internet — FiberLink',    amount: 65,   due: 'Dec 8',  paid: false },
  { name: 'Water — City Water',      amount: 48,   due: 'Dec 12', paid: false },
  { name: 'Phones — MobilePlus',     amount: 86,   due: 'Dec 15', paid: false },
  { name: 'Car insurance — SafeDrive', amount: 142, due: 'Dec 18', paid: false },
];

const TRANSACTIONS_SEED = [
  { d: '2026-11-29', m: 'Pharmacy — cold medicine', c: 'health', a: 22.40 },
  { d: '2026-11-29', m: 'Whole Foods Market', c: 'groceries', a: 96.40 },
  { d: '2026-11-28', m: 'Shell — gas', c: 'transport', a: 48.75 },
  { d: '2026-11-28', m: 'Kids — art class', c: 'kids', a: 40.00 },
  { d: '2026-11-28', m: 'Target — cleaning & paper goods', c: 'groceries', a: 54.30 },
  { d: '2026-11-27', m: 'Cinema — family movie night', c: 'fun', a: 42.00 },
  { d: '2026-11-26', m: 'Thanksgiving groceries', c: 'groceries', a: 128.55 },
  { d: '2026-11-26', m: 'Baking supplies — Thanksgiving', c: 'groceries', a: 38.45 },
  { d: '2026-11-25', m: 'CVS Pharmacy', c: 'health', a: 36.20 },
  { d: '2026-11-24', m: 'Olive Garden — dinner out', c: 'dining', a: 58.90 },
  { d: '2026-11-24', m: 'Starbucks — coffee', c: 'dining', a: 12.60 },
  { d: '2026-11-23', m: 'Target — kids winter coats', c: 'clothing', a: 112.40 },
  { d: '2026-11-23', m: 'Costco — gas', c: 'transport', a: 41.60 },
  { d: '2026-11-22', m: 'Trader Joe’s', c: 'groceries', a: 74.18 },
  { d: '2026-11-21', m: 'City Power — electric bill', c: 'utilities', a: 128.60 },
  { d: '2026-11-21', m: 'Kids soccer fees', c: 'kids', a: 95.00 },
  { d: '2026-11-21', m: 'Whole Foods Market', c: 'groceries', a: 66.80 },
  { d: '2026-11-20', m: 'Uber — airport ride', c: 'transport', a: 24.50 },
  { d: '2026-11-20', m: 'Shell — gas', c: 'transport', a: 44.20 },
  { d: '2026-11-19', m: 'School lunch program', c: 'kids', a: 85.00 },
  { d: '2026-11-19', m: 'Whole Foods Market', c: 'groceries', a: 58.75 },
  { d: '2026-11-19', m: 'Amazon — batteries & bulbs', c: 'utilities', a: 27.90 },
  { d: '2026-11-18', m: 'Chipotle — lunch', c: 'dining', a: 31.75 },
  { d: '2026-11-18', m: 'Car wash + oil top-up', c: 'transport', a: 32.00 },
  { d: '2026-11-17', m: 'Amazon — school supplies', c: 'kids', a: 46.30 },
  { d: '2026-11-17', m: 'Movie rental + snacks', c: 'fun', a: 24.99 },
  { d: '2026-11-16', m: 'Whole Foods Market', c: 'groceries', a: 88.90 },
  { d: '2026-11-16', m: 'Lunch — deli', c: 'dining', a: 19.75 },
  { d: '2026-11-15', m: 'AMC — kids movie', c: 'fun', a: 28.50 },
  { d: '2026-11-14', m: 'Shell — gas', c: 'transport', a: 52.10 },
  { d: '2026-11-14', m: 'Dinner — Thai place', c: 'dining', a: 44.80 },
  { d: '2026-11-13', m: 'Dentist — Leo checkup', c: 'health', a: 75.00 },
  { d: '2026-11-13', m: 'Panera — lunch', c: 'dining', a: 27.45 },
  { d: '2026-11-12', m: 'Pizza night — Domino’s', c: 'dining', a: 34.60 },
  { d: '2026-11-11', m: 'FiberLink — internet', c: 'utilities', a: 65.00 },
  { d: '2026-11-10', m: 'Trader Joe’s', c: 'groceries', a: 67.30 },
  { d: '2026-11-09', m: 'Metro transit pass', c: 'transport', a: 98.00 },
  { d: '2026-11-09', m: 'Uber — downtown', c: 'transport', a: 18.75 },
  { d: '2026-11-08', m: 'Barnes & Noble — books', c: 'kids', a: 41.25 },
  { d: '2026-11-07', m: 'Starbucks — Saturday coffee', c: 'dining', a: 18.40 },
  { d: '2026-11-07', m: 'Michaels — craft supplies', c: 'kids', a: 33.90 },
  { d: '2026-11-06', m: 'Whole Foods Market', c: 'groceries', a: 92.75 },
  { d: '2026-11-05', m: 'MobilePlus — phone bill', c: 'utilities', a: 86.00 },
  { d: '2026-11-04', m: 'Gym — family membership', c: 'health', a: 55.00 },
  { d: '2026-11-03', m: 'Trader Joe’s', c: 'groceries', a: 71.40 },
  { d: '2026-11-03', m: 'Target — toiletries', c: 'health', a: 29.60 },
  { d: '2026-11-02', m: 'Sushi dinner — Sakura', c: 'dining', a: 64.30 },
  { d: '2026-11-02', m: 'Shell — gas', c: 'transport', a: 39.85 },
  { d: '2026-11-01', m: 'Rent — Maple Apartments', c: 'housing', a: 1850.00 },
  // October 2026
  { d: '2026-10-31', m: 'Halloween costumes', c: 'kids', a: 67.50 },
  { d: '2026-10-30', m: 'Whole Foods Market', c: 'groceries', a: 91.20 },
  { d: '2026-10-28', m: 'Shell — gas', c: 'transport', a: 47.90 },
  { d: '2026-10-28', m: 'Dentist — Maya cleaning', c: 'health', a: 90.00 },
  { d: '2026-10-27', m: 'Dinner — Thai place', c: 'dining', a: 46.75 },
  { d: '2026-10-26', m: 'Olive Garden — dinner out', c: 'dining', a: 52.40 },
  { d: '2026-10-26', m: 'Dinner — Italian place', c: 'dining', a: 58.60 },
  { d: '2026-10-25', m: 'Kids — piano lesson', c: 'kids', a: 60.00 },
  { d: '2026-10-24', m: 'Target — school clothes', c: 'clothing', a: 88.00 },
  { d: '2026-10-24', m: 'Shell — gas', c: 'transport', a: 51.30 },
  { d: '2026-10-23', m: 'Car wash', c: 'transport', a: 15.00 },
  { d: '2026-10-22', m: 'CVS Pharmacy', c: 'health', a: 28.75 },
  { d: '2026-10-22', m: 'Whole Foods Market', c: 'groceries', a: 76.40 },
  { d: '2026-10-20', m: 'Trader Joe’s', c: 'groceries', a: 79.60 },
  { d: '2026-10-19', m: 'Starbucks — coffee', c: 'dining', a: 14.20 },
  { d: '2026-10-18', m: 'City Power — electric bill', c: 'utilities', a: 121.30 },
  { d: '2026-10-18', m: 'Amazon — kids books', c: 'kids', a: 38.75 },
  { d: '2026-10-17', m: 'Target — cleaning supplies', c: 'groceries', a: 52.60 },
  { d: '2026-10-16', m: 'School field trip', c: 'kids', a: 60.00 },
  { d: '2026-10-15', m: 'Whole Foods Market', c: 'groceries', a: 82.30 },
  { d: '2026-10-15', m: 'Uber — downtown', c: 'transport', a: 21.40 },
  { d: '2026-10-14', m: 'Whole Foods Market', c: 'groceries', a: 84.10 },
  { d: '2026-10-13', m: 'Movie rental', c: 'fun', a: 19.99 },
  { d: '2026-10-12', m: 'Pizza night — Domino’s', c: 'dining', a: 33.20 },
  { d: '2026-10-12', m: 'Gym — family membership', c: 'health', a: 55.00 },
  { d: '2026-10-11', m: 'Panera — lunch', c: 'dining', a: 26.80 },
  { d: '2026-10-10', m: 'Metro transit pass', c: 'transport', a: 98.00 },
  { d: '2026-10-09', m: 'Whole Foods Market', c: 'groceries', a: 64.25 },
  { d: '2026-10-08', m: 'FiberLink — internet', c: 'utilities', a: 65.00 },
  { d: '2026-10-07', m: 'Kids soccer fees', c: 'kids', a: 95.00 },
  { d: '2026-10-06', m: 'Trader Joe’s', c: 'groceries', a: 69.80 },
  { d: '2026-10-06', m: 'Starbucks — coffee', c: 'dining', a: 11.80 },
  { d: '2026-10-05', m: 'Shell — gas', c: 'transport', a: 43.60 },
  { d: '2026-10-04', m: 'Cinema — family movie', c: 'fun', a: 39.00 },
  { d: '2026-10-03', m: 'Target — home goods', c: 'groceries', a: 48.90 },
  { d: '2026-10-02', m: 'MobilePlus — phone bill', c: 'utilities', a: 86.00 },
  { d: '2026-10-01', m: 'Rent — Maple Apartments', c: 'housing', a: 1850.00 },
];

// ---- state: seed data, then the household's own edits on top ----

const STORE_KEY = 'homeledger-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function freshState() {
  return {
    transactions: TRANSACTIONS_SEED.map((t) => ({ ...t })),
    budgets: JSON.parse(JSON.stringify(BUDGETS)),
    goals: GOALS_SEED.map((g) => ({ ...g })),
    bills: BILLS_SEED.map((b) => ({ ...b })),
  };
}

let state = loadState() || freshState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // Private mode or storage off: the site still works for this visit.
  }
}

function resetState() {
  state = freshState();
  saveState();
}

// ---- helpers every page uses ----

function money(n, cents) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: cents === false ? 0 : 2,
    maximumFractionDigits: cents === false ? 0 : 2,
  });
}

function catName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

function catColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#888';
}

function monthTx(monthId) {
  return state.transactions
    .filter((t) => t.d.slice(0, 7) === monthId)
    .sort((a, b) => (a.d < b.d ? 1 : -1));
}

function monthIncome(monthId) {
  return (INCOME[monthId] || []).reduce((s, x) => s + x.amount, 0);
}

function monthSpent(monthId) {
  return monthTx(monthId)
    .filter((t) => t.c !== 'savings')
    .reduce((s, t) => s + t.a, 0);
}

function monthByCategory(monthId) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTx(monthId)) out[t.c] = (out[t.c] || 0) + t.a;
  return out;
}

function monthBudgetTotal(monthId) {
  return Object.values(state.budgets[monthId] || {}).reduce((s, v) => s + v, 0);
}

function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[m - 1] + ' ' + d;
}

// The month the household is looking at; shared across pages.
function currentMonth() {
  try {
    return sessionStorage.getItem('homeledger-month') || '2026-11';
  } catch (e) {
    return '2026-11';
  }
}

function setCurrentMonth(id) {
  try {
    sessionStorage.setItem('homeledger-month', id);
  } catch (e) {
    // ignore
  }
}
