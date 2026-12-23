/* Focus: the big timer, this week, and the history, one day at a time. */
(function () {
  'use strict';

  var H = { range: ND.store.get('history', '7'), from: '', to: '', list: null, problem: null, days: 31, ask: 0, open: {} };
  if (!/^(today|7|30)$/.test(H.range)) { H.range = '7'; }

  function span() {
    var today = ND.today();
    if (H.range === 'custom') { return H.from && H.to ? [H.from, H.to] : null; }
    return [H.range === 'today' ? today : ND.addDays(today, H.range === '30' ? -29 : -6), today];
  }

  ND.loadHistory = function () {
    var s = span(), mine = ++H.ask;
    if (!s || s[0] > s[1]) { H.list = s ? [] : null; return ND.redraw(); }
    ND.api('focus', { from: s[0], to: s[1] }, null, function (err, res) {
      if (mine !== H.ask) { return; }
      H.problem = err;
      if (res) { H.list = res.sessions; }
      ND.redraw();
    });
  };

  ND.forgetHistory = function () { H.list = null; H.problem = null; H.days = 31; H.open = {}; };

  function key(r) { return r.task || r.title || '-'; }

  // Newest day first. Inside a day: each task with its total, and the sessions from morning to night.
  function byDay(list) {
    var days = [], seen = {};
    ND.each(list, function (r) {
      var d = seen[r.day], t;
      if (!d) { d = seen[r.day] = { day: r.day, seconds: 0, sessions: [], tasks: [], of: {} }; days.push(d); }
      d.seconds += r.seconds;
      d.sessions.unshift(r);
      t = d.of['k' + key(r)];
      if (!t) { t = d.of['k' + key(r)] = { title: r.title, named: key(r) !== '-', seconds: 0, count: 0 }; d.tasks.push(t); }
      t.seconds += r.seconds; t.count++;
    });
    ND.each(days, function (d) {
      d.tasks.sort(function (a, b) { return b.seconds - a.seconds; });
      d.named = ND.filter(d.tasks, function (t) { return t.named; }).length;
    });
    return days;
  }

  function name(title) { return ND.h('span', { 'class': 'what' + (title ? '' : ' none') }, title || 'No task'); }

  function dayBlock(d, first) {
    var open = H.open[d.day] === undefined ? first : H.open[d.day], id = 'day-' + d.day;
    return ND.h('li', { 'class': 'day-block' + (open ? ' is-open' : '') }, [
      ND.h('h3', {}, ND.h('button', { type: 'button', 'class': 'day-head', id: id, 'aria-expanded': String(open), onclick: function () { H.open[d.day] = !open; ND.redraw(true); } }, [
        ND.h('span', { 'class': 'day-name' }, [ND.dayName(d.day), ND.h('small', {}, (d.named ? ND.count(d.named, 'task') + ', ' : '') + ND.count(d.sessions.length, 'session'))]),
        ND.h('b', {}, ND.duration(d.seconds)), ND.icon('down')
      ])),
      !open ? null : ND.h('div', { 'class': 'day-body' }, [
        ND.h('h4', {}, 'Time per task'),
        ND.h('ul', { 'class': 'per-task' }, d.tasks.map(function (t) {
          var bar = ND.h('i');
          bar.style.width = Math.max(2, Math.round(t.seconds / d.seconds * 100)) + '%';
          return ND.h('li', {}, [
            ND.h('div', { 'class': 'per-line' }, [name(t.title), t.count > 1 ? ND.h('small', {}, ND.count(t.count, 'session')) : null, ND.h('b', {}, ND.duration(t.seconds))]),
            ND.h('div', { 'class': 'per-bar', 'aria-hidden': 'true' }, bar)
          ]);
        })),
        ND.h('h4', {}, 'Timeline'),
        ND.h('ol', { 'class': 'line' }, d.sessions.map(function (r) {
          return ND.h('li', {}, [
            ND.h('span', { 'class': 'at' }, [ND.clock(r.from), ND.h('small', {}, 'to ' + ND.clock(r.to))]),
            ND.h('i', { 'class': 'pin', 'aria-hidden': 'true' }),
            name(r.title), ND.h('b', {}, ND.duration(r.seconds))
          ]);
        }))
      ])
    ]);
  }

  function history() {
    var total = 0, s = span(), bad = s && s[0] > s[1], days = byDay(H.list || []);
    ND.each(days, function (d) { total += d.seconds; });
    return ND.h('section', { 'class': 'panel history' }, [
      ND.h('div', { 'class': 'panel-head' }, [
        ND.h('h2', {}, 'History'),
        ND.select([{ id: 'today', name: 'Today' }, { id: '7', name: 'Last 7 days' }, { id: '30', name: 'Last 30 days' }, { id: 'custom', name: 'Pick dates' }], H.range, function (v) {
          var old = span();
          H.range = v; H.days = 31; H.open = {};
          if (v === 'custom') { H.from = old ? old[0] : ''; H.to = old ? old[1] : ND.today(); } else { ND.store.set('history', v); }
          ND.redraw(true);
          ND.loadHistory();
        }, { 'aria-label': 'Dates to show', id: 'history-range' })
      ]),
      H.range === 'custom' ? ND.h('div', { 'class': 'pad-x' }, ND.range(H, function () { ND.redraw(true); ND.loadHistory(); }, bad)) : null,
      H.problem && !H.list ? ND.h('div', { 'class': 'pad' }, ND.problem('Could not load your focus history.', ND.loadHistory))
        : H.list === null && s ? ND.loadingRows()
          : !H.list || !H.list.length ? (bad ? null : ND.h('p', { 'class': 'hint pad' }, H.range === '30' ? 'No focus sessions in the last 30 days. Finished ones will show here.' : 'No focus sessions in these dates.'))
            : [ND.h('p', { 'class': 'hist-total' }, ND.duration(total) + ' in ' + ND.count(H.list.length, 'focus session') + (days.length > 1 ? ' on ' + days.length + ' days' : '')),
              ND.h('ul', { 'class': 'day-list' }, days.slice(0, H.days).map(function (d, i) { return dayBlock(d, i === 0); })),
              days.length > H.days ? ND.button('Show more', 'plain', function () { H.days += 31; ND.redraw(true); }) : null]
    ]);
  }

  ND.screens.focus = {
    title: 'Focus',
    enter: function () { ND.loadHistory(); },
    draw: function (view, keepTimer) {
      var n = ND.timer.waiting();
      ND.add(view, [
        ND.h('div', { 'class': 'title-line' }, ND.h('h1', {}, 'Focus')),
        n ? ND.h('p', { 'class': 'found' }, ND.count(n, 'focus session') + (n === 1 ? ' is' : ' are') + ' waiting to save.') : null,
        ND.h('div', { 'class': 'cols focus-cols' }, [
          ND.h('div', { 'class': 'side-top' }, keepTimer || ND.timer.panel(true)),
          ND.h('div', { 'class': 'main-col' }, history()),
          ND.h('div', { 'class': 'side-low' }, ND.weekPanel(true))
        ])
      ]);
    }
  };
}());
