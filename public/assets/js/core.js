/* nivodesk core: small helpers shared by every screen.
   Written in ES5 so older Android browsers can run it without a build step. */
var ND = window.ND = {};

(function () {
  'use strict';

  /* ---------- Page elements ---------- */

  // h('div', {class: 'x', onclick: fn}, [children]). Text is always added as text, never as HTML.
  ND.h = function (tag, attrs, kids) {
    var el = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (!attrs.hasOwnProperty(k) || attrs[k] === null || attrs[k] === undefined || attrs[k] === false) { continue; }
      if (k.slice(0, 2) === 'on') {
        el.addEventListener(k.slice(2), attrs[k], false);
      } else if (k === 'value') {
        el.value = attrs[k];
      } else if (attrs[k] === true) {
        el.setAttribute(k, '');
        if (k in el) { el[k] = true; }
      } else {
        el.setAttribute(k, attrs[k]);
      }
    }
    ND.add(el, kids);
    if (attrs && attrs.value !== undefined && tag === 'select') { el.value = attrs.value; }
    return el;
  };

  ND.add = function (el, kids) {
    if (kids === null || kids === undefined || kids === false) { return el; }
    if (Object.prototype.toString.call(kids) === '[object Array]') {
      for (var i = 0; i < kids.length; i++) { ND.add(el, kids[i]); }
    } else {
      el.appendChild(kids.nodeType ? kids : document.createTextNode(String(kids)));
    }
    return el;
  };

  ND.clear = function (el) {
    while (el.firstChild) { el.removeChild(el.firstChild); }
    return el;
  };

  ND.text = function (el, s) {
    if (el && el.textContent !== s) { el.textContent = s; }
  };

  ND.id = function (id) { return document.getElementById(id); };

  ND.each = function (list, fn) {
    for (var i = 0; i < list.length; i++) { fn(list[i], i); }
  };

  ND.filter = function (list, fn) {
    var out = [];
    ND.each(list, function (x) { if (fn(x)) { out.push(x); } });
    return out;
  };

  ND.find = function (list, id) {
    for (var i = 0; i < (list || []).length; i++) { if (list[i].id === id) { return list[i]; } }
    return null;
  };

  /* ---------- Icons: one stroke style, 24 x 24 ---------- */

  var ICONS = {
    dashboard: 'M4 5h7v8H4zM15 5h5v4h-5zM15 13h5v6h-5zM4 17h7v2H4z',
    tasks: 'M4 6.5l1.5 1.5L8 5M4 12.5l1.5 1.5L8 11M4 18.5l1.5 1.5L8 17M12 7h8M12 13h8M12 19h8',
    focus: 'M12 7.5V13l3.5 2M9.5 2.5h5M12 21a8 8 0 100-16 8 8 0 000 16z',
    settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM9 19.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    plus: 'M12 5v14M5 12h14',
    refresh: 'M20 11a8 8 0 00-14.5-3.5L4 9M4 4v5h5M4 13a8 8 0 0014.5 3.5L20 15M20 20v-5h-5',
    close: 'M6 6l12 12M18 6L6 18',
    warn: 'M12 9v4.5M12 17v.01M10.4 4.5L2.9 17.5A1.8 1.8 0 004.5 20h15a1.8 1.8 0 001.6-2.5L13.6 4.5a1.8 1.8 0 00-3.2 0z',
    down: 'M6 9.5l6 6 6-6',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
    clock: 'M12 7.5V12l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
    move: 'M8 4v16M8 4L4.5 7.5M8 4l3.5 3.5M16 20V4M16 20l-3.5-3.5M16 20l3.5-3.5',
    flask: 'M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3M7.5 15h9'
  };

  ND.icon = function (name, size) {
    var ns = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(ns, 'svg'),
      path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size || 20);
    svg.setAttribute('height', size || 20);
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    path.setAttribute('d', ICONS[name]);
    svg.appendChild(path);
    return svg;
  };

  /* ---------- Saved on this device ---------- */

  var memory = {};
  ND.store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem('nivodesk.' + key);
        return raw === null ? (key in memory ? memory[key] : fallback) : JSON.parse(raw);
      } catch (e) {
        return key in memory ? memory[key] : fallback;
      }
    },
    set: function (key, value) {
      memory[key] = value;
      try { window.localStorage.setItem('nivodesk.' + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    }
  };

  /* ---------- Time ---------- */

  var offset = 330, skew = 0;

  ND.setTime = function (t) {
    offset = t.offset;
    skew = t.now - new Date().getTime();
    if (Math.abs(skew) < 2000) { skew = 0; }
  };

  // The right time even when the tablet's own clock is wrong.
  ND.now = function () { return new Date().getTime() + skew; };

  // A date whose getUTC* methods read as the app's time zone.
  ND.local = function (ms) { return new Date((ms === undefined ? ND.now() : ms) + offset * 60000); };

  ND.pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function dayText(d) { return d.getUTCFullYear() + '-' + ND.pad(d.getUTCMonth() + 1) + '-' + ND.pad(d.getUTCDate()); }
  function dayDate(s) { return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))); }

  ND.today = function () { return dayText(ND.local()); };
  ND.addDays = function (day, n) { return dayText(new Date(dayDate(day).getTime() + n * 86400000)); };
  ND.daysBetween = function (a, b) { return Math.round((dayDate(b) - dayDate(a)) / 86400000); };
  ND.weekday = function (day) { return DAYS[dayDate(day).getUTCDay()]; };
  ND.monday = function (day) { return ND.addDays(day, -((dayDate(day).getUTCDay() + 6) % 7)); };

  ND.isDay = function (s) {
    return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(dayDate(s).getTime()) && dayText(dayDate(s)) === s;
  };

  ND.longDate = function (short) {
    var d = ND.local();
    return (short ? DAYS[d.getUTCDay()].slice(0, 3) : DAYS[d.getUTCDay()]) + ', ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  };

  // Today, Tomorrow, Yesterday, or "Wed, 23 Dec". The year shows only when it differs.
  ND.dayName = function (day, plain) {
    var today = ND.today(), gap = ND.daysBetween(today, day), d = dayDate(day);
    if (!plain && gap === 0) { return 'Today'; }
    if (!plain && gap === 1) { return 'Tomorrow'; }
    if (!plain && gap === -1) { return 'Yesterday'; }
    return DAYS[d.getUTCDay()].slice(0, 3) + ', ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) +
      (day.slice(0, 4) === today.slice(0, 4) ? '' : ' ' + day.slice(0, 4));
  };

  // '14:05' to '2:05 PM'
  ND.clock = function (hm) {
    var h = +hm.slice(0, 2);
    return ((h + 11) % 12 + 1) + ':' + hm.slice(3, 5) + (h < 12 ? ' AM' : ' PM');
  };

  ND.clockAt = function (ms) {
    var d = ND.local(ms);
    return ND.clock(ND.pad(d.getUTCHours()) + ':' + ND.pad(d.getUTCMinutes()));
  };

  ND.duration = function (seconds) {
    var m = Math.round(seconds / 60), h = Math.floor(m / 60);
    if (!h) { return m + ' min'; }
    return h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  };

  ND.ago = function (ms) {
    var min = Math.floor((ND.now() - ms) / 60000);
    if (min < 1) { return 'just now'; }
    if (min < 60) { return min + ' min ago'; }
    if (min < 1440) { return Math.floor(min / 60) + ' h ago'; }
    return 'on ' + ND.dayName(dayText(ND.local(ms)), true);
  };

  ND.count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };

  /* ---------- Requests ---------- */

  ND.demo = false;
  ND.epoch = 0;
  ND.screens = {};

  // done(error, data). error is {code, message, offline}.
  ND.api = function (action, params, body, done) {
    var x = new XMLHttpRequest(), url = 'api?do=' + action, k, over = false, epoch = ND.epoch;
    if (ND.demo) { url += '&mode=demo'; }
    for (k in params || {}) {
      if (params.hasOwnProperty(k)) { url += '&' + k + '=' + encodeURIComponent(params[k]); }
    }
    function finish(err, data) {
      if (over) { return; }
      over = true;
      // An answer meant for demo mode must not land in live mode, or the other way round.
      if (!body && action !== 'boot' && epoch !== ND.epoch) { return; }
      if (err && err.code === 'sign.expired') { ND.signedOut(err.message); }
      done(err, data);
    }
    x.open(body ? 'POST' : 'GET', url, true);
    x.setRequestHeader('X-nivodesk', '1');
    if (body) { x.setRequestHeader('Content-Type', 'application/json'); }
    x.onreadystatechange = function () {
      var data = null;
      if (x.readyState !== 4 || !x.status) { return; }
      try { data = JSON.parse(x.responseText); } catch (e) { data = null; }
      if (data && data.ok) { return finish(null, data); }
      finish(data && data.error ? data.error : { code: 'err.unexpected', message: 'Something went wrong. Try again, or reload the page.' });
    };
    x.onerror = function () {
      finish({ code: 'err.offline', offline: true, message: 'You are offline, or the server is not answering.' });
    };
    x.ontimeout = function () {
      finish({ code: 'err.slow', offline: true, message: 'The server is taking too long to answer. Try again in a moment.' });
    };
    x.timeout = 120000;
    x.send(body ? JSON.stringify(body) : null);
  };

  /* ---------- Shared pieces ---------- */

  ND.button = function (label, kind, onclick, attrs) {
    var a = attrs || {};
    a['class'] = 'btn ' + kind + (a['class'] ? ' ' + a['class'] : '');
    a.type = 'button';
    a.onclick = onclick;
    return ND.h('button', a, label);
  };

  ND.iconButton = function (icon, label, onclick, attrs) {
    var a = attrs || {};
    a['class'] = 'btn-icon' + (a['class'] ? ' ' + a['class'] : '');
    a.type = 'button';
    a.title = label;
    a['aria-label'] = label;
    a.onclick = onclick;
    return ND.h('button', a, ND.icon(icon));
  };

  // items: [{id, name}]
  ND.select = function (items, value, onchange, attrs) {
    var a = attrs || {};
    a['class'] = 'select' + (a['class'] ? ' ' + a['class'] : '');
    a.onchange = function () { onchange(this.value); };
    a.value = value || '';
    return ND.h('select', a, items.map(function (o) { return ND.h('option', { value: o.id }, o.name); }));
  };

  var serial = 0;
  ND.segments = function (items, value, onchange, label, disabled) {
    var name = 'seg' + (++serial);
    return ND.h('div', { 'class': 'seg', role: 'radiogroup', 'aria-label': label }, items.map(function (o) {
      var id = name + '-' + o.id;
      return ND.h('span', { 'class': 'seg-item' }, [
        ND.h('input', { type: 'radio', name: name, id: id, checked: o.id === value, disabled: disabled, onchange: function () { onchange(o.id); } }),
        ND.h('label', { 'for': id }, o.name)
      ]);
    }));
  };

  // A row of three bars, so priority never depends on colour alone.
  ND.priority = function (option) {
    if (!option) { return null; }
    var r = option.rank, level = r <= 1 ? 3 : r === 2 ? 2 : r === 3 || r === 4 ? 1 : 0,
      tone = level === 3 ? 'p-high' : level === 2 ? 'p-medium' : level === 1 ? 'p-low' : 'n-' + option.color;
    return ND.h('span', { 'class': 'prio' }, [
      ND.h('span', { 'class': 'bars ' + tone + ' lv' + (level || 2), 'aria-hidden': 'true' }, [ND.h('i'), ND.h('i'), ND.h('i')]),
      option.name
    ]);
  };

  ND.status = function (option) {
    if (!option) { return null; }
    return ND.h('span', { 'class': 'status' }, [
      option.group === 'done' ? ND.icon('check', 14) : ND.h('i', { 'class': 'dot n-' + option.color, 'aria-hidden': 'true' }),
      option.name
    ]);
  };

  // Digits sit in fixed boxes, so the time never shifts sideways.
  ND.digits = function (el, text) {
    var i, c, kids = el.childNodes;
    if (el.getAttribute('data-t') === text) { return; }
    if (kids.length !== text.length) {
      ND.clear(el);
      for (i = 0; i < text.length; i++) { el.appendChild(document.createElement('span')); }
    }
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      ND.text(kids[i], c);
      kids[i].className = c === ':' ? 'colon' : 'digit';
    }
    el.setAttribute('data-t', text);
  };

  ND.loadingRows = function () {
    return ND.h('div', { 'class': 'loading', 'aria-label': 'Loading' }, [ND.h('i', { 'class': 'w70' }), ND.h('i', { 'class': 'w55' }), ND.h('i', { 'class': 'w62' })]);
  };

  ND.problem = function (message, retry) {
    return ND.h('div', { 'class': 'problem' }, [ND.icon('warn'), ND.h('p', {}, message), retry ? ND.button('Try again', 'quiet', retry) : null]);
  };

  /* ---------- Short messages ---------- */

  var toastTimer = 0;
  ND.toast = function (message, opt) {
    var o = opt || {}, box = ND.clear(ND.id('toast'));
    clearTimeout(toastTimer);
    function hide() { clearTimeout(toastTimer); ND.clear(box); }
    ND.add(box, ND.h('div', { 'class': 'toast' + (o.error ? ' bad' : '') }, [
      o.error ? ND.icon('warn') : null,
      ND.h('span', { 'class': 'toast-text' }, message),
      o.action ? ND.h('button', { type: 'button', 'class': 'toast-btn', onclick: function () { hide(); o.run(); } }, o.action) : null,
      o.error ? ND.iconButton('close', 'Dismiss', hide) : null
    ]));
    if (!o.error) { toastTimer = setTimeout(hide, 5000); }
  };

  /* ---------- Dialogs ---------- */

  var open = null;

  ND.closeDialog = function () {
    if (!open) { return; }
    var back = open.back;
    ND.clear(ND.id('layer'));
    document.body.classList.remove('has-dialog');
    ND.id('page').removeAttribute('aria-hidden');
    open = open.under;
    if (open) { ND.id('layer').appendChild(open.el); document.body.classList.add('has-dialog'); }
    if (back && back.focus && document.body.contains(back)) { back.focus(); }
  };

  ND.dialog = function (title, content, opt) {
    var o = opt || {}, close = o.onclose || ND.closeDialog,
      box = ND.h('div', { 'class': 'dialog' + (o.small ? ' small' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-title', tabindex: '-1' }, [
        ND.h('div', { 'class': 'dialog-head' }, [
          ND.h('h2', { id: 'dlg-title' }, title),
          o.small ? null : ND.iconButton('close', 'Close', close)
        ]),
        content
      ]),
      el = ND.h('div', { 'class': 'overlay' }, box),
      first;
    el.addEventListener('mousedown', function (e) { if (e.target === el) { e.preventDefault(); close(); } }, false);
    open = { el: el, box: box, close: close, back: document.activeElement, under: open };
    ND.clear(ND.id('layer')).appendChild(el);
    document.body.classList.add('has-dialog');
    ND.id('page').setAttribute('aria-hidden', 'true');
    first = o.focus || box;
    first.focus();
  };

  ND.ask = function (question, yes, no, run, danger) {
    ND.dialog(question, ND.h('div', { 'class': 'dialog-foot' }, [
      ND.button(no, 'quiet', function () { ND.closeDialog(); }),
      ND.button(yes, danger ? 'danger' : 'primary', function () { ND.closeDialog(); run(); })
    ]), { small: true });
  };

  ND.dialogOpen = function () { return !!open; };

  document.addEventListener('keydown', function (e) {
    var list, i, usable = [];
    if (!open) { return; }
    if (e.keyCode === 27) { open.close(); return; }
    if (e.keyCode !== 9) { return; }
    list = open.box.querySelectorAll('button, input, select, textarea, a[href]');
    for (i = 0; i < list.length; i++) { if (!list[i].disabled && list[i].offsetWidth) { usable.push(list[i]); } }
    if (!usable.length) { return; }
    if (e.shiftKey && (document.activeElement === usable[0] || document.activeElement === open.box)) {
      e.preventDefault(); usable[usable.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === usable[usable.length - 1]) {
      e.preventDefault(); usable[0].focus();
    }
  }, false);

  /* ---------- How the person is pointing ---------- */

  var root = document.documentElement, touched = 0;
  function pointer() { root.classList.add('pointer'); }
  document.addEventListener('touchstart', function () { touched = new Date().getTime(); pointer(); }, true);
  document.addEventListener('mousedown', pointer, true);
  document.addEventListener('mousemove', function (e) {
    // Android fires a pretend mouse move after each tap. Two real moves mean a real mouse.
    if (new Date().getTime() - touched > 1200 && (e.movementX || e.movementY)) { root.classList.add('has-mouse'); }
  }, false);
  document.addEventListener('keydown', function (e) { if (e.keyCode === 9) { root.classList.remove('pointer'); } }, true);

  // The on-screen keyboard would push the bottom bar over the form.
  function typing(on) {
    return function (e) {
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'radio') { document.body.classList[on ? 'add' : 'remove']('typing'); }
    };
  }
  document.addEventListener('focus', typing(true), true);
  document.addEventListener('blur', typing(false), true);
}());
