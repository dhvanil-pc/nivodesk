/* Sign in. The only screen the server sends to someone who is not signed in. */
(function () {
  'use strict';

  var view = ND.id('view'), said = '';

  try {
    said = window.sessionStorage.getItem('nivodesk.say') || '';
    window.sessionStorage.removeItem('nivodesk.say');
  } catch (e) { /* private mode */ }

  function mark() { return ND.h('div', { 'class': 'signin-mark' }, ND.h('img', { src: 'assets/img/mark.svg', alt: '' })); }

  function check() {
    ND.api('boot', {}, null, function (err, b) {
      if (err) {
        return ND.add(ND.clear(view), ND.h('div', { 'class': 'setup' }, ND.problem(err.message, check)));
      }
      if (b.signedIn) { return window.location.reload(); }
      if (b.ready) { form(); } else { locked(b.message); }
    });
  }

  // No email or password chosen yet: nobody gets in, not even on this computer.
  function locked(message) {
    ND.add(ND.clear(view), ND.h('div', { 'class': 'signin' }, [mark(), ND.h('div', { 'class': 'signin-form' }, [
      ND.h('h1', {}, 'Set your sign-in'),
      ND.h('p', { 'class': 'hint' }, message),
      ND.button('Check again', 'primary', check)
    ])]));
  }

  function form() {
    var email = ND.h('input', { 'class': 'input', type: 'email', id: 'email', name: 'email', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' }),
      pass = ND.h('input', { 'class': 'input', type: 'password', id: 'password', name: 'password', autocomplete: 'current-password' }),
      note = ND.h('p', { 'class': 'field-error', role: 'alert' }, said),
      show = ND.h('button', { type: 'button', 'class': 'show', 'aria-controls': 'password', onclick: function () {
        var hidden = pass.type === 'password';
        pass.type = hidden ? 'text' : 'password'; show.textContent = hidden ? 'Hide' : 'Show';
      } }, 'Show'),
      go = ND.h('button', { type: 'submit', 'class': 'btn primary' }, 'Sign in');

    function wrong(message, el) { note.textContent = message; el.classList.add('wrong'); el.focus(); }

    function send(e) {
      e.preventDefault();
      if (go.disabled) { return; }
      if (!email.value.replace(/\s/g, '')) { return wrong('Enter your email.', email); }
      if (!pass.value) { return wrong('Enter your password.', pass); }
      go.disabled = true; go.textContent = 'Signing in'; note.textContent = '';
      ND.api('sign-in', {}, { email: email.value, password: pass.value }, function (err) {
        if (!err) { return window.location.reload(); }
        go.disabled = false; go.textContent = 'Sign in';
        wrong(err.message, pass);
        pass.select();
      });
    }

    ND.add(ND.clear(view), ND.h('div', { 'class': 'signin' }, [mark(),
      ND.h('form', { 'class': 'signin-form', method: 'post', novalidate: true, onsubmit: send }, [
        ND.h('h1', {}, 'nivodesk'),
        ND.h('div', { 'class': 'signin-field' }, [ND.h('label', { 'class': 'label', 'for': 'email' }, 'Email'), email]),
        ND.h('label', { 'class': 'label', 'for': 'password' }, 'Password'),
        ND.h('div', { 'class': 'pass' }, [pass, show]),
        note, go
      ])
    ]));
    ND.each([email, pass], function (el) { el.addEventListener('input', function () { el.classList.remove('wrong'); }, false); });
    email.focus();
  }

  window.addEventListener('pageshow', function (e) { if (e.persisted) { window.location.reload(); } }, false);
  check();
}());
