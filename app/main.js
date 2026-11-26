'use strict';
/* HomeLedger bootstrap: the shared state, the money formatting, the
   budget maths, and the first paint. State is a copy of the example
   household, so edits never touch HL_DATA; it is saved to localStorage
   when the browser allows it, and the site works fine without it. */

var HL = (function () {
  var STORE_KEY = 'homeledger-v1';

  /* A fresh copy of the example state, as the site first loads. */
  function freshState() {
    return {
      income: HL_DATA.income,
      categories: HL_DATA.categories.map(function (c) {
        return { id: c.id, group: c.group, label: c.label, amount: c.amount, color: c.color, tip: c.tip };
      }),
      emergencyMonths: HL_DATA.emergencyFund.monthsTarget,
      emergencySaved: HL_DATA.emergencyFund.saved,
      goals: HL_DATA.starterGoals.map(function (g) {
        return { id: g.id, name: g.name, target: g.target, saved: g.saved };
      })
    };
  }

  /* Read saved state back, if the browser kept any and it still parses. */
  function loadState() {
    var state = freshState();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return state;
      var saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        if (typeof saved.income === 'number') state.income = saved.income;
        if (Array.isArray(saved.categories)) {
          saved.categories.forEach(function (sc) {
            var cat = state.categories.find(function (c) { return c.id === sc.id; });
            if (cat && typeof sc.amount === 'number') cat.amount = sc.amount;
          });
        }
        if (saved.emergencyMonths === 3 || saved.emergencyMonths === 6) state.emergencyMonths = saved.emergencyMonths;
        if (typeof saved.emergencySaved === 'number') state.emergencySaved = saved.emergencySaved;
        if (Array.isArray(saved.goals)) state.goals = saved.goals;
      }
    } catch (e) {
      /* Storage unavailable or stale: the example budget still loads. */
    }
    return state;
  }

  var state = loadState();

  /* Persist the current state. A failure (private mode, storage full)
     is ignored: the site keeps working for this visit. */
  function save() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      /* No storage: keep going without saving. */
    }
  }

  /* Back to the example household, in state and in storage. The state
     object itself is kept, so every page keeps reading the same one. */
  function resetExample() {
    var fresh = freshState();
    state.income = fresh.income;
    state.categories = fresh.categories;
    state.emergencyMonths = fresh.emergencyMonths;
    state.emergencySaved = fresh.emergencySaved;
    state.goals = fresh.goals;
    save();
  }

  /* Rupiah formatting without depending on the browser locale:
     Rp12.000.000, with a minus sign kept in front for negatives. */
  function fmt(n) {
    var rounded = Math.round(n);
    var sign = rounded < 0 ? '-' : '';
    var digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return sign + 'Rp' + digits;
  }

  /* The budget maths every page shares. */
  function totals() {
    var needs = 0, wants = 0;
    state.categories.forEach(function (c) {
      if (c.group === 'needs') needs += c.amount;
      else if (c.group === 'wants') wants += c.amount;
    });
    var expenses = needs + wants;
    var savings = state.income - expenses;
    var income = state.income || 0;
    return {
      income: state.income,
      needs: needs,
      wants: wants,
      expenses: expenses,
      savings: savings,
      needsPct: income > 0 ? (needs / income) * 100 : 0,
      wantsPct: income > 0 ? (wants / income) * 100 : 0,
      savingsPct: income > 0 ? (savings / income) * 100 : 0
    };
  }

  return {
    state: state,
    save: save,
    resetExample: resetExample,
    fmt: fmt,
    totals: totals
  };
})();

/* First paint. The scripts sit at the end of the body, so the page is
   already parsed when this runs. */
renderRoute();
