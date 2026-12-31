(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- star field ---- */
  var canvas = document.getElementById('stars');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var seed = 7;
    var rand = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 260; i++) {
      stars.push({ x: rand(), y: rand(), r: rand() < 0.9 ? 0.7 : 1.5, a: 0.25 + rand() * 0.7, s: 0.4 + rand() * 1.6, p: rand() * 6.28, d: 0.3 + rand() * 0.7 });
    }
    var w = 0, h = 0;
    var size = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    var draw = function (t) {
      ctx.clearRect(0, 0, w, h);
      var shift = window.scrollY * 0.06;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var y = ((s.y * h - shift * s.d) % h + h) % h;
        var a = calm ? s.a : s.a * (0.6 + 0.4 * Math.sin(t / 1000 * s.s + s.p));
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x * w, y, s.r, 0, 6.3); ctx.fill();
      }
    };
    size();
    window.addEventListener('resize', function () { size(); draw(0); });
    if (calm) {
      draw(0);
      window.addEventListener('scroll', function () { draw(0); }, { passive: true });
    } else {
      var last = 0;
      var loop = function (t) {
        if (t - last > 40 && !document.hidden) { draw(t); last = t; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  /* ---- orbiting projects (home) ---- */
  var bodies = [].slice.call(document.querySelectorAll('[data-orbit]'));
  if (bodies.length) {
    var place = function (t) {
      bodies.forEach(function (el) {
        var o = el.getAttribute('data-orbit').split(',').map(Number); // rx, ry, start angle, seconds per lap
        var ang = o[2] + (calm ? 0 : (t / 1000) * (6.283 / o[3]));
        el.setAttribute('transform', 'translate(' + (240 + o[0] * Math.cos(ang)).toFixed(1) + ' ' + (220 + o[1] * Math.sin(ang)).toFixed(1) + ')');
      });
    };
    place(0);
    if (!calm) {
      var paused = false;
      var svg = bodies[0].ownerSVGElement;
      svg.addEventListener('mouseenter', function () { paused = true; });
      svg.addEventListener('mouseleave', function () { paused = false; });
      svg.addEventListener('focusin', function () { paused = true; });
      svg.addEventListener('focusout', function () { paused = false; });
      var clock = 0, prev = null;
      var spin = function (t) {
        if (prev !== null && !paused) clock += t - prev;
        prev = t;
        place(clock);
        requestAnimationFrame(spin);
      };
      requestAnimationFrame(spin);
    }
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
