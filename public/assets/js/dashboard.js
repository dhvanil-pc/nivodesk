/* Dashboard: what is done and what is left. The number tiles choose what the list shows. */
(function () {
  'use strict';

  var stats = null, statsProblem = null, showAll = {}, pick = '', scope = ND.store.get('scope', 'today');
  if (scope !== 'all') { scope = 'today'; }

  ND.setStats = function (s) { stats = s; statsProblem = null; ND.redraw(); };

  ND.loadStats = function () {
    ND.api('stats', {}, null, function (err, res) {
      if (err) { statsProblem = err; ND.redraw(); return; }
      ND.setStats(res.stats);
    });
  };

  ND.forgetStats = function () { stats = null; statsProblem = null; };

  function weekSeconds() {
    var n = 0;
    ND.each(stats ? stats.week : [], function (d) { n += d.seconds; });
    return n;
  }

  // Sessions finished on this device show in the totals once the server has them.
  ND.statsText = function () {
    return stats ? { today: ND.duration(stats.today.seconds), sessions: String(stats.today.count), week: ND.duration(weekSeconds()) }
      : { today: '–', sessions: '–', week: '–' };
  };

  function shortTime(seconds) {
    var m = Math.round(seconds / 60), h = Math.floor(m / 60);
    if (!m) { return ''; }
    return !h ? m + 'm' : h + 'h' + (m % 60 ? ND.pad(m % 60) : '');
  }

  // Seven bars, Monday to Sunday. Every bar carries its value, so nothing hides behind a hover.
  ND.weekPanel = function (withToday) {
    var top = 3600, today = ND.today(), bars, text = ND.statsText(), table;
    ND.each(stats ? stats.week : [], function (d) { top = Math.max(top, d.seconds); });
    bars = ND.h('div', { 'class': 'week', 'aria-hidden': 'true' }, (stats ? stats.week : [{}, {}, {}, {}, {}, {}, {}]).map(function (d) {
      var bar = ND.h('i'), h = d.seconds ? Math.max(4, Math.round(d.seconds / top * 88)) : 0;
      bar.style.height = h + 'px';
      return ND.h('div', { 'class': 'day' + (d.day === today ? ' is-today' : '') }, [
        ND.h('div', { 'class': 'plot' }, [ND.h('span', {}, shortTime(d.seconds || 0)), h ? bar : null]),
        ND.h('b', {}, d.day ? ND.weekday(d.day).slice(0, 3) : '')
      ]);
    }));
    table = stats ? ND.h('ul', { 'class': 'sr' }, stats.week.map(function (d) { return ND.h('li', {}, ND.weekday(d.day) + ': ' + ND.duration(d.seconds)); })) : null;
    return ND.h('section', { 'class': 'panel week-panel' + (stats && !weekSeconds() ? ' is-empty' : ''), 'aria-label': 'Focus time this week' }, [
      withToday ? [ND.h('div', { 'class': 'two-figures' }, [
        ND.h('div', {}, [ND.h('b', { 'class': 'figure' }, text.today), ND.h('span', {}, 'Today, ' + ND.count(stats ? stats.today.count : 0, 'session'))]),
        ND.h('div', {}, [ND.h('b', { 'class': 'figure' }, text.week), ND.h('span', {}, 'This week')])
      ]), goalLine()] : ND.h('div', { 'class': 'panel-head' }, [ND.h('h2', {}, 'This week'), ND.h('b', { 'class': 'head-figure' }, text.week)]),
      statsProblem ? ND.problem('Could not load your focus history.', ND.loadStats) : bars,
      statsProblem ? null : table,
      stats && !weekSeconds() ? ND.h('p', { 'class': 'hint' }, 'Your focus time will show here after your first focus session this week.') : null
    ]);
  };

  // Kept on the server, so every device has the same goal. Demo mode shows it but cannot change it.
  function goalLine() {
    var hours = [], i;
    for (i = 1; i < 9; i++) { hours.push({ id: String(i), name: ND.count(i, 'hour') }); }
    return !stats ? null : ND.h('div', { 'class': 'goal-line' }, [
      ND.h('label', { 'for': 'goal' }, 'Daily goal'),
      ND.select(hours, String(stats.goal / 3600), function (v) {
        ND.api('goal', {}, { hours: +v }, function (err, res) {
          if (err) { ND.toast('Could not save your daily goal. ' + err.message, { error: true }); ND.redraw(true); return; }
          ND.setStats(res.stats);
          ND.toast('Daily goal saved.');
        });
      }, { id: 'goal', disabled: ND.demo })
    ]);
  }

  function lateText(t) { return ND.count(-ND.daysBetween(ND.today(), t.due), 'day') + ' late'; }

  // One task to start with. While the timer is on, the task it is counting for.
  function nextPanel() {
    var T = S(), timer = ND.timer.state(), on = ND.timer.active(), t = on ? T.get(timer.task) : T.next(), title;
    if (!T.data || pick || (on ? !timer.task : !t)) { return null; }
    title = t ? T.name(t) : timer.title;
    return ND.h('section', { 'class': 'panel next' }, [
      ND.h('div', { 'class': 'next-main' }, [
        ND.h('div', { 'class': 'next-line' }, [
          ND.h('h2', {}, on ? 'Working on now' : 'Do this next'),
          t ? ND.priority(T.option('priority', t.priority)) : null,
          t && t.due && !T.isDone(t) ? ND.h('span', { 'class': 'due' + (T.isOverdue(t) ? ' late' : '') }, T.isOverdue(t) ? lateText(t) : T.dueText(t)) : null
        ]),
        t ? T.nameButton(t) : ND.h('p', { 'class': 'task-name' }, title)
      ]),
      on ? null : ND.button('Start focus', 'primary', function () {
        ND.timer.startTask(t.id, title);
        if (ND.id('timer-main')) { ND.id('timer-main').focus(); }
      })
    ]);
  }

  function row(t, late) {
    return ND.h('li', { 'class': 'row' + (late ? ' row-late' : '') + (S().isDone(t) ? ' is-done' : '') }, [
      S().check(t),
      ND.h('div', { 'class': 'row-main' }, S().nameButton(t)),
      ND.h('div', { 'class': 'row-side' }, [
        ND.priority(S().option('priority', t.priority)),
        late ? ND.h('span', { 'class': 'due late' }, lateText(t)) : ND.status(S().option('status', t.status))
      ]),
      late && !S().isDone(t) ? ND.button('Today', 'quiet', function () { S().toToday(t.id); }, { 'class': 'to-today', title: 'Move to today', 'aria-label': 'Move to today: ' + S().name(t), disabled: !!t.saving }) : null
    ]);
  }

  function S() { return ND.tasks; }

  // key remembers which lists the person opened in full.
  function listPanel(title, list, limit, key, late, empty, side) {
    var shown = showAll[key] ? list : list.slice(0, limit), rest = list.length - shown.length;
    return ND.h('section', { 'class': 'panel list-panel' }, [
      ND.h('div', { 'class': 'panel-head' }, [ND.h('h2', {}, title), list.length ? ND.h('span', { 'class': 'num' }, list.length) : null, side]),
      list.length ? ND.h('ul', {}, shown.map(function (t) { return row(t, late); })) : ND.h('div', { 'class': 'pad empty-panel' }, empty),
      rest > 0 ? ND.button('Show ' + rest + ' more', 'plain', function () { showAll[key] = true; ND.redraw(true); }) : null
    ]);
  }

  function inScope(t) { return scope === 'all' || S().isToday(t); }

  function counts() {
    var c = { total: 0, todo: 0, doing: 0, done: 0, late: 0 };
    ND.each(S().all(), function (t) {
      if (inScope(t)) { c.total++; c[S().group(t)]++; }
      if (S().isOverdue(t)) { c.late++; }
    });
    return c;
  }

  function choose(key) {
    pick = pick === key ? '' : key;
    ND.redraw(true);
  }

  function tiles() {
    var c = counts(), dated = S().data && S().field('date'), has = S().data && (dated || scope === 'all'), text = ND.statsText(),
      met = stats && stats.today.seconds >= stats.goal, goalBar = ND.h('i'),
      percent = c.total ? Math.floor(c.done / c.total * 100) : 0, bar = ND.h('div', { 'class': 'meter', 'aria-hidden': 'true' });
    function tile(key, label, n, ok) {
      return ND.h('button', {
        type: 'button', id: 'kpi-' + key, 'class': 'kpi k-' + key + (pick === key ? ' is-on' : '') + (ok ? '' : ' is-off'),
        disabled: !ok, 'aria-pressed': String(pick === key), onclick: function () { choose(key); }
      }, [ND.h('span', { 'class': 'kpi-label' }, label), ND.h('b', { 'class': 'kpi-n' }, ok ? n : '–')]);
    }
    ND.each([['done', 'm-done'], ['doing', 'm-move'], ['todo', 'm-left']], function (p) {
      if (has && c[p[0]]) { var i = ND.h('i', { 'class': p[1] }); i.style.webkitFlexGrow = c[p[0]]; i.style.flexGrow = c[p[0]]; bar.appendChild(i); }
    });
    goalBar.style.width = (stats ? Math.min(100, stats.today.seconds / stats.goal * 100) : 0) + '%';
    return ND.h('section', { 'class': 'kpis', 'aria-label': 'Progress' }, [
      ND.h('button', { type: 'button', id: 'kpi-all', 'class': 'kpi k-all' + (pick === 'all' ? ' is-on' : ''), disabled: !has, 'aria-pressed': String(pick === 'all'), onclick: function () { choose('all'); } }, [
        ND.h('span', { 'class': 'kpi-label' }, [scope === 'all' ? 'All progress' : "Today's progress", has && c.total ? ND.h('em', {}, percent + '%') : null]),
        ND.h('span', { 'class': 'kpi-say' }, has ? (c.total ? [ND.h('b', {}, c.done), ' of ' + c.total + ' done'] : scope === 'all' ? 'No tasks yet' : 'Nothing due today') : '–'),
        bar
      ]),
      tile('todo', 'Pending', c.todo, has),
      tile('doing', 'In progress', c.doing, has),
      tile('done', 'Completed', c.done, has),
      tile('late', 'Overdue', c.late, dated),
      ND.h('button', { type: 'button', 'class': 'kpi k-focus' + (met ? ' is-met' : ''), onclick: function () { ND.go('focus'); } }, [
        ND.h('span', { 'class': 'kpi-label' }, met ? [ND.h('span', { 'class': 'on-wide' }, 'Focus time today'), ND.h('span', { 'class': 'on-phone' }, 'Focus goal reached')] : 'Focus time today'),
        ND.h('span', { 'class': 'kpi-figures' }, [
          ND.h('b', { 'class': 'kpi-time' }, text.today), ' ',
          ND.h('span', { 'class': 'kpi-sub' }, stats ? [met ? 'Goal reached' : 'of ' + ND.duration(stats.goal), ND.h('span', { 'class': 'kpi-more' }, ', ' + ND.count(stats.today.count, 'session'))] : '–')
        ]),
        ND.h('span', { 'class': 'goal-bar', 'aria-hidden': 'true' }, goalBar)
      ])
    ]);
  }

  // The list under the tiles. With no tile chosen it is simply what is left to do.
  function lists() {
    var T = S(), all = T.all(), today = scope === 'today', end = today ? ' today' : '', names, back, list, late, group, none;
    if (!T.data) {
      return ND.h('section', { 'class': 'panel list-panel' }, [ND.h('div', { 'class': 'panel-head' }, ND.h('h2', {}, 'To do' + end)),
        T.problem ? ND.h('div', { 'class': 'pad' }, ND.problem(T.problem.message, function () { T.load(); })) : ND.loadingRows()]);
    }
    if (!T.field('date') && today) {
      return ND.h('section', { 'class': 'panel list-panel' }, [ND.h('div', { 'class': 'panel-head' }, ND.h('h2', {}, 'To do today')),
        ND.h('div', { 'class': 'pad' }, ND.h('p', { 'class': 'hint' }, 'No due date property is matched, so tasks for today cannot be shown. Check Field matching in Settings.'))]);
    }
    // A task just completed stays in its list while Undo is offered.
    function of(g) { return T.sort(ND.filter(all, function (t) { return inScope(t) && (T.group(t) === g || T.held(t) === g); })); }
    late = T.sort(ND.filter(all, function (t) { return T.isOverdue(t) || (T.held(t) && t.due && t.due < ND.today()); }));
    group = pick === 'todo' || pick === 'doing' || pick === 'done' ? pick : '';
    names = { todo: 'Pending', doing: 'In progress', done: 'Completed' };
    back = pick ? ND.h('div', { 'class': 'head-side' }, [
      ND.button('Open in Tasks', 'plain', function () {
        T.setFilter({ date: pick === 'late' ? 'overdue' : today ? 'today' : '', status: group ? '@' + group : '' });
        ND.go('tasks');
      }),
      ND.iconButton('close', 'Back to all tasks to do', function () { choose(pick); })
    ]) : null;
    if (pick === 'late') { return listPanel('Overdue', late, 8, 'late', true, ND.h('p', { 'class': 'hint' }, 'Nothing is overdue.'), back); }
    if (group) { return listPanel(names[group] + end, of(group), 8, group, false, ND.h('p', { 'class': 'hint' }, 'No tasks here' + (today ? ' for today.' : '.')), back); }
    if (pick === 'all') {
      list = of('doing').concat(of('todo'));
      list = ND.filter(list, function (t) { return !T.isDone(t) || T.held(t); });
      return [listPanel('Still to do' + end, list, 5, 'left', false, ND.h('p', { 'class': 'hint' }, 'Nothing left to do.'), back),
        listPanel('Completed' + end, ND.filter(of('done'), function (t) { return !T.held(t); }), 5, 'finished', false, ND.h('p', { 'class': 'hint' }, 'Completed tasks will show here.'))];
    }
    list = T.sort(ND.filter(all, function (t) { return inScope(t) && (!T.isDone(t) || T.held(t)) && (today || !T.isOverdue(t)); }));
    none = counts().done > 0;
    return [
      listPanel('To do' + end, list, 5, 'open', false, [
        ND.h('p', { 'class': 'hint' }, today ? (none ? "All of today's tasks are done." : 'Nothing due today.') : 'Nothing else to do.'),
        ND.button('New task', 'quiet', function () { S().edit(); })]),
      late.length ? listPanel('Overdue', late, 3, 'late3', true, null) : null
    ];
  }

  function drawClock() {
    var d = ND.local(), h = d.getUTCHours(), el = ND.id('clock');
    if (!el) { return; }
    ND.digits(el.childNodes[0], ((h + 11) % 12 + 1) + ':' + ND.pad(d.getUTCMinutes()));
    ND.digits(el.childNodes[1], ':' + ND.pad(d.getUTCSeconds()));
    ND.text(el.childNodes[2], h < 12 ? 'AM' : 'PM');
  }

  ND.screens.dashboard = {
    title: 'Dashboard',
    enter: function () { pick = ''; showAll = {}; },
    draw: function (view, keepTimer) {
      ND.add(view, [
        ND.h('div', { 'class': 'title-line dash-head' }, [
          ND.h('h1', {}, [ND.h('span', { 'class': 'sr' }, 'Dashboard, '), ND.h('span', { 'class': 'long' }, ND.longDate()), ND.h('span', { 'class': 'short', 'aria-hidden': 'true' }, ND.longDate(true))]),
          ND.h('div', { 'class': 'scope' }, ND.segments([{ id: 'today', name: 'Today' }, { id: 'all', name: 'All tasks' }], scope, function (v) {
            scope = v; ND.store.set('scope', v); ND.redraw(true);
          }, 'Tasks to count')),
          ND.h('div', { 'class': 'clock', id: 'clock', role: 'timer', 'aria-label': 'Clock' }, [ND.h('span', { 'class': 'hm' }), ND.h('span', { 'class': 'sec' }), ND.h('span', { 'class': 'ampm' })])
        ]),
        tiles(),
        ND.h('div', { 'class': 'cols dash-cols' }, [
          ND.h('div', { 'class': 'side-top' }, keepTimer || ND.timer.panel(false)),
          ND.h('div', { 'class': 'main-col' }, [nextPanel(), lists()]),
          ND.h('div', { 'class': 'side-low' }, ND.weekPanel(false))
        ])
      ]);
      drawClock();
    },
    second: drawClock
  };
}());
