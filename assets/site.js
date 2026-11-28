/* TroutScout pages (2026-11-27 redesign): fills in the live parts so the HTML itself never changes day to day.
   - Fish Score ring + nearby-water score chips from /data/scores/<state>.json (rewritten daily)
   - "Hatching now": this month's hatches as drawn fly cards (same family/colour idea as the app's My Fly Box)
   - the nearest USGS gauge's live flow and water temperature, straight from USGS
   - hatch-chart highlight and the state page's search box */
(function () {
  var st = document.body.dataset.st;
  var BAND = function (s) { return s >= 70 ? 'good' : s >= 50 ? 'fair' : 'poor'; };
  var LABEL = { good: 'Good', fair: 'Fair', poor: 'Poor' };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var m = new Date().getMonth() + 1;
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var active = function (s, e) { return s <= e ? (m >= s && m <= e) : (m >= s || m <= e); };

  // Scores: this page's ring and the nearby chips.
  var box = document.querySelector('.score[data-k]');
  var chips = document.querySelectorAll('.chip[data-u]');
  if (st && (box || chips.length)) {
    fetch('/data/scores/' + st + '.json').then(function (r) { return r.json(); }).then(function (j) {
      if (box) {
        var v = j[box.dataset.k];
        if (v) {
          var s = v[0], b = BAND(s), ring = box.querySelector('.ring');
          ring.className = 'ring ' + b;
          ring.querySelector('span').textContent = s;
          ring.querySelector('.val').setAttribute('stroke-dasharray', (213.6 * Math.max(0, Math.min(100, s)) / 100).toFixed(1) + ' 214');
          var lab = box.querySelector('.b'); lab.textContent = LABEL[b]; lab.className = 'b ' + b;
          box.querySelector('small').textContent = v[1] ? 'Best 3 hours, ' + v[1] : '';
        }
      }
      chips.forEach(function (c) {
        var k = c.dataset.u.split('/').filter(Boolean).pop(), v = j[k];
        if (v) c.insertAdjacentHTML('beforeend', '<span class="s ' + BAND(v[0]) + '">' + v[0] + '</span>');
      });
    }).catch(function () {});
  }

  // Drawn flies: the hatch's family (mayfly / caddis / stonefly / midge / terrestrial / nymph) and its colour.
  var COL = [[/sulph|pmd|yellow|light cahill|cahill/, '#E7C74A'], [/olive|bwo|baetis|blue.?wing/, '#7C8A4A'], [/green drake/, '#B8BE6E'],
    [/hendrickson|red quill/, '#B07A5A'], [/march brown|brown drake|isonychia|slate/, '#7A5A3E'], [/trico|black|midge/, '#2E2E2E'],
    [/caddis|sedge/, '#A88B5E'], [/stone|salmonfly/, '#C96A2E'], [/golden/, '#D9A43A'], [/white|ephoron/, '#E8E4D8'], [/hopper/, '#9BB04A'], [/ant|beetle/, '#222']];
  var color = function (n) { n = n.toLowerCase(); for (var i = 0; i < COL.length; i++) if (COL[i][0].test(n)) return COL[i][1]; return '#9C7B55'; };
  var HOOK = '<path d="M50 28 Q56 30 54 36 Q52 40 48 38" stroke="#9AA3AA" stroke-width="1.5" fill="none"/>';
  var fly = function (name) {
    var n = name.toLowerCase(), c = color(n), b;
    if (/caddis|sedge/.test(n)) b = '<path d="M14 30 Q30 33 46 28" stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M16 27 L44 22 L46 28 Z" fill="' + c + '" opacity=".8"/><path d="M44 26 L54 18 M44 26 L55 22" stroke="#6E5A3A" stroke-width="1.2"/>';
    else if (/stone|salmonfly/.test(n)) b = '<path d="M10 29 Q30 32 48 27" stroke="' + c + '" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M14 25 L44 22 M14 23 L42 19" stroke="#6E5A3A" stroke-width="2"/><path d="M8 29 L2 25 M8 29 L2 33" stroke="#6E5A3A" stroke-width="1.5"/>';
    else if (/midge|chironom/.test(n)) b = '<path d="M20 30 Q32 32 44 28" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 29 L24 22 M32 29 L32 21" stroke="#E8E4D8" stroke-width="1.5"/><circle cx="44" cy="28" r="2.2" fill="#3A3A3A"/>';
    else if (/hopper|cricket/.test(n)) b = '<path d="M12 30 Q30 34 46 28" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M20 26 L34 20 L44 26" stroke="#7A6A3A" stroke-width="2" fill="none"/><path d="M16 32 L6 40" stroke="' + c + '" stroke-width="2"/>';
    else if (/ant|beetle/.test(n)) b = '<circle cx="22" cy="30" r="5" fill="' + c + '"/><circle cx="38" cy="29" r="6" fill="' + c + '"/><path d="M26 30 L34 30" stroke="' + c + '" stroke-width="2"/><path d="M30 24 L26 18 M30 24 L34 18" stroke="#555" stroke-width="1.2"/>';
    else if (/nymph|scud|worm|larva/.test(n)) b = '<path d="M14 28 Q28 30 44 26" stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="46" cy="25" r="4" fill="#C98A3A"/><path d="M14 28 L6 26" stroke="' + c + '" stroke-width="1.5"/>';
    else b = '<path d="M12 30 Q30 34 50 28" stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 31 L2 27 M10 31 L3 33" stroke="#D9C49A" stroke-width="1.5"/><path d="M38 28 L36 10" stroke="#F2EEE4" stroke-width="5" stroke-linecap="round"/><ellipse cx="38" cy="27" rx="12" ry="3" fill="none" stroke="#C9A877" stroke-width="2" stroke-dasharray="2 2"/>';
    return '<svg viewBox="0 0 60 48" role="img" aria-label="' + esc(name) + ' fly">' + b + HOOK + '</svg>';
  };
  var drawFlies = function (el, rows) {
    var on = rows.filter(function (h) { return active(h[1], h[2]); });
    el.innerHTML = on.length ? on.slice(0, 8).map(function (h) {
      var when = h[1] === h[2] ? MON[h[1] - 1] : MON[h[1] - 1] + '–' + MON[h[2] - 1];
      return '<div class="fly">' + fly(h[0]) + '<b>' + esc(h[0]) + '</b><span>' + (h[3] ? '#' + esc(h[3]) + ' · ' : '') + when + '</span></div>';
    }).join('') : '<p class="none">Few hatches this month - try midges, nymphs and streamers.</p>';
  };
  document.querySelectorAll('.flies[data-rows]').forEach(function (el) {
    try { drawFlies(el, JSON.parse(el.dataset.rows)); } catch (e) {}
  });
  document.querySelectorAll('.flies[data-src]').forEach(function (el) {
    fetch('/data/hatches/' + el.dataset.src + '.json').then(function (r) { return r.json(); }).then(function (rows) { drawFlies(el, rows); }).catch(function () {});
  });
  // Hatch chart page: this month's rows highlighted and first.
  document.querySelectorAll('.hatch').forEach(function (ul) {
    var on = [];
    ul.querySelectorAll('li[data-s]').forEach(function (li) { if (active(+li.dataset.s, +li.dataset.e)) { li.classList.add('on'); on.push(li); } });
    on.reverse().forEach(function (li) { ul.insertBefore(li, ul.firstChild); });
  });

  // Live flow + water temperature.
  var flow = document.querySelector('.flow[data-site]');
  if (flow) {
    fetch('https://waterservices.usgs.gov/nwis/iv/?format=json&siteStatus=active&parameterCd=00060,00010&sites=' + flow.dataset.site)
      .then(function (r) { return r.json(); }).then(function (j) {
        (j.value.timeSeries || []).forEach(function (t) {
          var v = t.values[0].value[0]; if (!v) return;
          var p = t.variable.variableCode[0].value;
          if (p === '00060') {
            flow.querySelector('.cfs').textContent = Math.round(+v.value).toLocaleString();
            flow.querySelector('.when').textContent = 'USGS · ' + new Date(v.dateTime).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
          }
          if (p === '00010') {
            var f = Math.round(v.value * 9 / 5 + 32), mk = flow.querySelector('.tmark');
            flow.querySelector('.tf').textContent = f;
            mk.style.left = Math.max(0, Math.min(100, (f - 32) / 48 * 100)) + '%'; mk.style.display = 'block';
            flow.querySelector('.tnote').textContent = f < 45 ? 'Cold - fish slow and deep' : f <= 65 ? 'Prime trout range' : f <= 68 ? 'Warm - fish early and late' : 'Too warm - give trout a break';
          }
        });
      }).catch(function () {});
  }

  var find = document.querySelector('.find');
  if (find) find.addEventListener('input', function () {
    var q = find.value.toLowerCase();
    document.querySelectorAll('.county li').forEach(function (l) { l.style.display = l.dataset.n.indexOf(q) < 0 ? 'none' : ''; });
    document.querySelectorAll('.county').forEach(function (s) {
      s.style.display = [].some.call(s.querySelectorAll('li'), function (l) { return l.style.display !== 'none'; }) ? '' : 'none';
    });
  });
})();
