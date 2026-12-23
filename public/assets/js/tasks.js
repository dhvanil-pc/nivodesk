/* Tasks: the shared list, changes, and the Tasks screen (board and list). */
(function () {
  'use strict';

  var S = ND.tasks = { data: null, syncing: false, problem: null },
    ANY = '', NONE = '-none-', lastSync = 0, holding = {};

  /* ---------- The list ---------- */

  S.field = function (name) { return S.data ? S.data.schema.fields[name] : null; };

  S.option = function (field, id) {
    var f = S.field(field);
    return f ? ND.find(f.options, id) : null;
  };

  S.group = function (t) {
    var o = S.option('status', t.status);
    return o ? o.group : 'todo';
  };

  S.isDone = function (t) { return S.group(t) === 'done'; };
  S.isOverdue = function (t) { return !!t.due && t.due < ND.today() && !S.isDone(t); };
  S.isToday = function (t) {
    var today = ND.today();
    return !!t.due && (t.due === today || (!!t.start && t.start <= today && t.due >= today));
  };

  S.all = function () { return S.data ? S.data.tasks : []; };
  S.get = function (id) { return ND.find(S.all(), id); };

  S.canComplete = function (id) {
    var t = S.get(id), f = S.field('status');
    return !!(t && f && f.done && !S.isDone(t));
  };

  function rank(t) {
    var o = S.option('priority', t.priority);
    return o ? o.rank : 99;
  }

  // In progress first, then priority, then the earliest date and time.
  S.sort = function (list) {
    var order = { doing: 0, todo: 1, done: 2 };
    return list.slice().sort(function (a, b) {
      var g = order[S.group(a)] - order[S.group(b)], x, y;
      if (g) { return g; }
      if (rank(a) !== rank(b)) { return rank(a) - rank(b); }
      x = (a.due || '9999') + (a.time || '99'); y = (b.due || '9999') + (b.time || '99');
      if (x !== y) { return x < y ? -1 : 1; }
      return a.title.toLowerCase() < b.title.toLowerCase() ? -1 : 1;
    });
  };

  function byDate(list) {
    return list.slice().sort(function (a, b) {
      var x = (a.due || '9999') + (a.time || '99'), y = (b.due || '9999') + (b.time || '99');
      if (x !== y) { return x < y ? -1 : 1; }
      return rank(a) - rank(b) || (a.title.toLowerCase() < b.title.toLowerCase() ? -1 : 1);
    });
  }

  S.openTasks = function () {
    return S.sort(ND.filter(S.all(), function (t) { return !S.isDone(t); }));
  };

  // The one task to start with: due today or late if there is any, else any open task.
  S.next = function () {
    var open = S.openTasks();
    return ND.filter(open, function (t) { return S.isToday(t) || S.isOverdue(t); })[0] || open[0] || null;
  };

  /* ---------- Sync ---------- */

  function take(data) { S.data = data; }

  S.load = function (manual) {
    if (S.syncing) { return; }
    S.syncing = true;
    if (!S.data) {
      // Show the saved copy at once, then ask Notion for the latest.
      ND.api('tasks', { saved: 1 }, null, function (err, res) {
        if (err && (err.offline || /^(setup|sign)/.test(err.code))) { return done(err); }
        if (res && !S.data) { take(res.data); ND.redraw(); }
        if (res && ND.now() - res.data.synced < 3000) { return done(null, res); }
        ask();
      });
    } else {
      ask();
    }
    ND.redraw();

    function ask() { ND.api('tasks', {}, null, done); }

    function done(err, res) {
      S.syncing = false;
      lastSync = ND.now();
      if (res) { take(res.data); }
      S.problem = err || (res && res.problem) || null;
      ND.redraw();
      if (manual && !S.problem) { ND.toast('Tasks are up to date.'); }
    }
  };

  S.maybeLoad = function (age) {
    if (ND.ready && !S.syncing && ND.now() - lastSync > (age || 300000) && !document.hidden && !ND.dialogOpen()) { S.load(); }
  };

  S.syncText = function () {
    if (S.syncing) { return S.data ? 'Updating' : 'Syncing'; }
    if (S.problem) { return S.problem.offline ? 'Offline' : 'Sync failed'; }
    if (ND.demo) { return 'Sample tasks'; }
    return S.data ? 'Synced ' + ND.ago(S.data.synced) : 'Not synced yet';
  };

  /* ---------- Changes ---------- */

  function put(task) {
    var i, list = S.data.tasks;
    for (i = 0; i < list.length; i++) { if (list[i].id === task.id) { list[i] = task; return; } }
    list.unshift(task);
  }

  // change = only the fields the person changed
  S.save = function (id, change, done) {
    var body = { id: id || '' }, k;
    for (k in change) { if (change.hasOwnProperty(k)) { body[k] = change[k]; } }
    ND.api('task', {}, body, function (err, res) {
      if (!err) { put(res.task); }
      done(err, res && res.task);
    });
  };

  function failed(err) {
    var gone = err.code === 'err.gone' || err.code === 'err.rejected' || err.code === 'err.maybe';
    ND.toast(err.code === 'err.gone' ? err.message : 'Could not save the task. ' + err.message, {
      error: true, action: gone ? 'Refresh' : null, run: function () { S.load(true); }
    });
  }

  // Show the new status at once. If Notion says no, put the task back.
  S.move = function (id, status, message, undo) {
    var t = S.get(id), old, copy, k;
    if (!t || t.status === status || t.saving) { return; }
    old = t; copy = {};
    for (k in t) { if (t.hasOwnProperty(k)) { copy[k] = t[k]; } }
    copy.status = status; copy.saving = true;
    put(copy); ND.redraw();
    S.save(id, { status: status }, function (err) {
      if (err) { put(old); delete holding[id]; failed(err); } else {
        ND.toast(message || 'Moved to ' + S.option('status', status).name + '.', undo ? {
          action: 'Undo', run: function () { delete holding[id]; S.move(id, old.status, 'Task is open again.'); }
        } : null);
      }
      ND.redraw();
    });
  };

  // Same idea for the due date. The start date and the time of day stay as they are.
  function setDue(id, due, message, undo) {
    var t = S.get(id), old = t, copy = {}, k;
    if (!t || t.saving) { return; }
    for (k in t) { if (t.hasOwnProperty(k)) { copy[k] = t[k]; } }
    copy.due = due; copy.saving = true;
    put(copy); ND.redraw();
    S.save(id, { start: t.start || '', due: due }, function (err) {
      if (err) { put(old); failed(err); } else {
        ND.toast(message, undo ? { action: 'Undo', run: function () { setDue(id, old.due, 'Due date is back to ' + ND.dayName(old.due, true) + '.'); } } : null);
      }
      ND.redraw();
    });
  }

  S.toToday = function (id) { setDue(id, ND.today(), 'Moved to today.', true); };

  S.complete = function (id, plain) {
    var f = S.field('status'), t = S.get(id);
    if (!t || t.saving) { return; }
    if (S.isDone(t)) { return S.move(id, f.first, 'Task is open again.'); }
    // The row stays, crossed out, for as long as Undo is offered.
    if (!plain) {
      holding[id] = S.group(t);
      setTimeout(function () { if (holding[id]) { delete holding[id]; ND.redraw(); } }, 5500);
    }
    S.move(id, f.done, 'Task completed.', true);
  };

  S.held = function (t) { return holding[t.id] || ''; };

  /* ---------- Shared pieces of a task ---------- */

  S.name = function (t) { return t.title || 'Untitled task'; };

  S.projects = function (t) {
    var names = [];
    ND.each(t.projects, function (id) { var o = S.option('project', id); if (o) { names.push(o.name); } });
    return names.join(', ');
  };

  S.check = function (t) {
    var f = S.field('status'), done = S.isDone(t);
    if (!f || !f.done || (done && !f.first)) { return ND.h('span', { 'class': 'check-gap' }); }
    return ND.h('button', {
      type: 'button', 'class': 'check' + (done ? ' is-on' : ''), disabled: !!t.saving,
      'aria-label': (done ? 'Reopen ' : 'Complete ') + S.name(t),
      onclick: function () { S.complete(t.id); }
    }, ND.h('span', {}, done ? ND.icon('check', 16) : null));
  };

  S.nameButton = function (t) {
    return ND.h('button', { type: 'button', 'class': 'task-name', title: S.name(t), onclick: function () { S.edit(t); } },
      ND.h('span', { 'class': 'clamp' }, S.name(t)));
  };

  S.dueText = function (t, brief) {
    var s;
    if (!t.due) { return ''; }
    s = ND.dayName(t.due);
    if (brief) { return s.replace(/^\w{3}, /, ''); }
    if (t.time) { s += ', ' + ND.clock(t.time); }
    return s;
  };

  S.due = function (t, brief) {
    var late = S.isOverdue(t);
    if (!t.due) { return null; }
    return ND.h('span', { 'class': 'due' + (late ? ' late' : '') }, [late ? ND.icon('clock', 14) : null, late ? ND.h('span', { 'class': 'sr' }, 'Overdue, ') : null, S.dueText(t, brief)]);
  };

  function projectBox(t) {
    var p = S.projects(t);
    return p ? ND.h('span', { 'class': 'proj' }, p) : null;
  }

  /* ---------- Task form ---------- */

  S.edit = function (t) {
    var isNew = !t, f = S.data ? S.data.schema.fields : null, start = {}, now = {}, note, saveBtn, name, fields, more = [];
    if (!f) { return; }
    t = t || { title: '', status: f.status ? f.status.first : null, priority: null, projects: [], start: null, due: ND.route === 'dashboard' && ND.store.get('scope', 'today') !== 'all' ? ND.today() : null };
    start = { title: t.title, status: t.status || '', priority: t.priority || '', project: t.projects[0] || '', start: t.start || '', due: t.due || '' };
    ND.each(['title', 'status', 'priority', 'project', 'start', 'due'], function (k) { now[k] = start[k]; });

    function changed() {
      var out = {}, any = false;
      ND.each(['title', 'status', 'priority', 'project'], function (k) {
        if (now[k] !== start[k] || (isNew && now[k])) { out[k] = now[k]; any = true; }
      });
      if (now.start !== start.start || now.due !== start.due || (isNew && now.due)) { out.start = now.start; out.due = now.due; any = true; }
      return any ? out : null;
    }

    function edited() {
      return ND.filter(['title', 'status', 'priority', 'project', 'start', 'due'], function (k) { return now[k] !== start[k]; }).length > 0;
    }

    function leave() {
      if (saveBtn.disabled) { return; }
      if (!edited()) { return ND.closeDialog(); }
      ND.ask('Close without saving your changes?', 'Close', 'Keep editing', ND.closeDialog);
    }

    // The message sits right under the field it is about.
    function wrong(message, el) {
      var under = /date-row/.test(el.parentNode.className) ? el.parentNode : el;
      under.parentNode.insertBefore(ND.h('p', { 'class': 'field-error', role: 'alert' }, message), under.nextSibling);
      el.classList.add('wrong');
      el.focus();
    }

    function field(label, input, id, wide) {
      return ND.h('div', { 'class': 'field' + (wide ? ' wide' : '') }, [ND.h('label', { 'for': id, 'class': 'label' }, label), input]);
    }

    function choice(key, label, none) {
      var items = f[key].options.map(function (o) { return { id: o.id, name: o.name }; }), many = key === 'project' && t.projects.length > 1;
      if (many || f[key].blocked) {
        return field(label, ND.h('p', { 'class': 'readonly' }, [S.projects(t) || none, ND.h('br'), ND.h('small', {}, f[key].name + ' can only be changed in Notion.')]), 'f-' + key);
      }
      if (none && !(key === 'status' && t.status)) { items.unshift({ id: '', name: none }); }
      return field(label, ND.select(items, now[key], function (v) { now[key] = v; }, { id: 'f-' + key }), 'f-' + key);
    }

    function date(key, label) {
      var input = ND.h('input', { 'class': 'input', type: 'date', id: 'f-' + key, value: now[key], min: '2000-01-01', max: '2099-12-31' }),
        plain = input.type !== 'date',
        clear = ND.iconButton('close', 'Clear ' + label.toLowerCase(), function () { input.value = ''; read(); input.focus(); }),
        rowEl = ND.h('div', { 'class': 'date-row' + (now[key] ? '' : ' is-empty') }, [input, clear]);
      function read() { now[key] = input.value; input.classList.remove('wrong'); rowEl.className = 'date-row' + (input.value ? '' : ' is-empty'); }
      if (plain) { input.setAttribute('placeholder', 'YYYY-MM-DD'); }
      input.addEventListener('input', read, false);
      input.addEventListener('change', read, false);
      return field(label, rowEl, 'f-' + key);
    }

    function submit() {
      var change, busy = isNew ? 'Add task' : 'Save task';
      now.title = name.value.replace(/\s+/g, ' ').replace(/^ | $/g, '');
      ND.each(fields.querySelectorAll('.wrong'), function (el) { el.classList.remove('wrong'); });
      ND.each(fields.querySelectorAll('.field-error'), function (el) { el.parentNode.removeChild(el); });
      note.textContent = '';
      if (!now.title) { return wrong('Enter a task name.', name); }
      if (now.title !== start.title && now.title.length > 200) { return wrong('Keep the name under 200 characters.', name); }
      if (f.date) {
        var a = ND.id('f-start'), b = ND.id('f-due');
        if ((a.validity && a.validity.badInput) || (now.start && !ND.isDay(now.start))) { return wrong('Enter a valid date.', a); }
        if ((b.validity && b.validity.badInput) || (now.due && !ND.isDay(now.due))) { return wrong('Enter a valid date.', b); }
        if (now.start && !now.due) { return wrong('Add a due date too, or clear the start date.', b); }
        if (now.start && now.start > now.due) { return wrong('The start date must be on or before the due date.', a); }
      }
      change = changed();
      if (!change) { return ND.closeDialog(); }
      saveBtn.disabled = true; saveBtn.textContent = 'Saving';
      S.save(t.id, change, function (err, task) {
        saveBtn.disabled = false; saveBtn.textContent = busy;
        if (err) {
          note.textContent = 'Could not save the task. ' + err.message;
          return;
        }
        ND.closeDialog();
        ND.toast(ND.route === 'tasks' && !passes(task) ? 'Task saved. Your filters are hiding it.' : isNew ? 'Task added.' : 'Task saved.');
        ND.redraw();
      });
    }

    name = ND.h('textarea', { 'class': 'input', id: 'f-title', rows: 2, placeholder: isNew ? 'What needs to be done?' : null, value: t.title });
    name.addEventListener('input', function () { now.title = name.value; }, false);
    name.addEventListener('keydown', function (e) { if (e.keyCode === 13) { e.preventDefault(); submit(); } }, false);
    note = ND.h('p', { 'class': 'form-note', role: 'alert' });
    saveBtn = ND.button(isNew ? 'Add task' : 'Save task', 'primary', submit);
    if (!isNew && t.url && /^https:\/\//.test(t.url)) {
      more.push(ND.h('a', { 'class': 'link', href: t.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open in Notion'));
    }
    fields = ND.h('div', { 'class': 'form' }, [
      field('Task name', name, 'f-title', true),
      f.status ? choice('status', 'Status', f.status.type === 'checkbox' ? '' : 'No status') : null,
      f.priority ? choice('priority', 'Priority', 'No priority') : null,
      f.date ? date('start', 'Start date') : null,
      f.date ? date('due', 'Due date') : null,
      f.project ? choice('project', 'Project', 'No project') : null
    ]);
    ND.dialog(isNew ? 'New task' : 'Edit task', ND.h('div', {}, [fields, note,
      ND.h('div', { 'class': 'dialog-foot' }, [ND.h('div', { 'class': 'foot-side' }, more), ND.button('Cancel', 'quiet', leave), saveBtn])
    ]), { onclose: leave, focus: isNew ? name : null });
  };

  /* ---------- Filters ---------- */

  var F = { project: ANY, priority: ANY, status: ANY, date: ANY, from: '', to: '', q: '' },
    seen = { limit: 10, rows: 50 }, filtersOpen = false;

  S.setFilter = function (f) {
    F = { project: ANY, priority: ANY, status: f.status || ANY, date: f.date || ANY, from: '', to: '', q: '' };
    seen = { limit: 10, rows: 50 };
  };

  // Filters inside the panel that opens on a phone.
  function used() {
    return ND.filter(['project', 'priority', 'status'], function (k) { return F[k] !== ANY; }).length;
  }

  function filtered() { return used() > 0 || F.date !== ANY || F.q !== ''; }

  function passes(t) {
    var q = F.q.toLowerCase().replace(/\s+/g, ' ').replace(/^ | $/g, '');
    if (q && (S.name(t) + ' ' + S.projects(t)).toLowerCase().indexOf(q) < 0) { return false; }
    if (F.project !== ANY && S.field('project') && (F.project === NONE ? t.projects.length : t.projects.indexOf(F.project) < 0)) { return false; }
    if (F.priority !== ANY && S.field('priority') && (F.priority === NONE ? t.priority : t.priority !== F.priority)) { return false; }
    if (F.status !== ANY && S.field('status')) {
      if (F.status.slice(0, 1) === '@' ? S.group(t) !== F.status.slice(1) : t.status !== F.status) { return false; }
    }
    return onDate(t, F.date);
  }

  function onDate(t, d) {
    var today = ND.today(), mon, start = t.start || t.due;
    if (d === ANY || !S.field('date')) { return true; }
    if (d === 'today') { return S.isToday(t); }
    if (d === 'overdue') { return S.isOverdue(t); }
    if (d === 'none') { return !t.due; }
    if (!t.due) { return false; }
    if (d === 'week') { mon = ND.monday(today); return t.due >= mon && start <= ND.addDays(mon, 6); }
    return (!ND.isDay(F.from) || t.due >= F.from) && (!ND.isDay(F.to) || start <= F.to);
  }

  // One tap for the dates used most, each with its count.
  function dateChips() {
    if (!S.field('date')) { return null; }
    return ND.h('div', { 'class': 'chips', role: 'group', 'aria-label': 'Due date' }, [[ANY, 'All'], ['today', 'Today'], ['overdue', 'Overdue'], ['week', 'This week'], ['none', 'No date'], ['custom', 'Pick dates']].map(function (c) {
      var on = F.date === c[0], n = c[0] === 'custom' ? null : ND.filter(S.all(), function (t) { return onDate(t, c[0]); }).length;
      return ND.h('button', { type: 'button', id: 'chip-' + (c[0] || 'all'), 'class': 'chip' + (on ? ' is-on' : '') + (c[0] === 'overdue' && n ? ' is-late' : ''), 'aria-pressed': String(on), onclick: function () {
        F.date = c[0]; seen = { limit: 10, rows: 50 }; ND.redraw(true);
      } }, [c[1], n === null ? null : ND.h('span', { 'class': 'chip-n' }, n)]);
    }));
  }

  // Typing changes only the results, so the search box keeps its cursor.
  function searchBox() {
    var input = ND.h('input', { 'class': 'input', type: 'search', id: 'task-search', placeholder: 'Search tasks', 'aria-label': 'Search tasks', autocomplete: 'off', value: F.q });
    input.addEventListener('input', function () { F.q = input.value; seen = { limit: 10, rows: 50 }; results(); }, false);
    return ND.h('div', { 'class': 'search' }, [ND.icon('search', 18), input]);
  }

  function filterRow() {
    var row = ND.h('div', { 'class': 'filters' + (filtersOpen ? ' is-open' : '') });
    function add(key, any, items) {
      ND.add(row, ND.select([{ id: ANY, name: any }].concat(items), F[key], function (v) {
        F[key] = v; seen.limit = 10; seen.rows = 50; ND.redraw(true);
      }, { 'class': 'filter' + (F[key] !== ANY ? ' is-on' : ''), id: 'filter-' + key, 'aria-label': { project: 'Project', priority: 'Priority', status: 'Status' }[key] }));
    }
    function plain(key) { return S.field(key).options.map(function (o) { return { id: o.id, name: o.name }; }); }
    if (S.field('project') && !S.field('project').blocked) { add('project', 'Any project', plain('project').concat({ id: NONE, name: 'No project' })); }
    if (S.field('priority')) { add('priority', 'Any priority', plain('priority').concat({ id: NONE, name: 'No priority' })); }
    if (S.field('status')) {
      add('status', 'Any status', (F.status.slice(0, 1) === '@' ? [{ id: F.status, name: { '@todo': 'Pending', '@doing': 'In progress', '@done': 'Completed' }[F.status] + ' (all)' }] : []).concat(plain('status')));
    }
    return row;
  }

  // Two date fields side by side. obj gets .from and .to.
  ND.range = function (obj, changed, bad) {
    function one(key, label) {
      var id = 'range-' + key + '-' + ND.route,
        el = ND.h('input', { type: 'date', 'class': 'input' + (bad ? ' wrong' : ''), id: id, value: obj[key], placeholder: 'YYYY-MM-DD' });
      el.addEventListener('change', function () {
        if (el.value && !ND.isDay(el.value)) { return; }
        obj[key] = el.value; changed();
      }, false);
      return ND.h('div', { 'class': 'field' }, [ND.h('label', { 'class': 'label', 'for': id }, label), el]);
    }
    return ND.h('div', { 'class': 'range' }, [one('from', 'From'), one('to', 'To'),
      bad ? ND.h('p', { 'class': 'field-error', role: 'alert' }, 'The first date must be on or before the last date.') : null]);
  };

  /* ---------- Board ---------- */

  var dragging = null;

  function card(t) {
    var f = S.field('status'), o = S.option('status', t.status), done = S.isDone(t), mover, el, items;
    if (f) {
      items = f.options.map(function (x) { return { id: x.id, name: x.name }; });
      if (!o) { items.unshift({ id: '', name: 'No status' }); }
      mover = ND.h('span', { 'class': 'mover' }, [ND.icon('move'),
        ND.select(items, t.status, function (v) { if (v) { S.move(t.id, v); } }, { 'aria-label': 'Change status of ' + S.name(t), title: 'Change status', disabled: !!t.saving })]);
    }
    el = ND.h('li', { 'class': 'card' + (done ? ' is-done' : '') + (t.saving ? ' is-saving' : ''), 'data-id': t.id }, [
      projectBox(t),
      S.nameButton(t),
      ND.h('div', { 'class': 'card-foot' }, [
        ND.h('span', { 'class': 'card-meta' }, [ND.priority(S.option('priority', t.priority)), done ? null : S.due(t, true)]),
        S.check(t), mover
      ])
    ]);
    // Dragging is an extra for a real mouse. Touch uses the move button.
    el.addEventListener('mousedown', function (e) {
      el.draggable = document.documentElement.classList.contains('has-mouse') && e.target.tagName !== 'SELECT' && !t.saving;
    }, false);
    el.addEventListener('dragstart', function (e) {
      dragging = t.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', S.name(t));
      el.classList.add('is-lifted');
    }, false);
    el.addEventListener('dragend', function () { dragging = null; el.classList.remove('is-lifted'); ND.redraw(); }, false);
    return el;
  }

  function board(list) {
    var f = S.field('status'), cols = f.options.slice(), wrap, lost = ND.filter(list, function (t) { return !S.option('status', t.status); });
    if (lost.length) { cols.unshift({ id: '', name: 'No status', color: 'default', group: 'todo' }); }
    if (F.status !== ANY) {
      cols = ND.filter(cols, function (o) { return F.status.slice(0, 1) === '@' ? o.group === F.status.slice(1) : o.id === F.status; });
    }
    wrap = ND.h('div', { 'class': 'board cols-' + Math.min(cols.length, 5) });
    ND.each(cols, function (o) {
      var mine = ND.filter(list, function (t) { return o.id ? t.status === o.id : !S.option('status', t.status); }), done = o.group === 'done', extra, col;
      mine = done ? byDate(mine).reverse() : byDate(mine);
      extra = mine.length - (done ? seen.limit : seen.rows);
      col = ND.h('section', { 'class': 'col g-' + o.group, 'aria-label': o.name }, [
        ND.h('h2', { 'class': 'col-head' }, [
          o.group === 'done' ? ND.h('span', { 'class': 'mint' }, ND.icon('check', 14)) : ND.h('i', { 'class': 'dot n-' + o.color, 'aria-hidden': 'true' }),
          ND.h('span', { 'class': 'col-name' }, o.name), ND.h('span', { 'class': 'num' }, mine.length)
        ]),
        mine.length ? ND.h('ul', { 'class': 'cards' }, mine.slice(0, done ? seen.limit : seen.rows).map(card)) : ND.h('p', { 'class': 'col-empty' }, 'No tasks'),
        extra > 0 ? ND.button(done ? 'Show more completed' : 'Show more', 'plain', function () { if (done) { seen.limit += 20; } else { seen.rows += 50; } ND.redraw(true); }) : null
      ]);
      if (o.id) {
        col.addEventListener('dragover', function (e) { if (dragging) { e.preventDefault(); col.classList.add('is-over'); } }, false);
        col.addEventListener('dragleave', function (e) { if (!col.contains(e.relatedTarget)) { col.classList.remove('is-over'); } }, false);
        col.addEventListener('drop', function (e) {
          var id = dragging;
          e.preventDefault(); col.classList.remove('is-over'); dragging = null;
          if (id) { S.move(id, o.id); }
        }, false);
      }
      wrap.appendChild(col);
    });
    return ND.h('div', { 'class': 'board-wrap', tabindex: cols.length > 4 ? 0 : null }, wrap);
  }

  /* ---------- List ---------- */

  // The order a day is worked in: what is late, what is due, what comes later.
  function when(t) {
    if (S.isDone(t)) { return 'Completed'; }
    if (S.isOverdue(t)) { return 'Overdue'; }
    if (S.isToday(t)) { return 'Today'; }
    return t.due ? 'Later' : 'No date';
  }

  function listView(list) {
    var pj = S.field('project'), pr = S.field('priority'), st = S.field('status'), dt = S.field('date'), rows = [], many = {}, last = '', order = [];
    list = S.sort(list);
    ND.each(list, function (t) { var w = dt ? when(t) : S.isDone(t) ? 'Completed' : 'To do'; (many[w] = many[w] || []).push(t); });
    ND.each(['Overdue', 'Today', 'Later', 'No date', 'To do', 'Completed'], function (w) {
      if (many[w]) { order = order.concat(w === 'Completed' ? byDate(many[w]).reverse() : w === 'Later' ? byDate(many[w]) : many[w]); }
    });
    ND.each(order.slice(0, seen.rows), function (t) {
      var w = dt ? when(t) : S.isDone(t) ? 'Completed' : 'To do';
      if (w !== last) {
        last = w;
        rows.push(ND.h('li', { 'class': 'group-row' + (w === 'Overdue' ? ' late' : '') }, [ND.h('h2', {}, w), ND.h('span', { 'class': 'num' }, many[w].length)]));
      }
      rows.push(taskRow(t));
    });
    function taskRow(t) {
      var done = S.isDone(t), o = S.option('status', t.status), items = st ? st.options.map(function (x) { return { id: x.id, name: x.name }; }) : [];
      if (st && !o) { items.unshift({ id: '', name: 'No status' }); }
      return ND.h('li', { 'class': 'row' + (done ? ' is-done' : '') + (t.saving ? ' is-saving' : '') }, [
        S.check(t),
        ND.h('div', { 'class': 'row-main' }, [S.nameButton(t), pj ? ND.h('div', { 'class': 'under-proj' }, projectBox(t)) : null]),
        pj ? ND.h('div', { 'class': 'c-proj' }, projectBox(t)) : null,
        pr ? ND.h('div', { 'class': 'c-prio' }, ND.priority(S.option('priority', t.priority))) : null,
        st ? ND.h('div', { 'class': 'c-stat' }, [
          ND.h('i', { 'class': 'dot n-' + (o ? o.color : 'default'), 'aria-hidden': 'true' }),
          ND.select(items, t.status, function (v) { if (v) { S.move(t.id, v); } }, { 'class': 'slim', disabled: !!t.saving, 'aria-label': 'Change status of ' + S.name(t) })
        ]) : null,
        dt ? ND.h('div', { 'class': 'c-due' }, S.due(t)) : null
      ]);
    }
    return ND.h('div', { 'class': 'panel table' }, [
      ND.h('div', { 'class': 'table-head', 'aria-hidden': 'true' }, [
        ND.h('span', { 'class': 'check-gap' }), ND.h('span', { 'class': 'row-main' }, 'Task'),
        pj ? ND.h('span', { 'class': 'c-proj' }, 'Project') : null, pr ? ND.h('span', { 'class': 'c-prio' }, 'Priority') : null,
        st ? ND.h('span', { 'class': 'c-stat' }, 'Status') : null, dt ? ND.h('span', { 'class': 'c-due' }, 'Due date') : null
      ]),
      ND.h('ul', {}, rows),
      list.length > seen.rows ? ND.button('Show more', 'plain', function () { seen.rows += 50; ND.redraw(true); }) : null
    ]);
  }

  /* ---------- Screen ---------- */

  function view() {
    return S.data && !S.field('status') ? 'list' : ND.store.get('view', window.innerWidth < 700 ? 'list' : 'board');
  }

  function results() {
    var box = ND.id('results'), list = ND.filter(S.all(), passes), body;
    if (!box) { return; }
    if (!S.data) {
      body = S.problem ? ND.h('div', { 'class': 'panel pad' }, ND.problem(S.problem.message, function () { S.load(); })) : ND.h('div', { 'class': 'panel' }, ND.loadingRows());
    } else if (!S.all().length) {
      body = ND.h('div', { 'class': 'empty' }, [ND.h('p', {}, ND.demo ? 'No tasks yet.' : 'No tasks yet. New tasks will show here and in Notion.'), ND.button('New task', 'quiet', function () { S.edit(); })]);
    } else if (!list.length) {
      body = ND.h('div', { 'class': 'empty' }, ND.h('p', {}, 'No tasks match these filters.'));
    } else {
      body = view() === 'board' ? board(list) : listView(list);
    }
    ND.add(ND.clear(box), [
      filtered() ? ND.h('div', { 'class': 'found-line' }, [ND.h('p', { role: 'status' }, ND.count(list.length, 'task')),
        ND.button('Clear filters', 'plain', function () { S.setFilter({}); ND.redraw(true); })]) : null,
      S.data && S.data.partial ? ND.h('p', { 'class': 'found' }, 'Showing the ' + S.all().length + ' tasks changed most recently.') : null,
      body
    ]);
  }

  ND.screens.tasks = {
    title: 'Tasks',
    draw: function (el) {
      var hasBoard = !S.data || !!S.field('status'), n = used(), bad = F.from && F.to && F.from > F.to;
      ND.add(el, [
        ND.h('div', { 'class': 'title-line tasks-head' }, [
          ND.h('h1', {}, 'Tasks'),
          ND.h('div', { 'class': 'sync' }, [
            ND.h('span', { id: 'sync-text', 'class': S.problem ? 'bad' : '' }, S.syncText()),
            ND.iconButton('refresh', 'Refresh', function () { S.load(true); }, { disabled: S.syncing, id: 'refresh' })
          ]),
          ND.button([ND.icon('plus'), ND.h('span', { 'class': 'btn-text' }, 'New task')], 'primary', function () { S.edit(); }, { 'class': 'new-task', 'aria-label': 'New task', disabled: !S.data }),
          ND.h('div', { 'class': 'views' }, [
            hasBoard ? ND.segments([{ id: 'board', name: 'Board' }, { id: 'list', name: 'List' }], view(), function (v) { ND.store.set('view', v); ND.redraw(true); }, 'View') : null,
            S.data ? ND.button(n ? 'Filters (' + n + ')' : 'Filters', 'quiet', function () { filtersOpen = !filtersOpen; ND.redraw(true); }, { 'class': 'filter-btn' + (n ? ' is-on' : ''), 'aria-expanded': String(filtersOpen) }) : null
          ])
        ]),
        S.data && S.all().length ? [
          dateChips(),
          F.date === 'custom' ? ND.range(F, function () { ND.redraw(true); }, bad) : null,
          ND.h('div', { 'class': 'tools' }, [searchBox(), filterRow()])
        ] : null,
        ND.h('div', { id: 'results' })
      ]);
      results();
    },
    minute: function () { ND.text(ND.id('sync-text'), S.syncText()); }
  };
}());
