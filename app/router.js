'use strict';
/* HomeLedger router: tiny hash router, no library. Routes are the part
   after "#/": "" is the Dashboard, "planner", "benchmarks", "goals" and
   "guides" are the other pages. An unknown route falls back to the
   Dashboard so no link ever lands on a blank page. */

var HL_ROUTES = {
  '': 'renderDashboard',
  'planner': 'renderPlanner',
  'benchmarks': 'renderBenchmarks',
  'goals': 'renderGoals',
  'guides': 'renderGuides'
};

/* The current route name, read from the address bar hash. */
function currentRoute() {
  var hash = window.location.hash || '#/';
  var path = hash.replace(/^#\/?/, '').split('?')[0].split('/')[0];
  return Object.prototype.hasOwnProperty.call(HL_ROUTES, path) ? path : '';
}

/* Paint the page for the current route and mark its nav link active.
   Each view may also expose a renderXInit function that wires up its
   controls after the HTML is in place. */
function renderRoute() {
  var route = currentRoute();
  var fnName = HL_ROUTES[route];
  var view = document.getElementById('app');
  var render = window[fnName];
  if (typeof render === 'function') {
    view.innerHTML = render();
    if (typeof window[fnName + 'Init'] === 'function') window[fnName + 'Init']();
  } else {
    view.innerHTML = '<h1>Page not found</h1><p><a href="#/">Back to the Dashboard</a></p>';
  }
  var links = document.querySelectorAll('.mainnav a');
  links.forEach(function (a) {
    a.classList.toggle('active', (a.getAttribute('data-route') || '') === route);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', renderRoute);
