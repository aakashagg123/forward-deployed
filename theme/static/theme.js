(function () {
  var root = document.documentElement;
  var KEY = 'fd-theme';
  var toggle = document.getElementById('fdThemeToggle');
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);

  function current() {
    var attr = root.getAttribute('data-theme');
    if (attr) return attr;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  }

  var mobileToggle = document.getElementById('fdMobileToggle');
  var sidebar = document.getElementById('fdSidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', function () {
      sidebar.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!sidebar.classList.contains('open')) return;
      if (sidebar.contains(e.target) || mobileToggle.contains(e.target)) return;
      sidebar.classList.remove('open');
    });
  }

  var switchEl = document.getElementById('fdSwitch');
  var switchBtn = document.getElementById('fdSwitchBtn');
  if (switchEl && switchBtn) {
    switchBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = switchEl.classList.toggle('open');
      switchBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) {
      if (!switchEl.contains(e.target)) {
        switchEl.classList.remove('open');
        switchBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var outlineLinks = document.querySelectorAll('.fd-outline-link');
  if (outlineLinks.length) {
    var targets = Array.prototype.map.call(outlineLinks, function (l) {
      return document.getElementById(l.getAttribute('href').slice(1));
    });
    var onScroll = function () {
      var cur = -1;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && targets[i].getBoundingClientRect().top < 140) cur = i;
      }
      outlineLinks.forEach(function (l, i) { l.classList.toggle('active', i === cur); });
    };
    // Coalesce to one layout read per frame — on iOS Safari an unthrottled
    // scroll listener runs a getBoundingClientRect() per outline target on
    // every tick, which forces a synchronous layout mid-scroll and is the
    // single biggest source of visible jank on long pages.
    var ticking = false;
    addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    onScroll();
  }

  var pfGrid = document.getElementById('fdPfGrid');
  var pfFilters = document.querySelectorAll('.fd-pf-filter');
  if (pfGrid && pfFilters.length) {
    var pfCards = pfGrid.querySelectorAll('.fd-pf-card');
    pfFilters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        pfFilters.forEach(function (b) { b.classList.remove('on'); });
        btn.classList.add('on');
        var tag = btn.dataset.tag;
        pfCards.forEach(function (card) {
          var tags = (card.dataset.tags || '').split('|');
          card.hidden = tag !== 'All' && tags.indexOf(tag) === -1;
        });
      });
    });
  }

  var stackRoot = document.getElementById('fdStack');
  if (stackRoot) {
    var stackBtns = stackRoot.querySelectorAll('.fd-stack-toggle button');
    var stackCells = stackRoot.querySelectorAll('.fd-stack-cell');
    var stackCaption = document.getElementById('fdStackCaption');
    var stackCaptions = {
      pre: 'Pre-order to order journey — enabled through the customer portal and the Opportunity workflow on Salesforce.',
      post: 'Post-order to order-completion journey — enabled via ERP.'
    };
    var setStackPhase = function (phase) {
      stackBtns.forEach(function (b) { b.classList.toggle('on', b.dataset.phase === phase); });
      stackCells.forEach(function (c) {
        var active = c.dataset.phase === phase;
        c.classList.toggle('fd-stack-on', active);
        c.classList.toggle('fd-stack-dim', !active);
      });
      if (stackCaption) stackCaption.textContent = stackCaptions[phase];
    };
    stackBtns.forEach(function (b) { b.addEventListener('click', function () { setStackPhase(b.dataset.phase); }); });
    setStackPhase('pre');
  }

  // Interactive diagrams. generator/lib/diagram.js builds the markup; this adds
  // behaviour. Only DOM calls are used (no innerHTML, no inline styles set as
  // attributes), because the page's policy requires Trusted Types and forbids
  // inline styles. A diagram works two ways: "steps" walks a flow one box at a
  // time, "select" shows what a chosen box connects to.
  Array.prototype.forEach.call(document.querySelectorAll('.fd-dg'), function (fig) {
    var stage = fig.querySelector('.fd-dg-stage');
    var scroll = fig.querySelector('.fd-dg-scroll');
    var panel = fig.querySelector('.fd-dg-panel');
    var mode = fig.getAttribute('data-mode');
    var isSeq = fig.hasAttribute('data-seq');
    var nodes = Array.prototype.slice.call(fig.querySelectorAll('button.n'));
    // Two sets of connectors exist, one per layout; they are in the same order.
    var edgesW = Array.prototype.slice.call(fig.querySelectorAll('.fd-dg-edges.eg-w .e'));
    var edgesN = Array.prototype.slice.call(fig.querySelectorAll('.fd-dg-edges.eg-n .e'));
    function eachEdge(i, fn) {
      fn(edgesW[i]);
      if (edgesN[i]) fn(edgesN[i]);
    }
    var prev = fig.querySelector('[data-act="prev"]');
    var next = fig.querySelector('[data-act="next"]');
    var count = fig.querySelector('.fd-dg-count');
    var byId = {};
    nodes.forEach(function (n) { byId[n.getAttribute('data-id')] = n; });
    var sorted = nodes.slice().sort(function (a, b) {
      return a.getAttribute('data-order') - b.getAttribute('data-order');
    });
    var cur = -1;

    function fit() {
      var avail = scroll.clientWidth - 18;
      var narrow = fig.hasAttribute('data-nw') && avail < 640;
      fig.classList.toggle('is-narrow', narrow);
      fig.classList.toggle('is-wide', !narrow);
      var W = parseFloat(fig.getAttribute(narrow ? 'data-nw' : 'data-w'));
      var H = parseFloat(fig.getAttribute(narrow ? 'data-nh' : 'data-h'));
      var s = Math.min(1, avail / W);
      stage.style.transform = s < 1 ? 'scale(' + s + ')' : '';
      stage.style.marginLeft = s < 1 ? '0' : '';
      stage.style.marginRight = s < 1 ? -(W * (1 - s)) + 'px' : '';
      stage.style.marginBottom = s < 1 ? -(H * (1 - s)) + 'px' : '';
    }

    function nameOf(ref) {
      var any = fig.querySelector('[data-id="' + ref + '"]');
      if (any) return any.getAttribute('data-label');
      var g = fig.querySelector('.g.' + ref + ' span');
      return g ? g.textContent : ref;
    }
    function edgeLabel(e) {
      var t = e.querySelector('text');
      return t ? t.textContent : '';
    }
    function say(parts) {
      panel.textContent = '';
      parts.forEach(function (p, i) {
        if (i === 0) {
          var b = document.createElement('strong');
          b.textContent = p;
          panel.appendChild(b);
        } else {
          panel.appendChild(document.createTextNode(' ' + p));
        }
      });
    }
    function syncBar() {
      if (prev) prev.disabled = cur <= 0;
      if (next) next.disabled = cur >= sorted.length - 1;
      if (count) count.textContent = cur >= 0 ? cur + 1 + ' of ' + sorted.length : '';
    }
    function reset() {
      cur = -1;
      fig.classList.remove('is-active');
      nodes.forEach(function (n) {
        n.classList.remove('is-on', 'is-adj', 'is-done');
        n.removeAttribute('aria-pressed');
      });
      edgesW.forEach(function (_, i) { eachEdge(i, function (e) { e.classList.remove('is-on', 'is-dim'); }); });
      panel.textContent = panel.getAttribute('data-hint');
      syncBar();
    }
    function links(id, markEdges) {
      var from = [];
      var to = [];
      edgesW.forEach(function (e, i) {
        var f = e.getAttribute('data-from');
        var t = e.getAttribute('data-to');
        if (isSeq) return;
        var lab = edgeLabel(e);
        if (f === id || t === id) {
          if (markEdges) eachEdge(i, function (x) { x.classList.add('is-on'); });
          var other = f === id ? t : f;
          if (markEdges && byId[other]) byId[other].classList.add('is-adj');
          (f === id ? to : from).push(nameOf(other) + (lab ? ' (' + lab + ')' : ''));
        } else if (markEdges) {
          eachEdge(i, function (x) { x.classList.add('is-dim'); });
        }
      });
      return { from: from, to: to };
    }
    function select(id) {
      reset();
      var n = byId[id];
      if (!n) return;
      fig.classList.add('is-active');
      n.classList.add('is-on');
      n.setAttribute('aria-pressed', 'true');
      var l = links(id, true);
      var parts = [n.getAttribute('data-label')];
      if (n.getAttribute('data-info')) parts.push(n.getAttribute('data-info'));
      if (l.from.length) parts.push('Comes from: ' + l.from.join('; ') + '.');
      if (l.to.length) parts.push('Goes to: ' + l.to.join('; ') + '.');
      say(parts);
    }
    function step(k) {
      reset();
      if (k < 0 || k >= sorted.length) return;
      cur = k;
      fig.classList.add('is-active');
      var done = {};
      sorted.forEach(function (n, i) {
        if (i <= k) done[n.getAttribute('data-id')] = true;
        if (i < k) n.classList.add('is-done');
      });
      var n = sorted[k];
      n.classList.add('is-on');
      n.setAttribute('aria-pressed', 'true');
      edgesW.forEach(function (e, i) {
        var both = done[e.getAttribute('data-from')] && done[e.getAttribute('data-to')];
        eachEdge(i, function (x) { x.classList.add(both ? 'is-on' : 'is-dim'); });
      });
      var l = isSeq ? { from: [], to: k + 1 < sorted.length ? [sorted[k + 1].getAttribute('data-label')] : [] } : links(n.getAttribute('data-id'), false);
      var parts = ['Step ' + (k + 1) + ' of ' + sorted.length + ': ' + n.getAttribute('data-label') + '.'];
      if (n.getAttribute('data-info')) parts.push(n.getAttribute('data-info'));
      if (l.to.length) parts.push('Next: ' + l.to.join('; ') + '.');
      say(parts);
      syncBar();
    }

    nodes.forEach(function (n) {
      n.addEventListener('click', function () {
        if (n.classList.contains('is-on')) return reset();
        if (mode === 'steps') step(sorted.indexOf(n));
        else select(n.getAttribute('data-id'));
      });
    });
    if (prev) prev.addEventListener('click', function () { step(cur - 1); });
    if (next) next.addEventListener('click', function () { step(cur + 1); });
    var rst = fig.querySelector('[data-act="reset"]');
    if (rst) rst.addEventListener('click', reset);
    fig.addEventListener('keydown', function (e) { if (e.key === 'Escape') reset(); });
    var pending = false;
    window.addEventListener('resize', function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; fit(); });
    });
    fit();
    syncBar();
  });

  // Phones: tap a book figure to open it near full size in a pannable overlay.
  document.addEventListener('click', function (e) {
    var img = e.target && e.target.closest && e.target.closest('.fd-plate-frame img');
    if (!img || !window.matchMedia('(max-width: 860px)').matches) return;
    var box = document.createElement('div');
    box.className = 'fd-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', img.getAttribute('alt') || 'Figure');
    var bar = document.createElement('div');
    bar.className = 'fd-lightbox-bar';
    var hint = document.createElement('span');
    hint.textContent = 'Drag to pan. Pinch to zoom.';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'fd-lightbox-close';
    close.textContent = 'Close';
    bar.appendChild(hint);
    bar.appendChild(close);
    var scroll = document.createElement('div');
    scroll.className = 'fd-lightbox-scroll';
    var big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    scroll.appendChild(big);
    box.appendChild(bar);
    box.appendChild(scroll);
    var prev = document.body.style.overflow;
    function shut() {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      box.remove();
    }
    function onKey(ev) { if (ev.key === 'Escape') shut(); }
    close.addEventListener('click', shut);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(box);
    close.focus();
  });
})();

// Phones: long case studies start with their sections closed. Tap a heading to open it.
(function () {
  var art = document.getElementById('fdContent');
  if (!art || art.getAttribute('data-collapse') !== 'mobile' || !window.matchMedia('(max-width: 700px)').matches) return;
  var heads = Array.prototype.slice.call(art.querySelectorAll(':scope > h2'));
  if (!heads.length) return;
  var secs = [];
  function toggle(h, body, open) {
    h.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
    if (open) window.dispatchEvent(new Event('resize'));
  }
  heads.forEach(function (h, i) {
    var body = document.createElement('div');
    body.className = 'fd-sec';
    body.id = 'sec-' + (i + 1);
    var n = h.nextSibling;
    while (n && !(n.nodeType === 1 && n.tagName === 'H2')) {
      var next = n.nextSibling;
      body.appendChild(n);
      n = next;
    }
    h.parentNode.insertBefore(body, h.nextSibling);
    h.classList.add('fd-sec-head');
    h.setAttribute('role', 'button');
    h.setAttribute('tabindex', '0');
    h.setAttribute('aria-controls', body.id);
    secs.push({ h: h, body: body });
    function flip() { toggle(h, body, h.getAttribute('aria-expanded') !== 'true'); }
    h.addEventListener('click', flip);
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    toggle(h, body, i === 0);
  });
  var all = document.createElement('button');
  all.type = 'button';
  all.className = 'fd-sec-all';
  all.textContent = 'Open all sections';
  all.addEventListener('click', function () {
    var open = all.getAttribute('data-open') !== 'true';
    secs.forEach(function (x) { toggle(x.h, x.body, open); });
    all.setAttribute('data-open', open ? 'true' : 'false');
    all.textContent = open ? 'Close all sections' : 'Open all sections';
  });
  heads[0].parentNode.insertBefore(all, heads[0]);
  // A link to something inside a closed section opens that section.
  function reveal() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    var sec = el && el.closest ? el.closest('.fd-sec') : null;
    if (!sec && el && el.classList.contains('fd-sec-head')) sec = el.nextSibling;
    secs.forEach(function (x) { if (x.body === sec) { toggle(x.h, x.body, true); el.scrollIntoView(); } });
  }
  window.addEventListener('hashchange', reveal);
  reveal();
})();
