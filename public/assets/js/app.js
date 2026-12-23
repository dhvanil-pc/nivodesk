/* Starts the app: navigation, banners, redraws and background refresh. */
(function () {
  'use strict';

  var NAV = [['dashboard', 'Dashboard'], ['tasks', 'Tasks'], ['focus', 'Focus'], ['settings', 'Settings']],
    leaving = false, offline = false, pending = false, drawnDay = '';

  ND.ready = false;
  ND.route = '';
  ND.boot = {};

  /* ---------- Moving between screens ---------- */

  function wanted() {
    var r = window.location.hash.replace(/^#\/?/, '');
    if (ND.boot.problem && !ND.demo) { return 'setup'; }
    if (r === 'setup') { return 'setup'; }
    return /^(dashboard|tasks|focus|settings)$/.test(r) ? r : 'dashboard';
  }

  ND.go = function (route) {
    if (window.location.hash === '#/' + route) { show(); } else { window.location.hash = '#/' + route; }
  };

  function show() {
    var next = wanted(), changed = next !== ND.route, moved = changed && ND.route, screen;
    ND.route = next;
    screen = ND.screens[next];
    if (changed) { while (ND.dialogOpen()) { ND.closeDialog(); } }
    document.body.className = document.body.className.replace(/\bbare\b/g, '') + (screen.bare ? ' bare' : '');
    nav(!screen.bare);
    if (changed && screen.enter) { screen.enter(); }
    draw();
    if (changed) {
      if (moved) { ND.id('view').focus(); }
      window.scrollTo(0, 0);
    }
    title();
  }

  function title() {
    var t = ND.timer.active() ? ND.timer.text() : ND.screens[ND.route || 'dashboard'].title;
    t += ' | nivodesk';
    if (document.title !== t) { document.title = t; }
  }

  function nav(on) {
    var el = ND.id('nav');
    el.hidden = !on;
    ND.clear(el);
    if (!on) { return; }
    ND.add(el, [
      ND.h('div', { 'class': 'brand' }, [ND.h('img', { src: 'assets/img/mark.svg', alt: 'nivodesk' }), ND.h('span', { 'class': 'brand-name' }, 'nivodesk'), ND.demo ? ND.h('span', { 'class': 'brand-demo' }, 'Demo') : null]),
      ND.h('ul', {}, NAV.map(function (n) {
        return ND.h('li', {}, ND.h('a', { href: '#/' + n[0], 'aria-current': n[0] === ND.route ? 'page' : null, id: 'nav-' + n[0] }, [
          ND.icon(n[0], 22), ND.h('span', { 'class': 'nav-label' }, n[1])
        ]));
      }))
    ]);
    ND.drawNavTimer();
  }

  // A running timer stays in view on every screen.
  ND.drawNavTimer = function () {
    var a = ND.id('nav-focus'), label;
    if (ND.route) { title(); }
    if (!a) { return; }
    label = a.lastChild;
    ND.text(label, ND.timer.active() ? ND.timer.text() : 'Focus');
    a.className = ND.timer.active() ? 'is-timing' : '';
    if (ND.timer.active()) { a.setAttribute('aria-label', 'Focus, timer on'); } else { a.removeAttribute('aria-label'); }
  };

  /* ---------- Banner: one at a time, the most urgent first ---------- */

  function banner() {
    var el = ND.clear(ND.id('banner')), T = ND.tasks, p = T.problem, text, link, run, kind = 'bad';
    if (ND.screens[ND.route].bare) { return; }
    if (offline) {
      text = 'You are offline. The timer still works, and focus sessions save when you are back online.';
    } else if (ND.boot.storage === false) {
      text = 'nivodesk cannot save to the data folder. Make the folder writable on your server.';
    } else if (p && T.data) {
      text = p.message + ' Showing tasks saved ' + ND.ago(T.data.synced) + '.'; link = 'Try again'; run = function () { T.load(true); };
    } else if (ND.demo) {
      kind = 'demo'; text = 'Demo mode. These are sample tasks. Nothing is sent to Notion.';
      link = ND.boot.problem ? 'Connect Notion' : 'Turn off demo mode';
      run = function () { if (ND.boot.problem) { ND.go('setup'); } else { ND.setDemo(false); } };
    }
    if (!text) { return; }
    ND.add(el, ND.h('div', { 'class': 'banner ' + kind }, [
      ND.icon(kind === 'demo' ? 'flask' : 'warn', 18), ND.h('span', {}, text),
      link ? ND.h('button', { type: 'button', onclick: run }, link) : null
    ]));
  }

  /* ---------- Drawing ---------- */

  function draw() {
    var view = ND.id('view'), screen = ND.screens[ND.route], active = document.activeElement, keep = null, id, cls, label, y, scroller = view.querySelector('.board-wrap'), x = scroller ? scroller.scrollLeft : 0, same;
    pending = false;
    drawnDay = ND.today();
    id = active && view.contains(active) ? active.id : '';
    label = active && view.contains(active) ? active.getAttribute('aria-label') || (active.className === 'task-name' ? active.title : '') : '';
    cls = label ? active.tagName : '';
    y = window.pageYOffset;
    if (view.getAttribute('data-route') === ND.route) { keep = view.querySelector('.timer'); }
    // Hold the page height so the scroll position survives the redraw.
    view.style.minHeight = view.offsetHeight + 'px';
    if (keep) { keep.parentNode.removeChild(keep); }
    ND.clear(view);
    view.setAttribute('data-route', ND.route);
    view.className = 'view-' + ND.route;
    screen.draw(view, keep);
    view.style.minHeight = '';
    window.scrollTo(0, y);
    scroller = view.querySelector('.board-wrap');
    if (scroller) { scroller.scrollLeft = x; }
    if (id && ND.id(id)) { ND.id(id).focus(); } else if (label) {
      same = view.getElementsByTagName(cls);
      ND.each(same, function (el) { if (el.getAttribute('aria-label') === label || (el.className === 'task-name' && el.title === label)) { el.focus(); } });
    }
    if (keep) { ND.timer.draw(true); }
    banner();
  }

  // Never redraw under an open picker or a half-typed field: wait until the person is done.
  function busy() {
    var a = document.activeElement;
    return !!a && ND.id('view').contains(a) && (a.tagName === 'SELECT' || (a.tagName === 'INPUT' && a.type !== 'radio')) && !a.disabled && picking;
  }

  var picking = false;
  document.addEventListener('focus', function (e) { if (/^(SELECT|INPUT)$/.test(e.target.tagName)) { picking = true; } }, true);
  document.addEventListener('change', function () { picking = false; }, true);
  document.addEventListener('blur', function () {
    picking = false;
    setTimeout(function () { if (pending && !busy()) { draw(); } }, 50);
  }, true);

  ND.redraw = function (now) {
    if (!ND.route) { return; }
    if (now) { picking = false; }
    if (busy()) { pending = true; banner(); return; }
    draw();
  };

  /* ---------- Modes and sign-in ---------- */

  ND.setDemo = function (on) {
    if (ND.timer.active() && on !== ND.demo) {
      return ND.toast('Finish or reset the timer first.', { error: true });
    }
    ND.store.set('demo', on);
    ND.toast(on ? 'Demo mode is on.' : 'Demo mode is off.');
    if (window.location.hash === '#/setup') { window.location.hash = '#/dashboard'; }
    ND.start();
  };

  ND.signedOut = function (message) {
    if (leaving) { return; }
    leaving = true;
    ND.ready = false;
    ND.route = '';
    ND.boot = {};
    ND.tasks.data = null; ND.tasks.problem = null;
    ND.forgetStats(); ND.forgetHistory();
    while (ND.dialogOpen()) { ND.closeDialog(); }
    ND.clear(ND.id('view')); ND.clear(ND.id('nav')); ND.clear(ND.id('banner'));
    // Do not leave a task name behind on this device, unless its timer is still going.
    if (!ND.timer.active()) { ND.store.set('timer', null); }
    try { window.sessionStorage.setItem('nivodesk.say', message || ''); } catch (e) { /* private mode */ }
    // The server now answers with the sign-in page.
    window.location.reload();
  };

  // Ask the server what is set up, then load. Also used by "Check again".
  ND.start = function (done, stay) {
    ND.api('boot', {}, null, function (err, b) {
      var demo;
      if (leaving) { return; }
      if (err) {
        if (!ND.route) { return cold(err); }
        ND.toast(err.message, { error: true });
        if (done) { done(''); }
        return;
      }
      if (!b.signedIn) { return ND.signedOut('You have been signed out. Sign in again to continue.'); }
      ND.setTime(b.time);
      ND.boot = b;
      demo = ND.store.get('demo', null);
      // With no Notion details at all, open the sample tasks. Never hide a half-finished setup.
      ND.demo = demo === true || (demo === null && b.problem === 'setup.noboth');
      if (b.problem && stay) {
        show();
        if (done) { done(b.problem); }
        return;
      }
      if (stay) { ND.demo = false; ND.store.set('demo', false); window.location.hash = '#/dashboard'; }
      ND.epoch++;
      ND.ready = ND.demo || !b.problem;
      ND.tasks.data = null; ND.tasks.problem = null; ND.tasks.syncing = false;
      ND.tasks.setFilter({});
      ND.forgetStats(); ND.forgetHistory();
      ND.route = '';
      show();
      if (ND.ready) { ND.tasks.load(); ND.loadStats(); ND.timer.send(); }
      if (done) { done(''); }
    });
  };

  function cold(err) {
    var view = ND.clear(ND.id('view'));
    ND.add(view, ND.h('div', { 'class': 'setup' }, ND.problem(err.offline ? 'You are offline. Your tasks will load when you are back online.' : err.message, function () { ND.start(); })));
  }

  /* ---------- The clock and quiet background work ---------- */

  setInterval(function () {
    var s = ND.route && ND.screens[ND.route];
    if (s && s.second && !document.hidden) { s.second(); }
  }, 1000);

  setInterval(function () {
    var s = ND.route && ND.screens[ND.route];
    if (!ND.ready || document.hidden) { return; }
    if (drawnDay !== ND.today()) { ND.loadStats(); ND.redraw(); if (ND.route === 'focus') { ND.loadHistory(); } }
    if (s && s.minute) { s.minute(); }
    ND.tasks.maybeLoad();
    ND.timer.send();
  }, 30000);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && ND.ready) { ND.tasks.maybeLoad(60000); if (drawnDay !== ND.today()) { ND.loadStats(); ND.redraw(); } }
  }, false);

  function line(off) {
    return function () {
      offline = off;
      if (!ND.route) { return; }
      banner();
      if (!off && ND.ready) { ND.toast('You are back online.'); ND.tasks.load(); ND.loadStats(); ND.timer.send(); }
    };
  }
  window.addEventListener('offline', line(true), false);
  window.addEventListener('online', line(false), false);
  window.addEventListener('hashchange', function () { if (ND.route) { show(); } }, false);
  // The Back button can bring back an old copy of the page. Ask the server again.
  window.addEventListener('pageshow', function (e) { if (e.persisted) { window.location.reload(); } }, false);

  ND.start();
}());
