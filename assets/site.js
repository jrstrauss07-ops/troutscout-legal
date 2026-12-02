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
  // County hatch timing (2026-11-28): rows are month positions (1.0 = Jan 1 ... 13.0 = next Jan 1, end exclusive).
  var now = new Date(), p = m + (now.getDate() - 1) / new Date(now.getFullYear(), m, 0).getDate();
  var activeP = function (s, e) { return s < e ? (p >= s && p < e) : (p >= s || p < e); };
  var part = function (x) { x = ((x - 1) % 12 + 12) % 12 + 1; var f = x - Math.floor(x); return (f < 0.34 ? 'early ' : f < 0.67 ? 'mid ' : 'late ') + MON[Math.floor(x) - 1]; };
  var span = function (s, e) { return (s <= 1 && e >= 13) ? 'Year-round' : part(s) + '–' + part(e - 0.01); };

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
    var on = rows.filter(function (h) { return activeP(h[1], h[2]); });
    el.innerHTML = on.length ? on.slice(0, 8).map(function (h) {
      var when = span(h[1], h[2]);
      return '<div class="fly">' + fly(h[0]) + '<b>' + esc(h[0]) + '</b><span>' + (h[3] ? '#' + esc(h[3]) + ' · ' : '') + when + '</span></div>';
    }).join('') : '<p class="none">Few hatches this month - try midges, nymphs and streamers.</p>';
  };
  document.querySelectorAll('.flies[data-rows]').forEach(function (el) {
    try { drawFlies(el, JSON.parse(el.dataset.rows)); } catch (e) {}
  });
  document.querySelectorAll('.flies[data-src]').forEach(function (el) {
    var sh = (+el.dataset.shift || 0) / 30.44;  // this water's own timing shift (days -> months), 2026-11-28
    var wrap = function (x) { return x >= 13 ? x - 12 : x < 1 ? x + 12 : x; };
    fetch('/data/hatches/' + el.dataset.src + '.json').then(function (r) { return r.json(); }).then(function (rows) {
      drawFlies(el, rows.map(function (h) { return (h[1] <= 1 && h[2] >= 13) || !sh ? h : [h[0], wrap(h[1] + sh), wrap(h[2] + sh) || 13, h[3]]; }));
    }).catch(function () {});
  });
  // Hatch chart page: this month's rows highlighted and first.
  document.querySelectorAll('.hatch').forEach(function (ul) {
    var on = [];
    ul.querySelectorAll('li[data-s]').forEach(function (li) { if (active(+li.dataset.s, +li.dataset.e)) { li.classList.add('on'); on.push(li); } });
    on.reverse().forEach(function (li) { ul.insertBefore(li, ul.firstChild); });
  });

  // Live flow + water temperature (2026-11-29, owner: "show if they are average, low, high - a chart for each with an
  // average line"). Last 7 days from USGS instantaneous values; "normal for this date" = USGS daily statistics
  // (25th / 50th / 75th percentile of every year on record for today's date), the classes USGS WaterWatch uses.
  var flow = document.querySelector('.flow[data-site]');
  if (flow) {
    var site = flow.dataset.site.replace(/^USGS-/i, ''), today = new Date();  // DB stores 'USGS-01547200'; NWIS wants the number
    var ivUrl = 'https://waterservices.usgs.gov/nwis/iv/?format=json&siteStatus=active&parameterCd=00060,00010&period=P7D&sites=' + site;
    var stUrl = 'https://waterservices.usgs.gov/nwis/stat/?format=rdb&statReportType=daily&statTypeCd=p25,p50,p75&parameterCd=00060,00010&sites=' + site;
    var stats = {};
    var parseStats = function (txt) {
      var rows = txt.split('\n').filter(function (l) { return l && l[0] !== '#'; }), head = (rows[0] || '').split('\t');
      var c = function (n) { return head.indexOf(n); };
      rows.slice(2).forEach(function (l) {
        var f = l.split('\t');
        if (+f[c('month_nu')] === today.getMonth() + 1 && +f[c('day_nu')] === today.getDate()) {
          stats[f[c('parameter_cd')]] = { p25: parseFloat(f[c('p25_va')]), p50: parseFloat(f[c('p50_va')]), p75: parseFloat(f[c('p75_va')]), yrs: f[c('count_nu')] };
        }
      });
    };
    var cls = function (v, s) {
      if (!s || isNaN(s.p50)) return null;
      return v < s.p25 ? ['low', 'Below normal'] : v > s.p75 ? ['high', 'Above normal'] : ['norm', 'Normal'];
    };
    var chart = function (pts, s) {
      var W = 320, H = 110, P = 6;
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      var extra = s && !isNaN(s.p25) ? [s.p25, s.p75] : [];
      var lo = Math.min.apply(null, ys.concat(extra)), hi = Math.max.apply(null, ys.concat(extra));
      if (hi === lo) { hi += 1; lo -= 1; }
      var pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
      var x0 = xs[0], x1 = xs[xs.length - 1] > x0 ? xs[xs.length - 1] : x0 + 1;
      var X = function (t) { return P + (t - x0) / (x1 - x0) * (W - 2 * P); }, Y = function (v) { return H - P - (v - lo) / (hi - lo) * (H - 2 * P); };
      var d = pts.map(function (p, k) { return (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
      var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" class="spark" role="img" aria-label="Last 7 days">';
      if (extra.length) {
        g += '<rect x="' + P + '" y="' + Y(s.p75).toFixed(1) + '" width="' + (W - 2 * P) + '" height="' + Math.max(1, Y(s.p25) - Y(s.p75)).toFixed(1) + '" class="band"/>';
        g += '<line x1="' + P + '" x2="' + (W - P) + '" y1="' + Y(s.p50).toFixed(1) + '" y2="' + Y(s.p50).toFixed(1) + '" class="avg"/>';
      }
      g += '<path d="' + d + '" class="ln"/>';
      var last = pts[pts.length - 1];
      return g + '</svg>';  // no end dot: the chart stretches to the card, a circle would turn into an oval
    };
    var series = function (t) {
      var pts = [];
      (t.values[0].value || []).forEach(function (v, k, a) {
        if (k % 4 && k !== a.length - 1) return;  // ~hourly from 15-minute data
        var n = parseFloat(v.value); if (!isNaN(n) && n > -999) pts.push([Date.parse(v.dateTime), n]);
      });
      return pts;
    };
    Promise.all([
      fetch(ivUrl).then(function (r) { return r.json(); }),
      fetch(stUrl).then(function (r) { return r.text(); }).then(parseStats).catch(function () {})
    ]).then(function (res) {
      var shown = 0;
      (res[0].value.timeSeries || []).forEach(function (t) {
        var p = t.variable.variableCode[0].value, pts = series(t);
        if (pts.length < 2) return;
        var card = flow.querySelector(p === '00060' ? '.fcard' : '.tcard'); if (!card) return;
        var conv = p === '00010' ? function (c) { return c * 9 / 5 + 32; } : function (v) { return v; };
        var s = stats[p] ? { p25: conv(stats[p].p25), p50: conv(stats[p].p50), p75: conv(stats[p].p75), yrs: stats[p].yrs } : null;
        var cp = pts.map(function (q) { return [q[0], conv(q[1])]; }), now = cp[cp.length - 1][1];
        card.querySelector('.val').textContent = p === '00060' ? Math.round(now).toLocaleString() : Math.round(now);
        var c = cls(now, s), b = card.querySelector('.badge');
        if (c) { b.textContent = c[1]; b.className = 'badge ' + c[0]; b.style.display = ''; }
        card.querySelector('.chart').innerHTML = chart(cp, s);
        card.querySelector('.note').textContent = s && !isNaN(s.p50)
          ? 'Normal for ' + MON[today.getMonth()] + ' ' + today.getDate() + ': ' + (p === '00060' ? Math.round(s.p50).toLocaleString() + ' cfs' : Math.round(s.p50) + '\u00b0F') + ' (' + s.yrs + ' yrs of records)'
          : 'Last 7 days \u00b7 no long-term average for this gauge';
        if (!(s && !isNaN(s.p50))) card.querySelector('.legend').style.display = 'none';
        if (p === '00010') {
          card.querySelector('.tip').textContent = now < 45 ? 'Cold - fish slow and deep' : now <= 65 ? 'Prime trout range' : now <= 68 ? 'Warm - fish early and late' : 'Too warm - give trout a break';
        }
        card.style.display = ''; shown++;
      });
      if (shown) flow.style.display = '';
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
  // County pages (2026-12-01, owner): today's top Fish Scores in this county, cards like the home page's.
  var ctops = document.querySelector('.ctops');
  if (ctops && st) {
    var names = {};
    // County pages list their waters in .cols, state pages in .county boxes; both may have the popular list too.
    document.querySelectorAll('.poplist a, .cols a, .county li a').forEach(function (a) {
      var u = a.getAttribute('href') || '';
      if (u.indexOf('/streams/' + st + '/') !== 0 || /\/(county|species|all)\//.test(u)) return;
      var c = a.cloneNode(true); c.querySelectorAll('em, span').forEach(function (x) { x.remove(); });
      names[u.split('/').filter(Boolean).pop()] = [c.textContent.trim(), u];
    });
    var fresh = {}, d0 = new Date();
    [0, 1].forEach(function (k) { var d = new Date(d0.getTime() - k * 864e5); fresh[MON[d.getMonth()] + ' ' + d.getDate()] = 1; });
    fetch('/data/scores/' + st + '.json').then(function (r) { return r.json(); }).then(function (j) {
      var rows = Object.keys(names).filter(function (k) { return j[k] && fresh[j[k][1]]; })
        .map(function (k) { return [k, j[k][0], j[k][1]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 12);
      if (!rows.length) return;
      var tb = function (s) { return s >= 70 ? ['var(--good)', 'Great'] : s >= 50 ? ['var(--fair)', 'Fair'] : ['var(--poor)', 'Tough']; };
      var track = ctops.querySelector('.tops-track');
      track.innerHTML = rows.map(function (r) {
        var b = tb(r[1]);
        return '<a class="top-card" href="' + esc(names[r[0]][1]) + '"><div class="top-ring" style="--p:' + r[1] + ';--c:' + b[0] + '"><span>' + r[1] + '</span></div>' +
          '<div class="top-meta"><div class="top-name">' + esc(names[r[0]][0]) + '</div><div class="top-sub">' + b[1] + '<br>Scored ' + esc(r[2]) + '</div></div></a>';
      }).join('');
      ctops.hidden = false;
      ctops.querySelectorAll('.tops-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var w = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 12 : 240;
          track.scrollBy({ left: +btn.dataset.dir * w });
        });
      });
    }).catch(function () {});
  }

  // /streams/ (2026-12-01, owner): pick a state on the map (or in the list under it), then a county, then land on that
  // county's stream list. Dark like the app's map, no card around it; drag to pan, wheel / pinch / buttons to zoom.
  // The picked state and the county under the pointer glow gold. Shapes come pre-projected from /data/map/
  // (build_web_map.py): us.json and one <st>.json per state.
  var um = document.querySelector('.usmap[data-src]');
  if (um) {
    var base = um.dataset.src, stage = um.querySelector('.um-stage'), nav = um.querySelector('.um-nav'),
      title = um.querySelector('.um-title'), tip = um.querySelector('.um-tip'), ctyBox = um.querySelector('.um-cty'),
      us = null, stNames = {};
    var GLOW = '<defs><filter id="umGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/>' +
      '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    var ZOOM_UI = '<div class="um-zoom"><button type="button" data-z="in" aria-label="Zoom in">+</button>' +
      '<button type="button" data-z="out" aria-label="Zoom out">&minus;</button><button type="button" data-z="reset" aria-label="Reset the map">&#8634;</button></div>';

    // ---- pan + zoom: the whole map is one viewBox we move around
    var view = null, home = null, moved = false;
    var setView = function () {
      var s = stage.querySelector('svg');
      if (s && view) s.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h);
    };
    var zoomAt = function (f, cx, cy) {  // f > 1 zooms in, around (cx, cy) in map units
      var w = Math.min(fit ? fit.w : home.w, Math.max(home.w / 14, view.w / f)), k = w / view.w;
      view = { x: cx - (cx - view.x) * k, y: cy - (cy - view.y) * k, w: w, h: view.h * k };
      clampView(); setView();
    };
    var clampView = function () {  // the map can't be dragged off screen
      var mx = Math.max(0, (view.w - home.w) / 2), my = Math.max(0, (view.h - home.h) / 2);
      view.x = Math.min(home.x + home.w - view.w + mx + view.w * 0.25, Math.max(home.x - mx - view.w * 0.25, view.x));
      view.y = Math.min(home.y + home.h - view.h + my + view.h * 0.25, Math.max(home.y - my - view.h * 0.25, view.y));
    };
    var toMap = function (clientX, clientY) {
      var r = stage.querySelector('svg').getBoundingClientRect();
      return [view.x + (clientX - r.left) / r.width * view.w, view.y + (clientY - r.top) / r.height * view.h];
    };
    var enableZoom = function () {
      var s = stage.querySelector('svg'); if (!s) return;
      fitView();
      var pts = {}, last = null, pinch = null, start = null;
      s.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        var p = toMap(ev.clientX, ev.clientY);
        zoomAt(Math.pow(1.0018, -ev.deltaY), p[0], p[1]);
      }, { passive: false });
      s.addEventListener('pointerdown', function (ev) {
        pts[ev.pointerId] = [ev.clientX, ev.clientY];
        start = start || [ev.clientX, ev.clientY]; moved = false;
        var ids = Object.keys(pts);
        if (ids.length === 2) {
          var a = pts[ids[0]], b = pts[ids[1]];
          pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: view.w };
        }
        last = [ev.clientX, ev.clientY];
      });
      s.addEventListener('pointermove', function (ev) {
        if (!pts[ev.pointerId]) return;
        pts[ev.pointerId] = [ev.clientX, ev.clientY];
        var ids = Object.keys(pts), r = s.getBoundingClientRect();
        if (start && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) > 6) { moved = true; tip.hidden = true; }
        if (ids.length === 2 && pinch) {
          var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          var c = toMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
          zoomAt(view.w / (pinch.w * pinch.d / d), c[0], c[1]);
        } else if (ids.length === 1 && last && moved) {
          view.x -= (ev.clientX - last[0]) / r.width * view.w;
          view.y -= (ev.clientY - last[1]) / r.height * view.h;
          clampView(); setView();
          s.classList.add('dragging');
        }
        last = [ev.clientX, ev.clientY];
      });
      var end = function (ev) {
        delete pts[ev.pointerId];
        if (Object.keys(pts).length < 2) pinch = null;
        if (!Object.keys(pts).length) { start = null; last = null; s.classList.remove('dragging'); }
        else { var k = Object.keys(pts)[0]; last = pts[k]; }
      };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { s.addEventListener(e, end); });
      // a drag is not a click
      s.addEventListener('click', function (ev) { if (moved) { ev.stopPropagation(); ev.preventDefault(); moved = false; } }, true);
      stage.querySelectorAll('.um-zoom button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var z = btn.dataset.z, cx = view.x + view.w / 2, cy = view.y + view.h / 2;
          if (z === 'in') zoomAt(1.6, cx, cy); else if (z === 'out') zoomAt(1 / 1.6, cx, cy);
          else fitView();
        });
      });
    };
    var fit = null, mode = 'us';  // the starting view: the whole map, shaped like the stage
    var fitView = function () {
      var M = home.w / home.h;
      // Size the stage to the map's own shape so the whole map (the US, or a state's counties) fits the screen
      // with nothing cut off; pinch / buttons zoom in from there (2026-12-01).
      var sw = stage.getBoundingClientRect().width;
      stage.style.height = Math.round(Math.max(mode === 'state' ? 300 : 0, Math.min(window.innerHeight * 0.72, sw / M))) + 'px';
      var r = stage.getBoundingClientRect(), A = r.width / Math.max(1, r.height);
      var w = M > A ? home.w : home.h * A;
      var h = w / A;
      fit = { w: M > A ? home.w : home.h * A };
      view = { x: home.x + (home.w - w) / 2, y: home.y + (home.h - h) / 2, w: w, h: h };
      setView();
    };
    var svg = function (vb, inner, label) {
      home = { x: -12, y: -12, w: vb[0] + 24, h: vb[1] + 24 };
      view = { x: home.x, y: home.y, w: home.w, h: home.h };
      return '<svg viewBox="' + home.x + ' ' + home.y + ' ' + home.w + ' ' + home.h + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(label) + '">' + GLOW + inner + '</svg>' + ZOOM_UI;
    };
    window.addEventListener('resize', function () { if (home && stage.querySelector('svg')) fitView(); });

    var showTip = function (ev, html) {
      var r = um.getBoundingClientRect();
      tip.innerHTML = html; tip.hidden = false;
      tip.style.left = (ev.clientX - r.left) + 'px'; tip.style.top = (ev.clientY - r.top) + 'px';
    };
    var wire = function (sel, label, go) {
      stage.querySelectorAll(sel).forEach(function (el) {
        el.addEventListener('mousemove', function (ev) { if (!moved) showTip(ev, label(el)); });
        el.addEventListener('mouseleave', function () { tip.hidden = true; });
        el.addEventListener('click', function () { tip.hidden = true; go(el); });
        el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(el); } });
      });
    };
    // The text list of states under the map drives the map too, and shows which state is picked.
    var listLinks = document.querySelectorAll('.states a[data-st]');
    var markList = function (code) {
      listLinks.forEach(function (a) { a.classList.toggle('on', a.dataset.st === code); });
    };
    listLinks.forEach(function (a) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || !us) return;
        ev.preventDefault();
        location.hash = a.dataset.st;
        um.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    var drawUS = function (prev) {
      mode = 'us';
      title.textContent = 'Pick your state';
      nav.innerHTML = ''; ctyBox.innerHTML = ''; ctyBox.hidden = true; markList(null);
      var hot = null;
      stage.innerHTML = svg(us.vb, us.s.map(function (s) {
        if (s[0] === prev) hot = s;
        return '<path class="s' + (s[3] ? '' : ' off') + '" d="' + s[2] + '" data-st="' + s[0] + '" tabindex="0" role="link" aria-label="' + esc(s[1]) + '"/>';
      }).join('') + (hot ? '<path class="glow" d="' + hot[2] + '"/>' : ''), 'Map of the United States');
      enableZoom();
      wire('.s', function (el) { return esc(stNames[el.dataset.st]) + '<small>Click to see counties</small>'; },
        function (el) { location.hash = el.dataset.st; });
    };
    var cname = function (c) { return c[0] + (/(County|Parish|Borough|Census Area|Municipality|city)$/i.test(c[0]) ? '' : ' County'); };
    var drawState = function (code) {
      mode = 'state';
      var nm = stNames[code];
      title.textContent = 'Pick your county in ' + nm;
      markList(code);
      nav.innerHTML = '<button type="button" class="back">&#8249; All states</button><a class="go" href="/streams/' + code + '/">All ' + esc(nm) + ' waters &#8250;</a>';
      nav.querySelector('.back').addEventListener('click', function () { location.hash = ''; });
      stage.innerHTML = '<p class="muted">Loading ' + esc(nm) + '…</p>';
      fetch(base + code + '.json').then(function (r) { return r.json(); }).then(function (j) {
        if ((location.hash || '').slice(1).toLowerCase() !== code) return;
        // counties first, then the state's own outline on top so its border always reads clearly
        stage.innerHTML = svg(j.vb, j.c.map(function (c, k) {
          return '<path class="c ' + (c[2] ? 'on' : 'off') + '" d="' + c[1] + '" data-k="' + k + '" tabindex="' + (c[2] ? 0 : -1) + '"' +
            (c[2] ? ' role="link" aria-label="' + esc(cname(c)) + '"' : '') + '/>';
        }).join('') + '<path class="glow" d="' + j.o + '"/><path class="hl" d=""/>', nm + ' counties');
        enableZoom();
        var hl = stage.querySelector('.hl');
        var light = function (k) { hl.setAttribute('d', k == null ? '' : j.c[k][1]); };
        wire('.c', function (el) {
          var c = j.c[+el.dataset.k];
          light(c[2] ? +el.dataset.k : null);
          return esc(cname(c)) + '<small>' + (c[2] ? (c[3] ? c[3] + ' waters &middot; Click to open' : 'Click to see streams') : 'No trout water listed') + '</small>';
        }, function (el) { var c = j.c[+el.dataset.k]; if (c[2]) location.href = c[2]; });
        stage.querySelectorAll('.c.on').forEach(function (el) {
          el.addEventListener('focus', function () { light(+el.dataset.k); });
          el.addEventListener('mouseleave', function () { light(null); });
          el.addEventListener('blur', function () { light(null); });
        });
        // The same counties as text: pointing at a name lights its county on the map.
        var on = j.c.map(function (c, k) { return [c, k]; }).filter(function (x) { return x[0][2]; });
        ctyBox.innerHTML = on.length ? '<span class="lbl">' + esc(nm) + ' counties with trout water</span><div class="chips">' + on.map(function (x) {
          return '<a class="chip" href="' + esc(x[0][2]) + '" data-k="' + x[1] + '">' + esc(x[0][0]) + (x[0][3] ? '<em>' + x[0][3] + '</em>' : '') + '</a>';
        }).join('') + '</div>' : '';
        ctyBox.hidden = !on.length;
        ctyBox.querySelectorAll('.chip').forEach(function (a) {
          ['mouseenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { light(+a.dataset.k); }); });
          ['mouseleave', 'blur'].forEach(function (e) { a.addEventListener(e, function () { light(null); }); });
        });
      }).catch(function () { stage.innerHTML = '<p class="muted">The map couldn&#39;t load. Choose a state from the list below.</p>'; });
    };
    var last = null;
    var route = function () {
      var code = (location.hash || '').slice(1).toLowerCase();
      var key = um.querySelector('.um-key');
      if (key) key.hidden = !(code && stNames[code]);
      if (code && stNames[code]) drawState(code); else drawUS(last);
      if (code && stNames[code]) last = code;
    };
    // First look at the US map (2026-12-01, owner): dim it, show a hand tapping it once, then hand the map over -
    // so visitors know it's interactive. Once per page view, only on the US map.
    var HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 30V12a4 4 0 0 1 8 0v14l2-.5a4 4 0 0 1 4.6 2.6l.4-.1a4 4 0 0 1 4.8 3l.2-.04' +
      'a4 4 0 0 1 4.9 3.3L52 44c.8 7-4 14-12 14h-6c-4 0-7-2-9-5l-8-12a4 4 0 0 1 6-5z" fill="#fff" stroke="#0B0D0E" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    var introDone = false;
    var playIntro = function () {
      if (introDone || !stage.querySelector('svg .s')) return;
      introDone = true;
      stage.insertAdjacentHTML('beforeend', '<div class="um-intro" aria-hidden="true"><div class="um-tap"><i></i>' + HAND + '</div><b>Pick a state to explore</b></div>');
      var el = stage.querySelector('.um-intro');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
    };
    var watchIntro = function () {
      if (!('IntersectionObserver' in window)) { playIntro(); return; }
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); playIntro(); }
      }, { threshold: 0.45 });
      io.observe(stage);
    };
    fetch(base + 'us.json').then(function (r) { return r.json(); }).then(function (j) {
      us = j; j.s.forEach(function (s) { stNames[s[0]] = s[1]; });
      route(); window.addEventListener('hashchange', route);
      if (!(location.hash || '').slice(1)) watchIntro();
    }).catch(function () { um.style.display = 'none'; });
  }
})();

/* App teaser (2026-12-01, owner: "create a way to get users to want to click the app"). On a water page
   (stream / lake): an "Only in the app" panel of locked previews right under the score + species row, and a
   slim sticky bar at the bottom of the phone screen. Previews are blurred decoration, never real data. */
(function () {
  var duo = document.querySelector('main .duo');
  var h1 = document.querySelector('.hero h1');
  if (!duo || !h1) return;
  var name = h1.textContent.trim();
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var link = document.querySelector('a.appbtn[href], a.sp-get[href]');
  var href = link ? link.getAttribute('href') : '/';
  var live = !!document.querySelector('a.appbtn[href]');
  var stocked = !!document.querySelector('ul.stock') || /stocked/i.test((document.querySelector('.tags') || {}).textContent || '');
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z" fill="currentColor"/></svg>';
  var bars = '';
  for (var i = 0; i < 14; i++) bars += '<i style="height:' + (22 + Math.round(70 * Math.abs(Math.sin(i * 0.55 + name.length)))) + '%"></i>';
  var tile = function (cls, title, sub, art) {
    return '<a class="ut ' + cls + '" href="' + esc(href) + '"><div class="art" aria-hidden="true">' + art + '</div>' +
      '<span class="lk">' + LOCK + '</span><b>' + title + '</b><small>' + sub + '</small></a>';
  };
  var tiles = [
    tile('t-time', 'Best time to fish today', 'Hour-by-hour Fish Score', '<div class="bars">' + bars + '</div>'),
    stocked
      ? tile('t-stock', 'Next stocking', 'Get an alert the day it’s stocked', '<div class="bell"><span>••• ••, 2027</span><span>••••• · •••••••</span></div>')
      : tile('t-survey', 'Trout population', 'How many trout live here', '<div class="bell"><span>•• lb / acre</span><span>••• trout per mile</span></div>'),
    tile('t-map', 'Species Map', 'Every fish documented here', '<div class="lines"><i></i><i></i><i></i></div>'),
    tile('t-3d', '3D view & trip plan', 'Fly over the water, plan the day', '<div class="terrain"></div>')
  ];
  duo.insertAdjacentHTML('afterend',
    '<section class="unlock"><div class="uh"><span class="lbl">Only in the TroutScout app</span>' +
    '<h2>See everything on ' + esc(name) + '</h2></div><div class="ug">' + tiles.join('') + '</div></section>');

  // Sticky bar: shows once the score row has scrolled away, hides over the page's own app sections.
  var dismissed = false;
  try { dismissed = sessionStorage.getItem('ts-bar') === '1'; } catch (e) {}
  if (dismissed || !('IntersectionObserver' in window)) return;
  document.body.insertAdjacentHTML('beforeend',
    '<div class="appbar" role="complementary" aria-label="Get the app"><img src="/assets/icon-64.png" alt="" width="40" height="40">' +
    '<div class="ab-t"><b>' + esc(name) + '</b><small>Score · species · alerts in TroutScout</small></div>' +
    '<a class="ab-go" href="' + esc(href) + '">' + (live ? 'Get' : 'Soon') + '</a>' +
    '<button class="ab-x" type="button" aria-label="Close">×</button></div>');
  var bar = document.querySelector('.appbar');
  var past = false, inView = [];
  var sync = function () { bar.classList.toggle('on', past && inView.length === 0); };
  new IntersectionObserver(function (es) {
    past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; sync();
  }).observe(duo);
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      var k = inView.indexOf(x.target);
      if (x.isIntersecting && k < 0) inView.push(x.target);
      if (!x.isIntersecting && k >= 0) inView.splice(k, 1);
    });
    sync();
  });
  document.querySelectorAll('.unlock, .cta, .foot').forEach(function (el) { watch.observe(el); });
  bar.querySelector('.ab-x').addEventListener('click', function () {
    bar.parentNode.removeChild(bar);
    try { sessionStorage.setItem('ts-bar', '1'); } catch (e) {}
  });
})();
