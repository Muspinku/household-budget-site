'use strict';
/* HomeLedger views: one render function per page. Each returns an HTML
   string; its matching renderXInit function wires up the controls after
   the router puts the HTML on the page. All figures come from HL.totals()
   and HL.state in main.js, so every page always agrees with the others. */

/* Small HTML escape for text the user types (goal names). */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* A stat card used on the Dashboard. */
function statCard(label, bigHtml, sub, extraClass) {
  return '<div class="card' + (extraClass ? ' ' + extraClass : '') + '">' +
    '<p class="stat-label">' + label + '</p>' +
    '<p class="big">' + bigHtml + '</p>' +
    '<p class="stat-sub">' + sub + '</p></div>';
}

/* The 50/30/20 check block, shared by the Dashboard and the Planner. */
function ruleCheckBlock(t) {
  var needsOk = t.needsPct <= HL_RULE.needs;
  var wantsOk = t.wantsPct <= HL_RULE.wants;
  var saveOk = t.savingsPct >= HL_RULE.savings;
  function chip(ok, label) {
    return '<span class="pill' + (ok ? '' : ' bad') + '">' + (ok ? '✓ ' : '✗ ') + label + '</span>';
  }
  return '<div class="card"><h2>The 50/30/20 check</h2>' +
    '<p class="muted">Needs should stay under 50% of income, wants under 30%, and at least 20% should be saved.</p>' +
    barRow('Needs — target 50%', t.needsPct, HL.fmt(t.needs), needsOk ? '' : 'red') +
    barRow('Wants — target 30%', t.wantsPct, HL.fmt(t.wants), wantsOk ? '' : 'red') +
    barRow('Savings — target 20%', Math.max(t.savingsPct, 0), HL.fmt(Math.max(t.savings, 0)), saveOk ? '' : 'gold') +
    '<p style="margin-top:14px">' + chip(needsOk, 'Needs ' + t.needsPct.toFixed(0) + '%') + ' ' +
    chip(wantsOk, 'Wants ' + t.wantsPct.toFixed(0) + '%') + ' ' +
    chip(saveOk, 'Savings ' + t.savingsPct.toFixed(0) + '%') + '</p>' +
    (needsOk && wantsOk && saveOk
      ? '<div class="callout green"><p><strong>On track.</strong> This budget meets the 50/30/20 rule — keep it up.</p></div>'
      : '<div class="callout"><p><strong>' + (!needsOk ? 'Needs are over the 50% line.' : !wantsOk ? 'Wants are over the 30% line.' : 'Savings are under the 20% target.') +
      '</strong> Trim the biggest item in the over-budget bucket first — the Planner suggests where.</p></div>') +
    '</div>';
}

/* ---------------- Dashboard ---------------- */
function renderDashboard() {
  var t = HL.totals();
  var h = HL_DATA.household;
  var donutParts = HL.state.categories.map(function (c) {
    return { label: c.label, value: c.amount, color: c.color };
  });
  var legend = HL.state.categories.map(function (c) {
    var pct = t.expenses > 0 ? (c.amount / t.expenses * 100) : 0;
    return '<li><span><span class="dot" style="background:' + c.color + '"></span>' + c.label +
      '</span><span class="amt">' + HL.fmt(c.amount) + ' · ' + pct.toFixed(0) + '%</span></li>';
  }).join('');
  var txRows = HL_DATA.transactions.map(function (tx) {
    return '<tr><td>' + tx.date + '</td><td>' + tx.label + '</td><td>' + tx.category +
      '</td><td class="num">' + HL.fmt(tx.amount) + '</td></tr>';
  }).join('');

  return '<p class="eyebrow">Example household · ' + esc(h.name) + ', ' + esc(h.city) + '</p>' +
    '<h1>Dashboard</h1>' +
    '<p class="lede">This month for a family of four in Jakarta, earning ' + HL.fmt(t.income) +
    ' a month. <span class="pill">Example data</span> Edit any figure in the <a href="#/planner">Planner</a> and every page updates.</p>' +
    '<div class="grid grid-4">' +
    statCard('Monthly income', HL.fmt(t.income), 'Take-home pay, ' + esc(h.membersNote.toLowerCase()) + '.', 'stat-income') +
    statCard('Total spending', HL.fmt(t.expenses), 'Needs ' + HL.fmt(t.needs) + ' · wants ' + HL.fmt(t.wants) + '.', 'stat-spent') +
    statCard('Left to save', HL.fmt(Math.max(t.savings, 0)), t.savings < 0 ? 'Spending is over income this month.' : 'Income minus spending.', 'stat-saved') +
    statCard('Savings rate', Math.max(t.savingsPct, 0).toFixed(1) + '<small>%</small>', 'Target: at least 20% of income.') +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:18px">' +
    '<div class="card"><h2>Where the money goes</h2>' +
    '<div class="donut-wrap">' + donutSVG(donutParts, 190) +
    '<ul class="legend" style="flex:1;min-width:220px">' + legend + '</ul></div></div>' +
    '<div class="card"><h2>Savings rate</h2>' +
    '<div class="gauge-wrap">' + gaugeSVG(Math.max(t.savingsPct, 0)) +
    '<p style="max-width:240px">At <strong>' + HL.fmt(Math.max(t.savings, 0)) + ' a month</strong>, this household saves ' +
    Math.max(t.savingsPct, 0).toFixed(1) + '% of its income — above the 20% target. The gold tick marks 20%.</p></div>' +
    '<p style="margin-top:12px"><a class="btn ghost small" href="#/goals">See savings goals →</a></p></div>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:18px">' +
    ruleCheckBlock(t) +
    '<div class="card"><h2>Recent spending</h2>' +
    '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>' +
    '<tbody>' + txRows + '</tbody></table>' +
    '<p class="small muted" style="margin-top:10px">Example transactions, November 2026. <a href="#/planner">Plan next month →</a></p></div>' +
    '</div>';
}

/* ---------------- Planner ---------------- */
function plannerSummaryHtml(t) {
  var html = '<p class="stat-label">Monthly income</p><p class="big">' + HL.fmt(t.income) + '</p>' +
    '<p class="stat-label" style="margin-top:14px">Total spending</p><p class="big">' + HL.fmt(t.expenses) + '</p>' +
    '<p class="stat-label" style="margin-top:14px">Left to save</p><p class="big">' + HL.fmt(Math.max(t.savings, 0)) + '</p>' +
    '<p class="stat-sub">Savings rate: <strong>' + Math.max(t.savingsPct, 0).toFixed(1) + '%</strong> (target 20%)</p>' +
    barRow('Needs — target 50%', t.needsPct, HL.fmt(t.needs), t.needsPct <= HL_RULE.needs ? '' : 'red') +
    barRow('Wants — target 30%', t.wantsPct, HL.fmt(t.wants), t.wantsPct <= HL_RULE.wants ? '' : 'red') +
    barRow('Savings — target 20%', Math.max(t.savingsPct, 0), HL.fmt(Math.max(t.savings, 0)), t.savingsPct >= HL_RULE.savings ? '' : 'gold');
  html += plannerSuggestions(t);
  return html;
}

/* Automatic advice: for each bucket over its limit, name the excess and
   the single biggest category to trim. */
function plannerSuggestions(t) {
  var out = '';
  if (t.needsPct > HL_RULE.needs) {
    var over = t.needs - (t.income * HL_RULE.needs / 100);
    var biggest = HL.state.categories.filter(function (c) { return c.group === 'needs'; })
      .sort(function (a, b) { return b.amount - a.amount; })[0];
    out += '<div class="suggestion"><strong>Needs are ' + HL.fmt(over) + ' over the 50% line.</strong> ' +
      'The biggest need is ' + esc(biggest.label) + ' (' + HL.fmt(biggest.amount) + '). ' +
      'Cutting it by ' + HL.fmt(over) + ' brings needs back inside 50%.</div>';
  }
  if (t.wantsPct > HL_RULE.wants) {
    var overW = t.wants - (t.income * HL_RULE.wants / 100);
    var biggestW = HL.state.categories.filter(function (c) { return c.group === 'wants'; })
      .sort(function (a, b) { return b.amount - a.amount; })[0];
    out += '<div class="suggestion"><strong>Wants are ' + HL.fmt(overW) + ' over the 30% line.</strong> ' +
      'Start with ' + esc(biggestW.label) + ' (' + HL.fmt(biggestW.amount) + ') — pause one subscription or one dinner out a month.</div>';
  }
  if (t.savingsPct < HL_RULE.savings) {
    var short = (t.income * HL_RULE.savings / 100) - Math.max(t.savings, 0);
    out += '<div class="suggestion"><strong>Savings are ' + HL.fmt(short) + ' short of 20%.</strong> ' +
      'Move savings out on payday first — “pay yourself first” — instead of saving what is left over.</div>';
  }
  if (t.savings < 0) {
    out += '<div class="suggestion"><strong>Spending is ' + HL.fmt(-t.savings) + ' over income.</strong> ' +
      'Something has to give this month: cut wants first, then renegotiate a need.</div>';
  }
  if (!out) out = '<div class="callout green"><p><strong>On track.</strong> Needs, wants and savings all sit inside the 50/30/20 rule.</p></div>';
  return out;
}

function renderPlanner() {
  var t = HL.totals();
  function groupInputs(group, title, blurb) {
    var rows = HL.state.categories.filter(function (c) { return c.group === group; }).map(function (c) {
      return '<div style="margin-bottom:12px"><label class="field" for="in-' + c.id + '">' + c.label +
        ' <span class="muted">· ' + c.tip + '</span></label>' +
        '<input type="number" id="in-' + c.id + '" data-cat="' + c.id + '" min="0" step="50000" value="' + c.amount + '"></div>';
    }).join('');
    return '<div class="card"><h2>' + title + '</h2><p class="muted small">' + blurb + '</p>' + rows + '</div>';
  }
  return '<p class="eyebrow">Make it yours</p><h1>Planner</h1>' +
    '<p class="lede">Change any number and the totals, the 50/30/20 check and the advice update at once. ' +
    'Your edits are saved in this browser only — the example household returns when you press Reset.</p>' +
    '<div class="grid grid-2">' +
    '<div><div class="card" style="margin-bottom:18px"><h2>Income</h2>' +
    '<label class="field" for="in-income">Monthly take-home pay (Rp)</label>' +
    '<input type="number" id="in-income" min="0" step="100000" value="' + HL.state.income + '">' +
    '<p class="small muted" style="margin-top:8px">Household: ' + esc(HL_DATA.household.name) + ', ' +
    esc(HL_DATA.household.city) + ' · ' + HL_DATA.household.members + ' people · <span class="pill">Example data</span></p></div>' +
    groupInputs('needs', 'Needs — target 50%', 'The must-haves: housing, food, transport, utilities, education, health.') +
    '<div style="height:18px"></div>' +
    groupInputs('wants', 'Wants — target 30%', 'The nice-to-haves: eating out, subscriptions, shopping.') +
    '</div>' +
    '<div><div class="card" id="planner-summary" style="position:sticky;top:86px">' + plannerSummaryHtml(t) + '</div>' +
    '<p style="margin-top:14px"><button class="btn ghost" id="btn-reset" type="button">Reset to the example budget</button></p></div>' +
    '</div>';
}

function renderPlannerInit() {
  var incomeInput = document.getElementById('in-income');
  if (incomeInput) {
    incomeInput.addEventListener('input', function () {
      HL.state.income = Math.max(0, Number(incomeInput.value) || 0);
      HL.save();
      refreshPlannerSummary();
    });
  }
  document.querySelectorAll('input[data-cat]').forEach(function (input) {
    input.addEventListener('input', function () {
      var cat = HL.state.categories.find(function (c) { return c.id === input.getAttribute('data-cat'); });
      if (cat) {
        cat.amount = Math.max(0, Number(input.value) || 0);
        HL.save();
        refreshPlannerSummary();
      }
    });
  });
  var reset = document.getElementById('btn-reset');
  if (reset) {
    reset.addEventListener('click', function () {
      HL.resetExample();
      renderRoute();
    });
  }
}

function refreshPlannerSummary() {
  var box = document.getElementById('planner-summary');
  if (box) box.innerHTML = plannerSummaryHtml(HL.totals());
}

/* ---------------- Benchmarks ---------------- */
function renderBenchmarks() {
  var b = HL_BPS;
  var regionRows = b.topRegions.map(function (r, i) {
    return '<tr><td>' + (i + 1) + '</td><td>' + r.name + '</td><td class="num">' + HL.fmt(r.perCapita) + '</td></tr>';
  }).join('');
  return '<p class="eyebrow">BPS · Statistics Indonesia · ' + b.year + '</p><h1>Benchmarks</h1>' +
    '<p class="lede">How does your household compare with Indonesia as a whole? The national figures below come from ' +
    'BPS Susenas 2025. Enter your own household size and monthly spending to see where you stand.</p>' +
    '<div class="grid grid-3">' +
    statCard('Average spending per person', HL.fmt(b.perCapitaMonthly) + '<small> / month</small>', 'National average, March 2025 (Susenas).') +
    statCard('Food share of spending', b.foodSharePct.toFixed(2) + '<small>%</small>', 'Food ' + HL.fmt(b.foodPerCapita) + ' · non-food ' + HL.fmt(b.nonFoodPerCapita) + ' per person.') +
    statCard('Household consumption', b.consumptionShareGdpPct.toFixed(2) + '<small>% of GDP</small>', 'Grew ' + b.consumptionGrowthPct.toFixed(2) + '% in 2025.') +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:18px">' +
    '<div class="card"><h2>Food vs non-food</h2>' +
    '<p class="muted">Average monthly spending per person, March 2025.</p>' +
    barRow('Food', b.foodPerCapita / b.perCapitaMonthly * 100, HL.fmt(b.foodPerCapita), '') +
    barRow('Non-food', b.nonFoodPerCapita / b.perCapitaMonthly * 100, HL.fmt(b.nonFoodPerCapita), 'navy') +
    '<p style="margin-top:14px">In September 2025 the average rose to <strong>' + HL.fmt(b.septPerCapita) + '</strong> per person ' +
    '(food ' + HL.fmt(b.septFood) + ', non-food ' + HL.fmt(b.septNonFood) + ').</p></div>' +
    '<div class="card"><h2>Highest-spending regions</h2>' +
    '<p class="muted">Average monthly spending per person, 2025.</p>' +
    '<table><thead><tr><th>#</th><th>Region</th><th class="num">Per person / month</th></tr></thead><tbody>' + regionRows + '</tbody></table>' +
    '<p class="small muted" style="margin-top:10px">Jakarta Selatan leads the country at ' + HL.fmt(3640000) + ' per person a month.</p></div>' +
    '</div>' +
    '<div class="card" style="margin-top:18px"><h2>Compare your household</h2>' +
    '<p class="muted">Enter your household size and total monthly spending. We compare your per-person spending with the national average of ' + HL.fmt(b.perCapitaMonthly) + '.</p>' +
    '<div class="form-row"><div><label class="field" for="cmp-members">People in your household</label>' +
    '<input type="number" id="cmp-members" min="1" max="20" step="1" value="4"></div>' +
    '<div><label class="field" for="cmp-spending">Total monthly spending (Rp)</label>' +
    '<input type="number" id="cmp-spending" min="0" step="100000" value="' + HL.totals().expenses + '"></div></div>' +
    '<div id="cmp-result" style="margin-top:16px"></div></div>' +
    '<p class="small muted" style="margin-top:14px">Source: ' + b.source + '. Figures are national averages — a household in Jakarta spends more than one in a rural province, and a family with children spends differently from a single person.</p>';
}

function renderBenchmarksInit() {
  function update() {
    var members = Math.max(1, Number(document.getElementById('cmp-members').value) || 1);
    var spending = Math.max(0, Number(document.getElementById('cmp-spending').value) || 0);
    var perCapita = spending / members;
    var ratio = perCapita / HL_BPS.perCapitaMonthly;
    var box = document.getElementById('cmp-result');
    if (!box) return;
    var verdict;
    if (ratio < 0.8) verdict = 'below the national average — your household spends less per person than most Indonesians.';
    else if (ratio <= 1.2) verdict = 'close to the national average — right in the middle of Indonesian households.';
    else verdict = 'above the national average — your household spends more per person than most Indonesians.';
    box.innerHTML = '<p class="stat-label">Your spending per person</p>' +
      '<p class="big">' + HL.fmt(Math.round(perCapita)) + ' <small>/ month</small></p>' +
      barRow('You', Math.min(perCapita / 3640000 * 100, 100), HL.fmt(Math.round(perCapita)), '') +
      barRow('National average', HL_BPS.perCapitaMonthly / 3640000 * 100, HL.fmt(HL_BPS.perCapitaMonthly), 'navy') +
      barRow('Jakarta Selatan (highest)', 100, HL.fmt(3640000), 'gold') +
      '<div class="callout' + (ratio <= 1.2 ? ' green' : '') + '"><p><strong>' + (ratio * 100).toFixed(0) + '% of the national average</strong> — ' + verdict + '</p></div>';
  }
  ['cmp-members', 'cmp-spending'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', update);
  });
  update();
}

/* ---------------- Goals ---------------- */
function goalCard(g, isEmergency) {
  var pct = g.target > 0 ? Math.min(g.saved / g.target * 100, 100) : 0;
  var remaining = Math.max(g.target - g.saved, 0);
  return '<div class="card" style="margin-bottom:14px"><div class="rowline"><h3 style="margin:0">' + esc(g.name) + '</h3>' +
    '<span class="pill' + (pct >= 100 ? '' : ' warn') + '">' + pct.toFixed(0) + '%</span></div>' +
    '<p class="muted small" style="margin:6px 0 0">' + HL.fmt(g.saved) + ' saved of ' + HL.fmt(g.target) +
    (remaining > 0 ? ' · ' + HL.fmt(remaining) + ' to go' : ' · goal reached!') + '</p>' +
    '<div class="progress"><div class="bar-track"><div class="bar-fill' + (pct >= 100 ? '' : ' gold') + '" style="width:' + pct.toFixed(1) + '%"></div></div></div>' +
    (isEmergency ? '' : '<p style="margin:10px 0 0"><button class="btn ghost small" type="button" data-add100="' + g.id + '">+ Rp100.000</button> ' +
    '<button class="btn danger small" type="button" data-delgoal="' + g.id + '">Delete</button></p>') +
    '</div>';
}

function renderGoals() {
  var t = HL.totals();
  var months = HL.state.emergencyMonths || 6;
  var target = months * t.expenses;
  var saved = HL.state.emergencySaved;
  var pct = target > 0 ? Math.min(saved / target * 100, 100) : 0;
  var perMonth = Math.max(t.savings, 0);
  var monthsToGo = perMonth > 0 ? Math.max((target - saved) / perMonth, 0) : null;
  var goalsHtml = HL.state.goals.map(function (g) { return goalCard(g, false); }).join('');
  return '<p class="eyebrow">Save with a target</p><h1>Goals</h1>' +
    '<p class="lede">An emergency fund first, then the fun stuff. Your goals live in this browser only.</p>' +
    '<div class="grid grid-2">' +
    '<div><div class="card"><h2>Emergency fund</h2>' +
    '<p class="muted">Aim for <strong>3 to 6 months</strong> of essential spending. One month of spending for the example household is ' + HL.fmt(t.expenses) + '.</p>' +
    '<div class="form-row"><div><label class="field" for="em-months">Months of cover</label>' +
    '<select id="em-months"><option value="3"' + (months === 3 ? ' selected' : '') + '>3 months</option>' +
    '<option value="6"' + (months === 6 ? ' selected' : '') + '>6 months</option></select></div>' +
    '<div><label class="field" for="em-saved">Already saved (Rp)</label>' +
    '<input type="number" id="em-saved" min="0" step="100000" value="' + saved + '"></div></div>' +
    '<div class="progress" style="margin-top:16px"><div class="progress-label"><span>Target: ' + months + ' months × ' + HL.fmt(t.expenses) + '</span><span><strong>' + HL.fmt(target) + '</strong></span></div>' +
    '<div class="bar-track"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div></div>' +
    '<p id="em-status"><strong>' + pct.toFixed(0) + '% funded</strong> — ' + HL.fmt(Math.max(target - saved, 0)) + ' still to save.' +
    (monthsToGo === null ? ' Add savings in the Planner to see how fast this fills up.'
      : ' At the current savings of ' + HL.fmt(perMonth) + ' a month, the fund is full in about <strong>' + monthsToGo.toFixed(1) + ' months</strong>.') + '</p>' +
    '<p class="small muted">Rule of thumb: 3 months if income is steady, 6 months for a family or irregular income.</p></div>' +
    '<div class="card" style="margin-top:18px"><h2>Add a savings goal</h2>' +
    '<div class="form-stack"><div><label class="field" for="goal-name">Goal name</label>' +
    '<input type="text" id="goal-name" placeholder="e.g. Family holiday in Bandung" maxlength="60"></div>' +
    '<div class="form-row"><div><label class="field" for="goal-target">Target amount (Rp)</label>' +
    '<input type="number" id="goal-target" min="0" step="100000" placeholder="5000000"></div>' +
    '<div><label class="field" for="goal-saved">Already saved (Rp)</label>' +
    '<input type="number" id="goal-saved" min="0" step="100000" value="0"></div></div>' +
    '<div><button class="btn" id="btn-addgoal" type="button">Add goal</button> <span id="goal-msg" class="small muted"></span></div></div></div>' +
    '</div>' +
    '<div><h2 style="margin-top:0">Your goals</h2>' + goalsHtml +
    '<p class="small muted">Tip: small, regular additions beat rare big ones. Rp100.000 a week becomes Rp5.200.000 in a year.</p></div>' +
    '</div>';
}

function renderGoalsInit() {
  var monthsSel = document.getElementById('em-months');
  if (monthsSel) {
    monthsSel.addEventListener('change', function () {
      HL.state.emergencyMonths = Number(monthsSel.value);
      HL.save();
      renderRoute();
    });
  }
  var savedInput = document.getElementById('em-saved');
  if (savedInput) {
    savedInput.addEventListener('input', function () {
      HL.state.emergencySaved = Math.max(0, Number(savedInput.value) || 0);
      HL.save();
          var card = savedInput.closest('.card');
          if (card) {
            var t = HL.totals();
            var months = HL.state.emergencyMonths || 6;
            var target = months * t.expenses;
            var pct = target > 0 ? Math.min(HL.state.emergencySaved / target * 100, 100) : 0;
            var bar = card.querySelector('.bar-fill');
            if (bar) bar.style.width = pct.toFixed(1) + '%';
            var status = card.querySelector('#em-status');
            if (status) status.innerHTML = '<strong>' + pct.toFixed(0) + '% funded</strong> — ' + HL.fmt(Math.max(target - HL.state.emergencySaved, 0)) + ' still to save.';
          }
        });
      }
  document.querySelectorAll('[data-add100]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var g = HL.state.goals.find(function (x) { return x.id === btn.getAttribute('data-add100'); });
      if (g) { g.saved += 100000; HL.save(); renderRoute(); }
    });
  });
  document.querySelectorAll('[data-delgoal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      HL.state.goals = HL.state.goals.filter(function (x) { return x.id !== btn.getAttribute('data-delgoal'); });
      HL.save();
      renderRoute();
    });
  });
  var addBtn = document.getElementById('btn-addgoal');
  if (addBtn) {
    addBtn.addEventListener('click', function () {
      var name = document.getElementById('goal-name').value.trim();
      var target = Number(document.getElementById('goal-target').value) || 0;
      var saved = Math.max(0, Number(document.getElementById('goal-saved').value) || 0);
      var msg = document.getElementById('goal-msg');
      if (!name) { if (msg) msg.textContent = 'Give your goal a name first.'; return; }
      if (target <= 0) { if (msg) msg.textContent = 'Set a target amount above zero.'; return; }
      HL.state.goals.push({ id: 'g' + Date.now(), name: name, target: target, saved: Math.min(saved, target) });
      HL.save();
      renderRoute();
    });
  }
}

/* ---------------- Guides ---------------- */
function renderGuides() {
  var cards = HL_GUIDES.map(function (g) {
    var steps = g.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    return '<div class="card"><h2>' + g.title + '</h2><p class="muted">' + g.blurb + '</p><ol style="padding-left:20px;margin:10px 0 0">' + steps + '</ol></div>';
  }).join('');
  return '<p class="eyebrow">Practical, not preachy</p><h1>Guides</h1>' +
    '<p class="lede">Six short guides for keeping a household budget on track — each one takes a few minutes to read and a week to try.</p>' +
    '<div class="grid grid-2">' + cards + '</div>' +
    '<div class="callout" style="margin-top:18px"><p><strong>Start with one.</strong> Pick the guide that fits your biggest leak — usually subscriptions or unplanned grocery trips — and try it for one month before adding another.</p></div>';
}
