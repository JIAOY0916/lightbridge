/* 光桥 LightBridge · 站点脚本
   1) 中英文切换（默认中文，右上角 中/EN，选择存 localStorage；同时切 <select> 选项与输入框占位符）
   2) 年份
   3) 移动端导航开合
   4) 回到顶部 + 顶部滚动进度条
   5) 滚动显现（尊重 prefers-reduced-motion）
   6) 数字滚动（hero-stats）
   7) 复制微信号
   表单走 FormSubmit：action 里的邮箱即收件地址 */
(function () {
  // 1) 语言
  var btn = document.getElementById('lang');
  function applyLang(en) {
    document.body.classList.toggle('lang-en', en);
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    if (btn) btn.setAttribute('aria-label', en ? 'Switch to Chinese' : 'Switch to English');
    var opts = document.querySelectorAll('option[data-zh]');
    for (var i = 0; i < opts.length; i++) {
      var t = opts[i].getAttribute(en ? 'data-en' : 'data-zh');
      if (t) opts[i].textContent = t;
    }
    var phs = document.querySelectorAll('[data-ph-zh]');
    for (var j = 0; j < phs.length; j++) {
      var p = phs[j].getAttribute(en ? 'data-ph-en' : 'data-ph-zh');
      if (p) phs[j].setAttribute('placeholder', p);
    }
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  applyLang(saved === 'en');
  if (btn) {
    btn.addEventListener('click', function () {
      var en = !document.body.classList.contains('lang-en');
      applyLang(en);
      try { localStorage.setItem('lang', en ? 'en' : 'zh'); } catch (e) {}
    });
  }

  // 2) 年份
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // 3) 移动端导航
  var toggle = document.getElementById('navToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var navLinks = document.querySelectorAll('#siteNav a');
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener('click', function () {
      document.body.classList.remove('nav-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }

  // 4) 回到顶部 + 滚动进度条
  var totop = document.getElementById('totop');
  var bar = document.getElementById('progressBar');
  function onScroll() {
    var top = window.scrollY || document.documentElement.scrollTop || 0;
    if (totop) totop.classList.toggle('show', top > 480);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, top / h)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // 5) 滚动显现
  var items = document.querySelectorAll('[data-reveal]');
  if (items.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      for (var a = 0; a < items.length; a++) items[a].classList.add('in');
    } else {
      var io = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          if (entries[k].isIntersecting) {
            entries[k].target.classList.add('in');
            io.unobserve(entries[k].target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      for (var b = 0; b < items.length; b++) io.observe(items[b]);
      // 兜底：观察器异常时不让内容一直藏着
      setTimeout(function () {
        for (var c = 0; c < items.length; c++) items[c].classList.add('in');
      }, 3000);
    }
  }

  // 6) 数字滚动
  var counts = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var dur = 1100, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(target * e));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counts.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      for (var d = 0; d < counts.length; d++) counts[d].textContent = counts[d].getAttribute('data-count');
    } else {
      var cio = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          if (entries[k].isIntersecting) {
            runCount(entries[k].target);
            cio.unobserve(entries[k].target);
          }
        }
      }, { threshold: 0.4 });
      for (var e2 = 0; e2 < counts.length; e2++) cio.observe(counts[e2]);
      setTimeout(function () {
        for (var f = 0; f < counts.length; f++) {
          if (!counts[f].dataset.done) {
            counts[f].textContent = counts[f].getAttribute('data-count');
          }
        }
      }, 3000);
    }
  }

  // 7) 复制微信号（按钮带 data-copy）
  var copyBtns = document.querySelectorAll('[data-copy]');
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  for (var c2 = 0; c2 < copyBtns.length; c2++) {
    (function (el) {
      el.addEventListener('click', function () {
        var val = el.getAttribute('data-copy') || '';
        var en = document.body.classList.contains('lang-en');
        var old = el.innerHTML;
        function done(ok) {
          el.textContent = ok ? (en ? 'Copied ✓' : '已复制 ✓') : (en ? 'Copy failed' : '复制失败，请手动复制');
          setTimeout(function () { el.innerHTML = old; }, 1600);
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(legacyCopy(val)); });
          } else {
            done(legacyCopy(val));
          }
        } catch (e) { done(legacyCopy(val)); }
      });
    })(copyBtns[c2]);
  }

  // 8) 阅读 / 点击统计（Abacus 公共计数器，无 cookie；失败静默，不显示破数据）
  var COUNT_NS = 'lightbridge-guangqiao';
  var COUNT_BASE = 'https://abacus.jasoncameron.dev';
  function countGet(key) {
    return fetch(COUNT_BASE + '/get/' + COUNT_NS + '/' + encodeURIComponent(key))
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function countHit(key) {
    return fetch(COUNT_BASE + '/hit/' + COUNT_NS + '/' + encodeURIComponent(key))
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function fmtCount(n) {
    if (typeof n !== 'number') return '—';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }
  // 文章页：/articles/<slug>.html —— 同一次会话只记一次（sessionStorage）
  var artMatch = /\/articles\/([a-z0-9-]+)\.html$/.exec(location.pathname);
  if (artMatch && artMatch[1] !== 'index') {
    var artKey = 'view-' + artMatch[1];
    var seenKey = 'lb-seen-' + artKey, seen = false;
    try { seen = sessionStorage.getItem(seenKey) === '1'; } catch (e) {}
    (seen ? countGet(artKey) : countHit(artKey)).then(function (j) {
      if (!j || typeof j.value !== 'number') return;
      try { sessionStorage.setItem(seenKey, '1'); } catch (e) {}
      var vs = document.querySelectorAll('[data-views]');
      for (var v = 0; v < vs.length; v++) vs[v].textContent = fmtCount(j.value);
    });
  }
  // 列表页：带 data-article 的卡片显示阅读数（只读不计数）
  var artCards = document.querySelectorAll('[data-article]');
  for (var s = 0; s < artCards.length; s++) {
    (function (card) {
      var key = 'view-' + card.getAttribute('data-article');
      countGet(key).then(function (j) {
        var n = (j && typeof j.value === 'number') ? j.value : 0;
        card.setAttribute('data-view-count', String(n));
        var vs = card.querySelectorAll('[data-views]');
        for (var v = 0; v < vs.length; v++) vs[v].textContent = fmtCount(n);
        card.setAttribute('data-article-done', '1');
      });
    })(artCards[s]);
  }
  // 9) 抖音分发包：复制钩子 / 导出 JSON / 抖音入口
  var dyPackEl = document.getElementById('douyin-pack');
  var dyPack = null;
  if (dyPackEl) { try { dyPack = JSON.parse(dyPackEl.textContent); } catch (e) {} }
  function dyCopyText(p) {
    return [p.title.zh + ' / ' + p.title.en, '栏目：' + p.category.zh + ' / ' + p.category.en,
      '钩子：' + p.hook.zh, 'Hook: ' + p.hook.en, '封面：' + p.cover.zh, 'Cover: ' + p.cover.en,
      '话题：' + (p.tags || []).join(' '), '私信关键词：' + p.dm_keyword, '原文：' + p.article_url].join('\n');
  }
  var copyDyBtns = document.querySelectorAll('[data-copy-dy]');
  for (var kd = 0; kd < copyDyBtns.length; kd++) {
    (function (el) {
      el.addEventListener('click', function () {
        if (!dyPack) return;
        var txt = dyCopyText(dyPack);
        var en = document.body.classList.contains('lang-en');
        var old = el.innerHTML;
        function done(ok) {
          el.textContent = ok ? (en ? 'Copied ✓' : '已复制 ✓') : (en ? 'Copy failed' : '复制失败');
          setTimeout(function () { el.innerHTML = old; }, 1600);
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(legacyCopy(txt)); });
          else done(legacyCopy(txt));
        } catch (e) { done(legacyCopy(txt)); }
      });
    })(copyDyBtns[kd]);
  }
  var expBtns = document.querySelectorAll('[data-export-dy]');
  for (var ed = 0; ed < expBtns.length; ed++) {
    (function (el) {
      el.addEventListener('click', function () {
        if (!dyPack) return;
        try {
          var blob = new Blob([JSON.stringify(dyPack, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'douyin-' + dyPack.slug + '.json';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        } catch (e) {}
      });
    })(expBtns[ed]);
  }
  var dyLinks = document.querySelectorAll('[data-dy-link]');
  if (dyPack && dyPack.douyin && dyPack.douyin.url) {
    for (var qd = 0; qd < dyLinks.length; qd++) { dyLinks[qd].href = dyPack.douyin.url; dyLinks[qd].removeAttribute('hidden'); }
  }

  // 9) 留资来源（utm_* / 落地页 / referrer）→ 自动写进所有表单的隐藏字段
  (function () {
    function qs(n) { try { return new URLSearchParams(location.search).get(n) || ''; } catch (e) { return ''; } }
    var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    var STORE = 'lb_src_v1';
    var now = {};
    for (var i = 0; i < KEYS.length; i++) { var v = qs(KEYS[i]); if (v) now[KEYS[i]] = v; }
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
    if (!saved && (now.utm_source || now.utm_medium || now.utm_campaign)) {
      saved = { utm_source: now.utm_source || '', utm_medium: now.utm_medium || '', utm_campaign: now.utm_campaign || '', utm_term: now.utm_term || '', utm_content: now.utm_content || '', landing_page: (location.pathname.replace(/^\/lightbridge/, '') || '/'), referrer: document.referrer || '', first_seen: new Date().toISOString() };
      try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) {}
    }
    var src = (now.utm_source || now.utm_medium || now.utm_campaign) ? now : (saved || {});
    var data = {
      utm_source: src.utm_source || '(direct)',
      utm_medium: src.utm_medium || '',
      utm_campaign: src.utm_campaign || '',
      utm_content: src.utm_content || '',
      landing_page: src.landing_page || (location.pathname.replace(/^\/lightbridge/, '') || '/'),
      referrer: saved ? (saved.referrer || document.referrer || '') : (document.referrer || '')
    };
    var forms = document.querySelectorAll('form');
    for (var f = 0; f < forms.length; f++) {
      for (var k in data) {
        if (!Object.prototype.hasOwnProperty.call(data, k)) continue;
        var inp = forms[f].querySelector('input[name="' + k + '"]');
        if (!inp) {
          inp = document.createElement('input'); inp.type = 'hidden'; inp.name = k;
          forms[f].appendChild(inp);
        }
        inp.value = data[k] || '';
      }
    }
  })();

  // 10) 站点访问统计（Abacus 公共计数器，无 cookie；同一会话同一个页面只记 1 次）
  (function () {
    if (typeof countHit !== 'function') return;
    var p = location.pathname.replace(/^\/lightbridge/, '').replace(/^\//, '').replace(/\.html$/, '').replace(/\/index$/, '');
    if (!p || p === 'index') p = 'home';
    var key = 'pv-' + p.replace(/[^a-zA-Z0-9_-]+/g, '-');
    var seenKey = 'lb-pvseen-' + key, seen = false;
    try { seen = sessionStorage.getItem(seenKey) === '1'; } catch (e) {}
    if (seen) return;
    countHit(key).then(function () { try { sessionStorage.setItem(seenKey, '1'); } catch (e) {} });
  })();
})();
