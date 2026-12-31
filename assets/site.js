(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- home: Tashkent clock and the little timer ---- */
  var local = document.getElementById('local');
  if (local) {
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hour12: false });
    var setLocal = function () {
      var p = fmt.format(new Date()).split(':');
      local.textContent = p[0] + ':' + p[1];
    };
    setLocal(); setInterval(setLocal, 10000);
  }
  var mini = document.getElementById('mini-timer');
  if (mini && !calm) {
    var miniLeft = 300;
    setInterval(function () {
      if (document.hidden) return;
      miniLeft = miniLeft > 0 ? miniLeft - 1 : 300;
      mini.textContent = String(Math.floor(miniLeft / 60)).padStart(2, '0') + ':' + String(miniLeft % 60).padStart(2, '0');
    }, 1000);
  }

  /* ---- Tuck: menu bar demo ---- */
  var bar = document.getElementById('menubar');
  if (bar) {
    var arrow = bar.querySelector('.arrow');
    arrow.addEventListener('click', function () {
      var hidden = bar.classList.toggle('hide');
      arrow.setAttribute('aria-expanded', String(!hidden));
      arrow.setAttribute('aria-label', hidden ? 'Show hidden icons' : 'Hide icons');
    });
    var time = bar.querySelector('.time');
    var tick = function () {
      var d = new Date();
      time.textContent = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    };
    tick(); setInterval(tick, 15000);
  }

  /* ---- Timer demo ---- */
  var clockEl = document.getElementById('clock');
  if (clockEl) {
    var total = 300, left = 300, endAt = 0, timerId = null;
    var startBtn = document.getElementById('start');
    var show = function () {
      var s = Math.max(0, Math.ceil(left));
      clockEl.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    };
    var stop = function () { clearInterval(timerId); timerId = null; startBtn.textContent = 'Start'; };
    var run = function () {
      endAt = Date.now() + left * 1000;
      startBtn.textContent = 'Pause';
      timerId = setInterval(function () {
        left = (endAt - Date.now()) / 1000;
        if (left <= 0) { left = 0; stop(); startBtn.textContent = 'Done'; }
        show();
      }, 200);
    };
    startBtn.addEventListener('click', function () {
      if (timerId) { stop(); return; }
      if (left <= 0) left = total;
      show(); run();
    });
    document.getElementById('reset').addEventListener('click', function () { stop(); left = total; show(); });
    [].forEach.call(document.querySelectorAll('[data-min]'), function (b) {
      b.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('[data-min]'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        stop(); total = left = Number(b.getAttribute('data-min')) * 60; show();
      });
    });
    show();
  }

  /* ---- command palette ---- */
  var items = [
    ['Home', '/', 'page'],
    ['PrepTen', '/prepten/', 'project'],
    ['Timer', '/timer/', 'project'],
    ['Tuck', '/tuck/', 'project'],
    ['Telegram', 'https://t.me/abdullahsenglish', 'link'],
    ['Instagram', 'https://www.instagram.com/abdullahsenglish/', 'link'],
    ['LinkedIn', 'https://www.linkedin.com/in/abdulloh-kholikov/', 'link'],
    ['GitHub', 'https://github.com/kholikovA', 'link']
  ];
  var pal = document.createElement('div');
  pal.className = 'palette';
  pal.innerHTML = '<div class="palette-box" role="dialog" aria-modal="true" aria-label="Jump to">' +
    '<input type="text" placeholder="Jump to a project or link" aria-label="Search" autocomplete="off" spellcheck="false"><ul></ul></div>';
  document.body.appendChild(pal);
  var input = pal.querySelector('input'), list = pal.querySelector('ul'), sel = 0, shown = [], opener = null;
  var render = function () {
    var q = input.value.trim().toLowerCase();
    shown = items.filter(function (it) { return it[0].toLowerCase().indexOf(q) !== -1; });
    if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
    list.innerHTML = shown.length ? '' : '<li class="empty">Nothing by that name.</li>';
    shown.forEach(function (it, i) {
      var li = document.createElement('li');
      if (i === sel) li.className = 'sel';
      var a = document.createElement('a');
      a.href = it[1];
      a.innerHTML = '<span></span><small></small>';
      a.firstChild.textContent = it[0];
      a.lastChild.textContent = it[2];
      li.appendChild(a); list.appendChild(li);
    });
  };
  var open = function () { opener = document.activeElement; pal.classList.add('open'); input.value = ''; sel = 0; render(); input.focus(); };
  var close = function () { pal.classList.remove('open'); if (opener && opener.focus) opener.focus(); };
  input.addEventListener('input', function () { sel = 0; render(); });
  pal.addEventListener('click', function (e) { if (e.target === pal) close(); });
  document.addEventListener('keydown', function (e) {
    var isOpen = pal.classList.contains('open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); isOpen ? close() : open(); return; }
    if (!isOpen) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); render(); }
    else if (e.key === 'Enter' && shown[sel]) { window.location.href = shown[sel][1]; }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  });
  [].forEach.call(document.querySelectorAll('[data-palette]'), function (b) {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) b.textContent = 'Ctrl K';
    b.addEventListener('click', open);
  });
})();
