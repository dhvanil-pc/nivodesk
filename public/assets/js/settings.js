/* Settings and setup. */
(function () {
  'use strict';

  var picks = null, saving = false;

  function row(label, hint, control) {
    return ND.h('div', { 'class': 'set-row' }, [
      ND.h('div', { 'class': 'set-text' }, [ND.h('div', { 'class': 'set-label' }, label), hint ? ND.h('p', { 'class': 'hint' }, hint) : null]),
      control ? ND.h('div', { 'class': 'set-control' }, control) : null
    ]);
  }

  function section(title, kids) {
    return ND.h('section', { 'class': 'set' }, [ND.h('h2', {}, title), kids]);
  }

  function state(kind, text) {
    return ND.h('span', { 'class': 'state' }, [ND.h('i', { 'class': 'dot ' + kind, 'aria-hidden': 'true' }), text]);
  }

  function notion() {
    var T = ND.tasks, d = T.data, bad = T.problem;
    if (ND.demo && ND.boot.problem) {
      return [row('Connection', null, state('m-wait', 'Not connected')),
        row('Your own tasks', 'Add your Notion details to see them here.', ND.button('Connect Notion', 'quiet', function () { ND.go('setup'); }))];
    }
    if (ND.demo) {
      return row('Connection', 'Turn off demo mode to see your Notion tasks.', state('m-wait', 'Paused'));
    }
    return [
      row('Connection', bad ? bad.message : null, state(bad ? 'm-late' : d ? 'm-done' : 'm-wait', bad ? 'Needs attention' : d ? 'Connected' : 'Checking')),
      d ? row('Database', d.source.others ? 'This Notion database has more than one table. nivodesk uses the first.' : null, [
        ND.h('span', { 'class': 'set-value' }, d.source.name || 'Untitled'),
        /^https:\/\//.test(d.source.url) ? ND.h('a', { 'class': 'link', href: d.source.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open in Notion') : null]) : null,
      row('Last synced', null, [ND.h('span', { 'class': 'set-value', id: 'set-sync' }, d ? T.syncText().replace('Synced ', '').replace(/^j/, 'J') : 'Not synced yet'),
        ND.button(T.syncing ? 'Checking' : 'Check connection', 'quiet', function () { T.load(true); }, { disabled: T.syncing })])
    ];
  }

  function fields() {
    var d = ND.tasks.data, f, ch, rows = [], missing = {
      status: 'Your Notion database has no status property. Add one to use the board and complete tasks.',
      priority: 'No priority property found, so priority is hidden.',
      date: 'No date property found, so due dates and overdue tasks are hidden.',
      project: 'No project property found, so the project filter is hidden.'
    }, names = { status: 'Status', done: 'Completed status', priority: 'Priority', date: 'Due date', project: 'Project' };
    if (!d || ND.demo) { return null; }
    f = d.schema.fields; ch = d.schema.choices;
    if (!picks) {
      picks = {};
      ND.each(['status', 'priority', 'date', 'project'], function (k) { picks[k] = f[k] ? f[k].id : ''; });
      picks.done = f.status && f.status.done ? f.status.done : '';
    }
    ND.each(['status', 'done', 'priority', 'date', 'project'], function (k) {
      var items, hint = null;
      if (k === 'done') {
        if (!f.status || f.status.type === 'checkbox' || picks.status !== f.status.id) { return; }
        items = f.status.options.map(function (o) { return { id: o.id, name: o.name }; });
        if (!f.status.done) { items.unshift({ id: '', name: 'Not used' }); hint = 'None of your Notion statuses means completed. Pick one to complete tasks here.'; }
      } else {
        items = [{ id: '', name: 'Not used' }].concat(ch[k]);
        if (!f[k]) { hint = ch[k].length ? 'Not matched to a Notion property. Pick one if you want to use it.' : missing[k]; }
        if (f[k] && f[k].blocked) { hint = 'Share your projects database with your Notion connection to see project names.'; }
      }
      rows.push(row(ND.h('label', { 'for': 'pick-' + k }, names[k]), hint, ND.select(items, picks[k], function (v) { picks[k] = v; ND.redraw(true); }, { id: 'pick-' + k })));
    });
    function send(body) {
      saving = true; ND.redraw(true);
      ND.api('fields', {}, body, function (err, res) {
        saving = false; picks = null;
        if (err) { ND.toast(err.message, { error: true }); } else { ND.tasks.data = res.data; ND.tasks.problem = null; ND.toast('Fields saved.'); }
        ND.redraw(true);
      });
    }
    return section('Field matching', [
      ND.h('p', { 'class': 'hint lead' }, 'nivodesk matched these fields to your Notion properties. Change any that are wrong.'),
      rows,
      ND.h('div', { 'class': 'set-foot' }, [
        ND.button(saving ? 'Saving' : 'Save fields', 'primary', function () { send(picks); }, { disabled: saving }),
        ND.button('Match again', 'quiet', function () { send({}); }, { disabled: saving })
      ])
    ]);
  }

  ND.screens.settings = {
    title: 'Settings',
    enter: function () { picks = null; },
    draw: function (view) {
      var locked = !!ND.boot.problem;
      ND.add(view, [
        ND.h('div', { 'class': 'title-line' }, ND.h('h1', {}, 'Settings')),
        ND.h('div', { 'class': 'narrow' }, [
          section('Notion', notion()),
          fields(),
          section('Demo mode', [
            row('Sample tasks', locked ? 'Connect Notion to turn off demo mode.' : 'Use sample tasks to try nivodesk. Your Notion tasks stay as they are.',
              locked ? state('m-done', 'On') : ND.segments([{ id: 'on', name: 'On' }, { id: 'off', name: 'Off' }], ND.demo ? 'on' : 'off', function (v) { ND.setDemo(v === 'on'); }, 'Demo mode')),
            ND.demo ? row('Start over', 'Puts the sample tasks and focus sessions back as they were.', ND.button('Reset sample data', 'quiet', function () {
              ND.api('demo-reset', {}, {}, function (err) {
                if (err) { return ND.toast(err.message, { error: true }); }
                ND.toast('Sample data is reset.');
                ND.forgetStats(); ND.tasks.load(); ND.loadStats();
              });
            })) : null
          ]),
          ND.boot.password ? section('Sign-in', row('This device', 'You stay signed in here for 60 days.', ND.button('Sign out', 'quiet', function () {
            if (ND.timer.waiting()) { return ND.toast('Some focus sessions are still waiting to save. Go online before you sign out.', { error: true }); }
            ND.api('sign-out', {}, {}, function (err) {
              if (err) { return ND.toast(err.message, { error: true }); }
              ND.signedOut('You are signed out.');
            });
          }))) : null,
          ND.h('p', { 'class': 'hint version' }, 'Version ' + ND.boot.version)
        ])
      ]);
    },
    minute: function () { if (ND.tasks.data && !ND.demo) { ND.text(ND.id('set-sync'), ND.tasks.syncText().replace('Synced ', '').replace(/^j/, 'J')); } }
  };

  /* ---------- Setup ---------- */

  function mark(cls) { return ND.h('img', { src: 'assets/img/mark.svg', alt: '', 'class': cls }); }

  ND.screens.setup = {
    title: 'Setup', bare: true,
    draw: function (view) {
      var b = ND.boot, busy = false, again;
      again = ND.button('Check again', 'primary', function () {
        if (busy) { return; }
        busy = true; again.textContent = 'Checking';
        ND.start(function (problem) {
          busy = false; again.textContent = 'Check again';
          if (problem) { ND.toast(b.hosted ? 'Still missing. Save your environment variables on Hostinger, wait for the app to restart, then check again.' : 'Still missing. Save the .env file and check again.', { error: true }); }
        }, true);
      });
      ND.add(view, ND.h('div', { 'class': 'setup' }, [
        mark('setup-mark'),
        ND.h('h1', {}, 'Connect Notion'),
        ND.h('p', { 'class': 'setup-say' }, !b.env ? 'The .env file is missing. Restart nivodesk to make a new one, then add your details.' : b.message || 'Notion is connected.'),
        ND.h('ol', {}, [
          ND.h('li', {}, 'Create a connection in Notion and copy its key.'),
          ND.h('li', {}, 'Open your tasks database in Notion and share it with that connection.'),
          ND.h('li', {}, 'Copy the link to that database.'),
          ND.h('li', {}, b.hosted ? 'In Hostinger, open Environment variables. Add the key as NOTION_API_KEY and the link as NOTION_DATABASE_ID, then save.' : 'Put the key and the link in the .env file and save it.')
        ]),
        ND.h('p', { 'class': 'hint' }, 'The README has each step in detail.'),
        ND.h('div', { 'class': 'setup-foot' }, [again, ND.button(ND.demo ? 'Back to demo mode' : 'Try demo mode', 'quiet', function () { ND.setDemo(true); })])
      ]));
    }
  };
}());
