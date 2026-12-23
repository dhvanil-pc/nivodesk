/* Focus timer. It works from the clock, not from counting ticks, so it stays
   right when the tab sleeps, the screen turns off or the page reloads. */
(function () {
  'use strict';

  var MIN = 60000, T = ND.timer = {}, views = [], drawnFor = '', state, waiting, sending = false;

  function blank() {
    var p = ND.store.get('timer.length', { choice: '25', custom: 40 });
    return { phase: 'ready', choice: p.choice, custom: p.custom, task: '', title: '' };
  }

  function load() {
    var s = ND.store.get('timer', null);
    state = s && /^(ready|running|paused|done)$/.test(s.phase) ? s : blank();
    // A finished session from hours ago should not greet the next one.
    if (state.phase === 'done' && state.saved === 'yes' && ND.now() - state.doneAt > 3600000) { state = blank(); }
    waiting = ND.store.get('sessions', []);
  }

  function keep() { ND.store.set('timer', state); }

  function clock() { return new Date().getTime(); }

  T.state = function () { return state; };
  T.waiting = function () { return waiting.length; };

  T.length = function () {
    if (state.phase !== 'ready') { return state.length; }
    return (state.choice === 'custom' ? state.custom : +state.choice) * MIN;
  };

  T.left = function () {
    if (state.phase === 'running') { return Math.min(state.length, Math.max(0, state.endAt - clock())); }
    if (state.phase === 'paused') { return state.left; }
    return state.phase === 'done' ? 0 : T.length();
  };

  T.text = function () {
    var s = Math.ceil(T.left() / 1000);
    return ND.pad(Math.floor(s / 60)) + ':' + ND.pad(s % 60);
  };

  T.active = function () { return state.phase === 'running' || state.phase === 'paused'; };

  T.choose = function (choice, minutes) {
    if (T.active()) { return; }
    if (state.phase === 'done') { state = blank(); }
    state.choice = choice;
    if (minutes) { state.custom = minutes; }
    ND.store.set('timer.length', { choice: state.choice, custom: state.custom });
    keep(); T.draw(true);
  };

  T.pickTask = function (id, title) {
    if (T.active()) { return; }
    if (state.phase === 'done') { state = blank(); }
    state.task = id; state.title = title;
    keep(); T.draw(true);
  };

  T.start = function () {
    var again = state.phase === 'done' ? { task: state.task, title: state.title } : null, now = clock();
    if (T.active()) { return; }
    if (again) { state = blank(); state.task = again.task; state.title = again.title; }
    state.length = T.length();
    state.phase = 'running';
    state.id = now.toString(36) + '-' + Math.random().toString(36).slice(2, 10) + 'x';
    state.startAt = now;
    state.endAt = now + state.length;
    state.demo = ND.demo;
    keep(); T.draw(true);
  };

  // Choose a task and start in one step.
  T.startTask = function (id, title) {
    if (T.active()) { return; }
    T.pickTask(id, title);
    T.start();
  };

  T.pause = function () {
    if (state.phase !== 'running') { return; }
    if (T.left() <= 0) { return tick(); }
    state.left = T.left();
    state.phase = 'paused';
    keep(); T.draw(true);
  };

  T.resume = function () {
    if (state.phase !== 'paused') { return; }
    state.endAt = clock() + state.left;
    state.phase = 'running';
    keep(); T.draw(true);
  };

  T.reset = function () {
    var old = state;
    state = blank();
    state.task = old.task; state.title = old.title;
    keep(); T.draw(true);
  };

  T.askReset = function () {
    if (state.phase === 'done') { return T.reset(); }
    ND.ask('Reset the timer? This focus session will not be saved.', 'Reset', 'Keep going', T.reset, true);
  };

  function finish() {
    var shift = ND.now() - clock(), late = clock() - state.endAt > 5000;
    waiting = ND.store.get('sessions', []);
    if (!ND.find(waiting, state.id)) {
      waiting.push({
        id: state.id, start: state.startAt + shift, end: state.endAt + shift,
        seconds: Math.round(state.length / 1000), task: state.task, title: state.title, demo: !!state.demo
      });
      ND.store.set('sessions', waiting);
    }
    state.phase = 'done';
    state.late = late;
    state.doneAt = state.endAt + shift;
    state.saved = '';
    keep(); T.draw(true);
    T.send();
  }

  // Finished sessions wait on this device until the server has them.
  T.send = function () {
    var next;
    if (sending || !ND.ready) { return; }
    waiting = ND.store.get('sessions', []);
    next = ND.filter(waiting, function (s) { return s.demo === ND.demo; })[0];
    if (!next) { return; }
    sending = true;
    ND.api('session', {}, next, function (err, data) {
      sending = false;
      if (err && err.code !== 'err.session') {
        if (state.phase === 'done' && state.id === next.id) { state.saved = 'no'; keep(); }
        T.draw(true);
        return;
      }
      waiting = ND.filter(ND.store.get('sessions', []), function (s) { return s.id !== next.id; });
      ND.store.set('sessions', waiting);
      if (state.phase === 'done' && state.id === next.id) { state.saved = err ? 'bad' : 'yes'; keep(); }
      if (data) {
        ND.setStats(data.stats);
        if (ND.route === 'focus') { ND.loadHistory(); }
      }
      T.draw(true);
      T.send();
    });
  };

  function tick() {
    if (state.phase === 'running' && clock() >= state.endAt) { return finish(); }
    T.draw(false);
  }

  /* ---------- Drawing ---------- */

  T.draw = function (all) {
    views = ND.filter(views, function (v) { return document.body.contains(v.el); });
    ND.each(views, function (v) { v.draw(all); });
    ND.drawNavTimer();
    // The Dashboard names the task being worked on, so it changes when the timer starts or stops.
    var now = T.active() ? 'on ' + state.task : '';
    if (now !== drawnFor) {
      drawnFor = now;
      if (ND.route === 'dashboard') { ND.redraw(); }
    }
  };

  T.taskItems = function () {
    var items = [{ id: '', name: 'No task' }];
    ND.each(ND.tasks.openTasks(), function (t) { items.push({ id: t.id, name: t.title || 'Untitled task' }); });
    if (state.task && !ND.find(items, state.task)) { items.push({ id: state.task, name: state.title }); }
    return items;
  };

  function line() {
    if (state.phase === 'running') { return 'Ends at ' + ND.clockAt(state.endAt + ND.now() - clock()); }
    if (state.phase === 'paused') { return 'Paused'; }
    if (state.phase !== 'done') { return 'Ready'; }
    if (state.saved === 'yes') { return state.late ? 'Finished at ' + ND.clockAt(state.doneAt) + ' and saved' : 'Finished and saved'; }
    if (state.saved === 'bad') { return 'This focus session could not be saved.'; }
    return state.saved === 'no' ? 'Saved on this device for now' : 'Saving';
  }

  // One timer panel, used on the Dashboard (small) and on Focus (big).
  T.panel = function (big) {
    var digits = ND.h('div', { 'class': 'count', role: 'timer' }),
      say = ND.h('div', { 'class': 'count-line', 'aria-live': 'polite' }),
      ticks = ND.h('div', { 'class': 'ticks', role: 'progressbar', 'aria-label': 'Focus session progress', 'aria-valuemin': 0, 'aria-valuemax': 100 }),
      pick = ND.h('div', { 'class': 'timer-pick' }),
      more = ND.h('div', { 'class': 'timer-task' }),
      foot = ND.h('div', { 'class': 'timer-foot' }),
      el = ND.h('section', { 'class': 'panel timer' + (big ? ' big' : ''), 'aria-label': 'Focus timer' }, [
        ND.h('div', { 'class': 'timer-a' }, [pick, digits, say, ticks]),
        ND.h('div', { 'class': 'timer-b' }, [more, foot])
      ]),
      i, shown = -1, editing = false;
    for (i = 0; i < 25; i++) { ticks.appendChild(ND.h('i')); }

    function custom() {
      var field = ND.h('input', { 'class': 'input', type: 'number', id: 'custom-min', min: 1, max: 180, inputmode: 'numeric', value: state.custom }),
        note = ND.h('p', { 'class': 'field-error', role: 'alert' });
      function set() {
        var n = Number(field.value);
        if (!/^\d+$/.test(field.value) || n < 1 || n > 180) {
          note.textContent = 'Enter a whole number from 1 to 180.';
          field.classList.add('wrong');
          return false;
        }
        note.textContent = '';
        field.classList.remove('wrong');
        if (n !== state.custom) {
          state.custom = n;
          ND.store.set('timer.length', { choice: 'custom', custom: n });
          keep(); draw(false);
        }
        return true;
      }
      field.addEventListener('input', set, false);
      field.addEventListener('focus', function () { editing = true; }, false);
      field.addEventListener('blur', function () { editing = false; }, false);
      el.checkCustom = set;
      return ND.h('div', { 'class': 'custom' }, [ND.h('label', { 'for': 'custom-min' }, 'Minutes'), field, note]);
    }

    function controls() {
      var p = state.phase, busy = T.active(), main, items;
      el.className = 'panel timer' + (big ? ' big' : '') + ' is-' + p;
      el.checkCustom = null;
      ND.clear(pick);
      ND.add(pick, ND.segments([{ id: '25', name: '25 min' }, { id: '50', name: '50 min' }, { id: 'custom', name: 'Custom' }],
        state.choice, function (c) { T.choose(c); }, 'Length', busy));
      if (state.choice === 'custom' && !busy && p !== 'done') { ND.add(pick, custom()); }
      items = T.taskItems();
      ND.clear(more);
      ND.add(more, [
        ND.h('label', { 'class': 'label', 'for': big ? 'timer-task' : 'quick-task' }, 'Task'),
        ND.select(items, state.task, function (id) {
          var t = ND.find(items, id);
          T.pickTask(id, id ? t.name : '');
        }, { id: big ? 'timer-task' : 'quick-task', disabled: busy })
      ]);
      main = p === 'running' ? ['Pause', T.pause] : p === 'paused' ? ['Resume', T.resume]
        : [p === 'done' ? 'Start again' : 'Start', function () { if (!el.checkCustom || el.checkCustom()) { T.start(); } }];
      ND.clear(foot);
      ND.add(foot, [
        ND.button(main[0], 'primary', main[1], { 'class': 'main', id: 'timer-main' }),
        ND.button('Reset', 'quiet', T.askReset, { disabled: p === 'ready' })
      ]);
      if (p === 'done' && state.saved === 'no') {
        ND.add(foot, ND.button('Try again', 'quiet', T.send, { 'class': 'wide' }));
      }
      if (p === 'done' && big && state.task && ND.tasks.canComplete(state.task)) {
        ND.add(foot, ND.button('Complete task', 'quiet', function () { ND.tasks.complete(state.task, true); }, { 'class': 'wide' }));
      }
    }

    function draw(all) {
      var total = T.length(), gone = total - T.left(), n = state.phase === 'ready' ? 0 : Math.floor(gone / total * 25 + 0.0001), k;
      if (all && !editing) {
        var had = el.contains(document.activeElement) && document.activeElement.className;
        controls();
        if (had && /\bmain\b/.test(had)) { foot.firstChild.focus(); }
      }
      ND.digits(digits, T.text());
      ND.text(say, line());
      say.className = 'count-line' + (state.phase === 'done' ? (state.saved === 'yes' ? ' good' : state.saved ? ' bad' : '') : '');
      k = state.phase + n;
      if (k !== shown) {
        shown = k;
        for (i = 0; i < 25; i++) {
          ticks.childNodes[i].className = i < n ? 'on' : i === n && T.active() ? 'now' : '';
        }
        ticks.setAttribute('aria-valuenow', Math.round(n * 4));
      }
    }

    views.push({ el: el, draw: draw });
    controls();
    draw(false);
    return el;
  };

  load();
  setInterval(tick, 250);
  // Catch up at once when the tab wakes or the page comes back.
  document.addEventListener('visibilitychange', tick, false);
  window.addEventListener('focus', tick, false);
  window.addEventListener('pageshow', tick, false);
  window.addEventListener('online', T.send, false);
  // Keep two open tabs in step.
  window.addEventListener('storage', function (e) {
    if (e.key === 'nivodesk.timer' || e.key === 'nivodesk.sessions') {
      load();
      T.draw(true);
      // The other tab saved a session: show it in the totals here too.
      if (e.key === 'nivodesk.timer' && ND.ready && state.phase === 'done' && state.saved === 'yes') {
        ND.loadStats();
        if (ND.route === 'focus') { ND.loadHistory(); }
      }
    }
  }, false);
}());
