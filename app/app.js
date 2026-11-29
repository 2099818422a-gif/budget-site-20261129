// HomeLedger app: renders every page from the data in data.js and
// wires up the controls — month switcher, filters, add/edit forms.
// Everything runs in the browser; edits are saved to localStorage.

const App = (function () {
  // ---- shared bits ----

  function el(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function monthLabel(monthId) {
    const m = MONTHS.find((x) => x.id === monthId);
    return m ? m.label : monthId;
  }

  function buildMonthSelect() {
    const sel = el('month-select');
    if (!sel) return;
    sel.innerHTML = MONTHS.map(
      (m) => '<option value="' + m.id + '"' + (m.id === currentMonth() ? ' selected' : '') + '>' + m.label + '</option>'
    ).join('');
    sel.addEventListener('change', () => {
      setCurrentMonth(sel.value);
      render(currentPage);
    });
  }

  function markNav(page) {
    document.querySelectorAll('.nav a').forEach((a) => {
      if (a.dataset.page === page) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  function txRow(t, withDelete) {
    return (
      '<tr>' +
      '<td>' + prettyDate(t.d) + '</td>' +
      '<td>' + esc(t.m) + '</td>' +
      '<td><span class="chip" style="--dot:' + catColor(t.c) + '">' + catName(t.c) + '</span></td>' +
      '<td class="num">−' + money(t.a) + '</td>' +
      (withDelete ? '<td><button class="icon-btn" data-del="' + t.d + '|' + esc(t.m) + '|' + t.a + '" title="Delete">×</button></td>' : '') +
      '</tr>'
    );
  }

  function categoryBars(monthId) {
    const by = monthByCategory(monthId);
    const bud = state.budgets[monthId];
    return CATEGORIES.filter((c) => c.id !== 'savings')
      .map((c) => {
        const spent = by[c.id] || 0;
        const limit = bud[c.id] || 0;
        const pct = limit ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
        const over = limit && spent > limit;
        return (
          '<div class="cat-row">' +
          '<div class="cat-head"><span><i class="dot" style="background:' + c.color + '"></i>' + c.name + '</span>' +
          '<span>' + money(spent, false) + ' <em>of ' + money(limit, false) + '</em></span></div>' +
          '<div class="bar"><div class="fill' + (over ? ' over' : '') + '" style="width:' + pct + '%;background:' + c.color + '"></div></div>' +
          '</div>'
        );
      })
      .join('');
  }

  // ---- dashboard ----

  function renderDashboard(monthId) {
    const income = monthIncome(monthId);
    const spent = monthSpent(monthId);
    const saved = (state.budgets[monthId] || {}).savings || 0;
    const left = income - spent - saved;
    el('stat-income').textContent = money(income, false);
    el('stat-spent').textContent = money(spent, false);
    el('stat-saved').textContent = money(saved, false);
    el('stat-left').textContent = money(left, false);
    el('dash-month').textContent = monthLabel(monthId);
    el('dash-summary').textContent =
      'The Alvarez household brought in ' + money(income, false) + ' in ' + monthLabel(monthId) +
      ' and spent ' + money(spent, false) + ' — ' + money(left, false) +
      ' is still unassigned after the ' + money(saved, false) + ' set aside for savings.';
    const by = monthByCategory(monthId);
    const segs = CATEGORIES.filter((c) => c.id !== 'savings' && (by[c.id] || 0) > 0)
      .map((c) => ({ value: by[c.id], color: c.color, label: c.name }));
    drawDonut(el('donut'), segs, money(spent, false), 'spent in ' + monthLabel(monthId).split(' ')[0]);
    el('cat-bars').innerHTML = categoryBars(monthId);
    const recent = monthTx(monthId).slice(0, 8);
    el('recent-tx').innerHTML = recent.map((t) => txRow(t, false)).join('');
    el('recent-count').textContent = monthTx(monthId).length + ' transactions this month';
    el('bills').innerHTML = state.bills
      .map(
        (b, i) =>
          '<li class="bill' + (b.paid ? ' paid' : '') + '">' +
          '<label><input type="checkbox" data-bill="' + i + '"' + (b.paid ? ' checked' : '') + '> ' +
          '<span><strong>' + esc(b.name) + '</strong><em>Due ' + b.due + '</em></span></label>' +
          '<span class="num">' + money(b.amount) + '</span></li>'
      )
      .join('');
    document.querySelectorAll('[data-bill]').forEach((box) => {
      box.addEventListener('change', () => {
        state.bills[Number(box.dataset.bill)].paid = box.checked;
        saveState();
        renderDashboard(monthId);
      });
    });
  }

  // ---- transactions ----

  function renderTransactions(monthId) {
    const list = el('tx-list');
    const catSel = el('filter-cat');
    const q = (el('filter-q').value || '').toLowerCase();
    const cat = catSel.value;
    let rows = monthTx(monthId);
    if (cat !== 'all') rows = rows.filter((t) => t.c === cat);
    if (q) rows = rows.filter((t) => t.m.toLowerCase().includes(q));
    list.innerHTML = rows.length
      ? rows.map((t) => txRow(t, true)).join('')
      : '<tr><td colspan="5" class="empty">No transactions match. Try another category or search.</td></tr>';
    el('tx-count').textContent = rows.length + ' of ' + monthTx(monthId).length + ' transactions · ' + monthLabel(monthId);
    list.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [d, m, a] = btn.dataset.del.split('|');
        const i = state.transactions.findIndex((t) => t.d === d && t.m === m && String(t.a) === a);
        if (i >= 0) {
          state.transactions.splice(i, 1);
          saveState();
          renderTransactions(monthId);
        }
      });
    });
  }

  function wireTransactions(monthId) {
    const catSel = el('filter-cat');
    catSel.innerHTML =
      '<option value="all">All categories</option>' +
      CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');
    catSel.addEventListener('change', () => renderTransactions(monthId));
    el('filter-q').addEventListener('input', () => renderTransactions(monthId));
    el('add-tx').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const date = el('tx-date').value || '2026-11-29';
      const merchant = el('tx-merchant').value.trim();
      const cat = el('tx-cat').value;
      const amount = Number(el('tx-amount').value);
      const note = el('tx-note');
      if (!merchant || !(amount > 0)) {
        note.textContent = 'Add a merchant name and an amount over $0.';
        return;
      }
      state.transactions.unshift({ d: date, m: merchant, c: cat, a: Math.round(amount * 100) / 100 });
      saveState();
      el('tx-merchant').value = '';
      el('tx-amount').value = '';
      note.textContent = 'Added ' + merchant + ' · ' + money(amount) + '. It is in the list below.';
      renderTransactions(monthId);
    });
  }

  // ---- budgets ----

  function renderBudgets(monthId) {
    const by = monthByCategory(monthId);
    const bud = state.budgets[monthId];
    const total = monthBudgetTotal(monthId);
    const spent = monthSpent(monthId);
    el('budget-total').textContent = money(total, false);
    el('budget-spent').textContent = money(spent, false);
    el('budget-left').textContent = money(total - spent, false);
    el('budgets-month').textContent = monthLabel(monthId);
    el('budget-cards').innerHTML = CATEGORIES.map((c) => {
      const limit = bud[c.id] || 0;
      const used = by[c.id] || 0;
      const pct = limit ? Math.round((used / limit) * 100) : 0;
      const over = used > limit;
      const barPct = Math.min(100, pct);
      return (
        '<article class="budget-card">' +
        '<header><span><i class="dot" style="background:' + c.color + '"></i>' + c.name + '</span>' +
        '<strong>' + money(used, false) + ' <em>of ' + money(limit, false) + '</em></strong></header>' +
        '<div class="bar big"><div class="fill' + (over ? ' over' : '') + '" style="width:' + barPct + '%;background:' + c.color + '"></div></div>' +
        '<p class="' + (over ? 'warn' : 'ok') + '">' +
        (over ? 'Over budget by ' + money(used - limit) + ' — ' + pct + '% used.' : pct + '% used · ' + money(limit - used) + ' left.') +
        '</p>' +
        '<form class="edit-budget" data-cat="' + c.id + '">' +
        '<label>Monthly budget <input type="number" min="0" step="5" value="' + limit + '" aria-label="Monthly budget for ' + c.name + '"></label>' +
        '<button type="submit">Save</button></form>' +
        '</article>'
      );
    }).join('');
    document.querySelectorAll('.edit-budget').forEach((form) => {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = Number(form.querySelector('input').value);
        if (!(v >= 0)) return;
        state.budgets[monthId][form.dataset.cat] = Math.round(v);
        saveState();
        renderBudgets(monthId);
      });
    });
  }

  // ---- goals ----

  function renderGoals() {
    el('goal-cards').innerHTML = state.goals
      .map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return (
          '<article class="goal-card">' +
          '<header><h3>' + esc(g.name) + '</h3><strong>' + pct + '%</strong></header>' +
          '<p class="goal-note">' + esc(g.note) + '</p>' +
          '<div class="bar big"><div class="fill" style="width:' + pct + '%;background:#2e6b4f"></div></div>' +
          '<p><strong>' + money(g.saved, false) + '</strong> saved of ' + money(g.target, false) +
          ' · <em>' + money(g.target - g.saved, false) + ' to go</em></p>' +
          '<form class="add-funds" data-goal="' + g.id + '">' +
          '<label>Add funds <input type="number" min="1" step="5" value="50" aria-label="Amount to add to ' + esc(g.name) + '"></label>' +
          '<button type="submit">Add funds</button></form>' +
          '</article>'
        );
      })
      .join('');
    const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
    const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
    el('goals-summary').textContent =
      'Across ' + state.goals.length + ' goals the household has saved ' + money(totalSaved, false) +
      ' of ' + money(totalTarget, false) + ' — ' + Math.round((totalSaved / totalTarget) * 100) + '% of the way there.';
    document.querySelectorAll('.add-funds').forEach((form) => {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = Number(form.querySelector('input').value);
        if (!(v > 0)) return;
        const g = state.goals.find((x) => x.id === form.dataset.goal);
        g.saved = Math.min(g.target, Math.round((g.saved + v) * 100) / 100);
        saveState();
        renderGoals();
      });
    });
    el('new-goal').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = el('goal-name').value.trim();
      const target = Number(el('goal-target').value);
      if (!name || !(target > 0)) return;
      state.goals.push({
        id: 'g' + Date.now(),
        name,
        target: Math.round(target),
        saved: 0,
        note: 'Started ' + monthLabel(currentMonth()) + '.',
      });
      saveState();
      el('goal-name').value = '';
      el('goal-target').value = '';
      renderGoals();
    });
  }

  // ---- reports ----

  function renderReports(monthId) {
    const rows = HISTORY.map((r) => ({ label: r.month, spent: r.spent, income: r.income }));
    rows.push({ label: 'Oct', spent: monthSpent('2026-10'), income: monthIncome('2026-10') });
    rows.push({ label: 'Nov', spent: monthSpent('2026-11'), income: monthIncome('2026-11') });
    drawBars(el('trend'), rows);
    const by = monthByCategory(monthId);
    const bud = state.budgets[monthId];
    el('report-table').innerHTML = CATEGORIES.filter((c) => c.id !== 'savings')
      .map((c) => {
        const spent = by[c.id] || 0;
        const limit = bud[c.id] || 0;
        const share = monthSpent(monthId) ? Math.round((spent / monthSpent(monthId)) * 100) : 0;
        return (
          '<tr><td><i class="dot" style="background:' + c.color + '"></i>' + c.name + '</td>' +
          '<td class="num">' + money(spent) + '</td>' +
          '<td class="num">' + money(limit) + '</td>' +
          '<td class="num">' + share + '%</td></tr>'
        );
      })
      .join('');
    el('report-month').textContent = monthLabel(monthId);
    const top = CATEGORIES.filter((c) => c.id !== 'savings')
      .map((c) => ({ name: c.name, v: by[c.id] || 0 }))
      .sort((a, b) => b.v - a.v)[0];
    const over = CATEGORIES.filter((c) => c.id !== 'savings' && (by[c.id] || 0) > (bud[c.id] || 0))
      .map((c) => c.name);
    const income = monthIncome(monthId);
    const spent = monthSpent(monthId);
    const rate = income ? Math.round(((income - spent) / income) * 100) : 0;
    const prevSpent = monthSpent(monthId === '2026-11' ? '2026-10' : '2026-11');
    const delta = prevSpent ? Math.round(((spent - prevSpent) / prevSpent) * 100) : 0;
    el('insights').innerHTML =
      '<li><strong>' + top.name + '</strong> is the biggest cost this month at ' + money(top.v, false) +
      ' — ' + Math.round((top.v / spent) * 100) + '% of all spending.</li>' +
      '<li>' + (over.length ? 'Over budget: <strong>' + over.join(', ') + '</strong>. Dining and transport usually run hot near the end of the month.' : 'No category is over budget this month.') + '</li>' +
      '<li>The household kept <strong>' + rate + '%</strong> of its income (' + money(income - spent, false) +
      ') — spending is ' + (delta >= 0 ? 'up ' + delta + '%' : 'down ' + Math.abs(delta) + '%') + ' on the other month on file.</li>';
  }

  // ---- entry ----

  let currentPage = 'dashboard';

  function render(page) {
    const monthId = currentMonth();
    if (page === 'dashboard') renderDashboard(monthId);
    else if (page === 'transactions') renderTransactions(monthId);
    else if (page === 'budgets') renderBudgets(monthId);
    else if (page === 'goals') renderGoals();
    else if (page === 'reports') renderReports(monthId);
  }

  function init(page) {
    currentPage = page;
    markNav(page);
    buildMonthSelect();
    if (page === 'transactions') wireTransactions(currentMonth());
    render(page);
    el('reset-demo').addEventListener('click', () => {
      resetState();
      render(currentPage);
    });
  }

  return { init };
})();
