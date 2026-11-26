'use strict';
/* HomeLedger charts: small hand-built SVG charts, no chart library.
   donutSVG draws a ring split by category; gaugeSVG draws a half-ring
   that shows the savings rate against the 20% target. */

/* A donut ring. parts is a list of {label, value, color}; size is the
   SVG width and height in pixels. Returns an SVG string. */
function donutSVG(parts, size) {
  size = size || 190;
  var total = 0;
  parts.forEach(function (p) { total += p.value; });
  if (total <= 0) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="No spending to show yet">' +
      '<circle cx="60" cy="60" r="46" fill="none" stroke="#dfe7e4" stroke-width="18"/></svg>';
  }
  var cx = 60, cy = 60, r = 46;
  var circumference = 2 * Math.PI * r;
  var offset = 0;
  var circles = '';
  parts.forEach(function (p) {
    var frac = p.value / total;
    var len = Math.max(frac * circumference - 1.5, 0.5);
    circles += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color +
      '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + (circumference - len).toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 60 60)">' +
      '<title>' + p.label + ': ' + Math.round(frac * 100) + '%</title></circle>';
    offset += frac * circumference;
  });
  var centre = '<text x="60" y="56" text-anchor="middle" font-size="15" font-weight="700" fill="#0f2a43">Total</text>' +
    '<text x="60" y="74" text-anchor="middle" font-size="10" fill="#5b6b76">per month</text>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Spending by category donut chart">' +
    circles + centre + '</svg>';
    circles + centre + '</svg>';
}

/* A savings-rate gauge: a half-ring from 0% to 40%, with a marker at the
   20% target. ratePct is the household savings rate as a number. */
function gaugeSVG(ratePct) {
  var max = 40;
  var clamped = Math.max(0, Math.min(ratePct, max));
  var start = -180, span = 180;
  function point(pct) {
    var angle = ((start + (pct / max) * span) * Math.PI) / 180;
    return { x: 100 + 78 * Math.cos(angle), y: 96 + 78 * Math.sin(angle) };
  }
  function arc(pct0, pct1) {
    var a = point(pct0), b = point(pct1);
    return 'M ' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' A 78 78 0 0 1 ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
  }
  var target = point(20);
  var targetTick = 'M ' + target.x.toFixed(1) + ' ' + (target.y - 7).toFixed(1) +
    ' L ' + target.x.toFixed(1) + ' ' + (target.y + 7).toFixed(1);
  var label = '<text x="100" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#0f2a43">' +
    Math.round(ratePct) + '%</text>' +
    '<text x="100" y="106" text-anchor="middle" font-size="11" fill="#5b6b76">savings rate · target 20%</text>';
  return '<svg width="200" height="118" viewBox="0 0 200 118" role="img" aria-label="Savings rate gauge, ' +
    Math.round(ratePct) + ' percent">' +
    '<path d="' + arc(0, max) + '" fill="none" stroke="#e8efec" stroke-width="15" stroke-linecap="round"/>' +
    '<path d="' + arc(0, clamped) + '" fill="none" stroke="#0e7a5f" stroke-width="15" stroke-linecap="round"/>' +
    '<path d="' + targetTick + '" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>' + label + '</svg>';
}

/* A labelled horizontal bar: label on the left, value on the right, and a
   fill showing pct of a 100% track. tone picks the fill colour class. */
function barRow(label, pct, valueText, tone) {
  var safePct = Math.max(0, Math.min(pct, 100));
  var toneClass = tone ? ' bar-fill ' + tone : ' bar-fill';
  return '<div class="progress">' +
    '<div class="progress-label"><span>' + label + '</span><span><strong>' + valueText + '</strong> · ' +
    safePct.toFixed(0) + '%</span></div>' +
    '<div class="bar-track"><div class="' + toneClass + '" style="width:' + safePct.toFixed(1) + '%"></div></div></div>';
}
