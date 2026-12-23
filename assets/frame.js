/* One top bar and one contact band for every site under samsm.vercel.app/<site>/.
   Each page has one line, first thing in <body>:  <script src="https://samsm.vercel.app/assets/frame.js" data-site="iitr"></script>
   Menus, names and theme rules live in SITES below.
   Options: fixed 'dark'/'light' = the site has one theme; plain = no grain on the page; slim = one thin line instead of the bar (an app with
   its own menu); themeBtn = the site's own theme button, pressed for us. A menu item '@id' presses the site's own button with that id:
   its words follow that button if the third value is true, and a third value in words is shown for a moment after the press. The main pages write the same bar in their own HTML (tools/build-site.py);
   change both together. Drawn in a shadow root, so a site's own styles and these never touch each other. */
(function () {
  'use strict';
  var me = document.currentScript, key = me && me.dataset.site;
  if (!key || document.querySelector('sameer-bar')) return;
  var ORIGIN = 'https://samsm.vercel.app/', BASE = new URL('.', me.src).href, KEY = 'sameer-portfolio-theme';
  var SITES = {
    iitr: { name: 'Masai Classes', home: 'IITR/', menu: [['Classes', 'IITR/roadmap.html'], ['Assignments', 'IITR/tasks.html'], ['Projects', 'IITR/projects.html'], ['Learning', 'IITR/learning.html']] },
    finstack: { name: 'FinStack', home: 'finstack/', menu: [['Built', 'finstack/built/'], ['Tested', 'finstack/tested/'], ['Learned', 'finstack/learned/'], ['Selection', 'finstack/selection/'], ['Launch', 'finstack/launch/'], ['About', 'finstack/about/']], note: 'Lender terms and car prices on this site are invented or demo values.' },
    upi: { name: 'UPI Recover', home: 'upi-wrong-payment-recovery/', menu: [['Problem', 'upi-wrong-payment-recovery/#problem'], ['Research', 'upi-wrong-payment-recovery/#research'], ['Solution', 'upi-wrong-payment-recovery/#solution'], ['Screens', 'upi-wrong-payment-recovery/#screens'], ['Sprint plan', 'upi-wrong-payment-recovery/#sprint'], ['Prototype', 'upi-wrong-payment-recovery/app/']], note: 'A product concept, not affiliated with or endorsed by PhonePe. Personas, quotes and data are illustrative. The "UPI Recover" mark is a concept, not an official logo.' },
    hiremate: { name: 'HireMate', home: 'hiremate-survey/', menu: [['Strategy', 'hiremate-survey/'], ['Landing page', 'hiremate-survey/home/'], ['Prototype', 'hiremate-survey/demo/']], note: 'HireMate is a product concept from the IIT Roorkee × Masai program. Survey figures are totals only; no one\'s details are shown.' },
    ownly: { name: 'Ownly Together', home: 'ownly-together/', menu: [['Case study', 'ownly-together/'], ['Prototype', 'ownly.food/'], ['Code', 'https://github.com/cercit/ownly.food']], note: 'Ownly and Rapido belong to their owners. This is a concept, not an official Rapido product. Payments are a demo; no real money moves.' },
    'ownly-app': { name: 'Ownly Together', home: 'ownly-together/', slim: true, fixed: 'light', plain: true, say: 'Concept prototype, not an official Rapido product.', menu: [['How it was built', 'ownly-together/']], note: 'Ownly and Rapido belong to their owners. Payments are a demo; no real money moves.', lift: 1024 },
    'upi-app': { name: 'UPI Recover', lift: 768, home: 'upi-wrong-payment-recovery/', slim: true, fixed: 'light', plain: true, say: 'Clickable prototype of a concept. Not affiliated with PhonePe.', menu: [['Case study', 'upi-wrong-payment-recovery/']] },
    gtavi: { name: '9 Rockstar products', home: 'GTAVI/', fixed: 'dark', plain: true, menu: [['Products', 'GTAVI/#select'], ['Connections', 'GTAVI/#ecosystem'], ['PM concepts', 'GTAVI/#concepts'], ['About', 'GTAVI/#about']], note: 'Independent product breakdown, not an official Rockstar Games website. Artwork, screenshots and logos © Rockstar Games / Take-Two Interactive.' },
    coins: { name: 'World of Coins', home: 'coins/', plain: true, menu: [['Map', 'coins/'], ['Countries', 'coins/country/'], ['India', 'coins/india.html'], ['China', 'coins/china.html'], ['UK', 'coins/timeline.html']] },
    'coins-story': { name: 'World of Coins', lift: 801, home: 'coins/', plain: true, fixed: 'dark', menu: [['Map', 'coins/'], ['Countries', 'coins/country/'], ['India', 'coins/india.html'], ['China', 'coins/china.html'], ['UK', 'coins/timeline.html'], ['Share', '@shareBtn', 'Link copied']] },
    resume: { name: 'Resume Tailor', home: 'resume-rag/', themeBtn: 'theme-toggle', menu: [['Workspace', '@menu-workspace'], ['How it works', '@menu-how'], ['Your privacy', '@menu-privacy'], ['Feedback', '@menu-feedback'], ['Sign in', '@account-button', true], ['Sign out', '@header-sign-out', true]] },
    module4: { name: 'Module 4', home: 'pm-module4-prep/', menu: [['Must reads', 'pm-module4-prep/must-reads.html'], ['Mocks', 'pm-module4-prep/#mocks'], ['All classes', 'IITR/roadmap.html']] },
    module1: { name: 'Module 1', home: 'masai-pm-mock-eval/', menu: [['Mocks', 'masai-pm-mock-eval/'], ['All classes', 'IITR/roadmap.html']] }
  };
  var site = SITES[key]; if (!site) return;
  var root = document.documentElement;
  function url(p) { return p.indexOf('#') === 0 || /^https?:/.test(p) ? p : ORIGIN + p; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function path(p) { return new URL(url(p), location.href).pathname.replace(/index\.html$/, ''); }
  if (!site.fixed && !root.dataset.theme) root.dataset.theme = store() || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  var here = location.pathname.replace(/index\.html$/, '');
  function current(p) { var q = path(p); return !/[#@]/.test(p) && (here === q || (/\/$/.test(q) && q !== path(site.home) && here.indexOf(q) === 0)); }
  var links = site.menu.map(function (m) { return m[1].charAt(0) === '@' ? '<button type="button" class="act" data-for="' + esc(m[1].slice(1)) + '"' + (m[2] === true ? ' data-follow' : m[2] ? ' data-done="' + esc(m[2]) + '"' : '') + '>' + esc(m[0]) + '</button>' : '<a href="' + esc(url(m[1])) + '"' + (current(m[1]) ? ' aria-current="page"' : '') + '>' + esc(m[0]) + '</a>'; }).join('');

  var CSS = [
    ':host{--canvas:#0a0a0f;--ink:#f1f2f5;--muted:#b1b4c1;--green:#f5a623;--pale:#191b25;--line:#30323e;--strip:#11121a;--grain:url(' + BASE + 'textures/grain-dark.png);color-scheme:dark;font-family:"DM Sans",Arial,sans-serif;font-size:18px;line-height:1.65;color:var(--ink);text-align:left;letter-spacing:normal;-webkit-font-smoothing:antialiased}',
    ':host([data-theme=light]){--canvas:#f6f7fa;--ink:#191b26;--muted:#535b6c;--green:#925500;--pale:#eceef3;--line:#d1d5df;--strip:#e0e4ec;--grain:url(' + BASE + 'textures/grain-light.png);color-scheme:light}',
    '*{box-sizing:border-box}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;cursor:pointer}p,h2{margin:0}',
    'a:focus-visible,button:focus-visible{outline:3px solid var(--green);outline-offset:3px}',
    '.wrap{width:min(1240px,calc(100% - 96px));margin-inline:auto}@media(max-width:900px){.wrap{width:calc(100% - 48px)}}@media(max-width:640px){.wrap{width:calc(100% - 40px)}}'
  ].join('');
  var BAR = [
    ':host{position:sticky;top:0;z-index:900;display:block;background:var(--canvas) var(--grain);transition:transform .28s ease}:host(.is-away){transform:translateY(-102%)}',
    '.bar{display:flex;align-items:center;min-height:96px;gap:26px;border-bottom:1px solid var(--line)}@media(max-width:900px){.bar{min-height:78px;gap:12px}}',
    '.brand{display:flex;align-items:center;margin-right:auto;min-width:0}.brand a{display:inline-flex;align-items:center;min-height:44px}.name{font-size:28px;font-weight:700;letter-spacing:-.06em;line-height:1}.name span{color:var(--green)}',
    '.sub{margin-left:12px;overflow:hidden;text-overflow:ellipsis;min-width:0;font-size:16px;color:var(--muted);white-space:nowrap}.sub:hover{color:var(--ink)}',
    'nav{display:flex;gap:25px;font-size:16px}nav a{position:relative;display:flex;align-items:center;min-height:44px;white-space:nowrap}nav a:hover,.act:hover{color:var(--green)}.act{min-height:44px;padding:0;border:0;background:none;font-size:16px;white-space:nowrap}[hidden]{display:none!important}dialog .act{font-size:28px;line-height:1.3;padding:12px 0;border-bottom:1px solid var(--line);text-align:left}nav a[aria-current]::after{content:"";position:absolute;left:0;right:0;bottom:4px;height:2px;background:var(--green)}',
    '.ic{width:44px;height:44px;flex:none;display:grid;place-items:center;border:1px solid var(--line);border-radius:6px;background:none;padding:0}.ic:hover,.mt:hover{background:var(--pale)}.sun{display:none}:host([data-theme=light]) .moon{display:block}:host(:not([data-theme=light])) .moon{display:none}:host(:not([data-theme=light])) .sun{display:block}',
    '.mt{display:none;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:4px;background:none;font-size:16px;white-space:nowrap}.mt span{margin-left:12px}@media(max-width:900px){.bar nav{display:none}.mt{display:block}}@media(max-width:480px){.mt span{display:none}.sub{font-size:15px;margin-left:9px}}',
    'dialog{color:var(--ink);background:var(--canvas);border:1px solid var(--line);border-radius:8px;width:calc(100% - 32px);max-width:520px;padding:26px}dialog::backdrop{background:#0a0a0fc9;backdrop-filter:blur(7px)}.dt{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px;font-size:16px;color:var(--muted)}.dt .ic{font-size:28px;color:var(--ink)}dialog nav{display:grid;gap:0}dialog nav a{font-size:28px;line-height:1.3;padding:12px 0;border-bottom:1px solid var(--line);white-space:normal}dialog nav a[aria-current]::after{display:none}dialog nav a[aria-current]{color:var(--green)}',
    ':host(.slim){position:relative;z-index:50}.slim .bar{min-height:44px;gap:4px 18px;border:0;flex-wrap:wrap;font-size:14px;color:var(--muted)}.slim .name{font-size:20px;color:var(--ink)}.slim nav,.slim nav a{font-size:14px;display:flex}.slim nav a{text-decoration:underline;text-underline-offset:4px}.slim .sub{display:none}.slim .mt{display:none}@media(max-width:640px){.slim .say{order:3;width:100%;padding-bottom:8px;font-size:13px}.slim .bar{gap:0 18px}}@media(prefers-reduced-motion:reduce){:host{transition:none}}@media print{:host{display:none}}'
  ].join('');
  var FOOT = [
    ':host{display:block;position:sticky;top:100vh;z-index:60;background:var(--pale) var(--grain)}',
    '.ct{display:flex;align-items:center;justify-content:space-between;gap:24px 40px;padding-block:40px}.main{flex:1 1 340px;min-width:0}h2{font-size:26px;line-height:1.2;font-weight:700}.main p{margin-top:6px;font-size:16px;line-height:1.5;text-wrap:balance;color:var(--muted)}',
    '.row,.icons{display:flex;gap:12px}.row{flex-wrap:wrap;align-items:center;flex:none}.pill{position:relative;display:flex;align-items:center;height:46px;padding-right:4px;border:1px solid var(--line);border-radius:999px}.pill a{display:inline-flex;align-items:center;gap:10px;height:100%;padding:0 4px 0 17px;border-radius:999px;font-size:16px;font-weight:600}.pill a svg{color:var(--green)}.pill a:hover,.pill button:hover{color:var(--green)}.pill button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--muted)}.pill button svg{width:17px;height:17px}',
    '.said{position:absolute;inset:0 48px 0 0;display:flex;align-items:center;padding-left:18px;border-radius:999px 0 0 999px;font-size:16px;font-weight:600;pointer-events:none}.said:not(:empty){background:var(--pale)}',
    '.icons a{display:grid;place-items:center;width:46px;height:46px;border:1px solid var(--line);border-radius:50%;transition:color .2s,border-color .2s}.icons a:hover{color:var(--green);border-color:var(--green)}',
    '.end{background:var(--strip) var(--grain)}.fine{display:flex;flex-wrap:wrap;gap:4px 24px;padding:19px 80px 19px 0;font-size:15px;line-height:1.5;color:var(--muted)}.fine a{text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px}.fine a:hover{text-decoration-color:var(--green)}',
    '@media(max-width:880px){.ct{flex-direction:column;align-items:flex-start;gap:20px;padding-block:34px}.main{flex:none}}@media print{:host{display:none}}'
  ].join('');
  var ICONS = /*ICONS*/{"email": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"4.5\" width=\"19\" height=\"15\" rx=\"2\"/><path d=\"M3 6.5l9 6.5 9-6.5\"/></svg>", "copy": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"8.5\" y=\"8.5\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3\"/></svg>", "resume": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 2.5h9l5 5v14H5z\"/><path d=\"M14 2.5v5h5M8.5 13h7M8.5 17h5\"/></svg>", "linkedin": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z\"/></svg>", "github": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>", "kaggle": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.285.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358\"/></svg>"}/*END*/;

  if (!document.querySelector('link[href*="assets/fonts.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'fonts.css'; document.head.appendChild(l); }
  // the page itself: the same quiet grain, and the gold for the one button we want clicked (class "main-action")
  if (!site.plain) { var st = document.createElement('style'); st.textContent = ':root{--grain:url(' + BASE + 'textures/grain-dark.png)}[data-theme=light]{--grain:url(' + BASE + 'textures/grain-light.png)}body{background-image:var(--grain)}'; document.head.appendChild(st); }
  var act = document.createElement('style'); act.textContent = (site.slim ? '' : 'html{scroll-padding-top:110px}') + 'body{min-height:100vh}' + '.main-action,.main-action:visited{background:#f5a623!important;border-color:#f5a623!important;color:#14110a!important}.main-action:hover{background:#ffb83d!important;border-color:#ffb83d!important}'; document.head.appendChild(act);
  if (window.self !== window.top) return; // shown inside another page of ours: no second bar
  function make(tag, html) { var h = document.createElement(tag); h.attachShadow({ mode: 'open' }).innerHTML = html; return h; }
  function store(v) { try { if (v) localStorage.setItem(KEY, v); else return localStorage.getItem(KEY); } catch (e) {} }

  var bar = make('sameer-bar', '<style>' + CSS + BAR + '</style><div' + (site.slim ? ' class="slim"' : '') + '><header class="bar wrap"><div class="brand"><a href="' + ORIGIN + '" aria-label="Sameer Mittimani, main site"><span class="name" aria-hidden="true"><span>S</span>ameer</span></a><a class="sub" href="' + url(site.home) + '">/ ' + esc(site.name) + '</a></div>' + (site.say ? '<span class="say">' + esc(site.say) + '</span>' : '') + '<nav aria-label="' + esc(site.name) + '">' + links + '</nav>' +
    (site.fixed ? '' : '<button class="ic" id="th" type="button"><svg class="moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/></svg><svg class="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></button>') +
    '<button class="mt" type="button" aria-haspopup="dialog" aria-expanded="false">Menu <span aria-hidden="true">☰</span></button></header><dialog aria-label="Navigation"><div class="dt"><span>' + esc(site.name) + '</span><button class="ic" id="x" type="button" aria-label="Close menu">×</button></div><nav aria-label="Mobile navigation">' + links + '</nav></dialog></div>');
  if (site.slim) bar.className = 'slim';
  me.parentNode.insertBefore(bar, me);
  var $ = function (q) { return bar.shadowRoot.querySelector(q); }, foot;

  function theme() { return site.fixed || (root.dataset.theme === 'light' ? 'light' : 'dark'); }
  function paint() {
    var t = theme(); bar.dataset.theme = t; if (foot) foot.dataset.theme = t;
    var b = $('#th'); if (b) { var n = 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' theme'; b.setAttribute('aria-label', n); b.title = n; }
  }
  paint(); new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if ($('#th')) $('#th').addEventListener('click', function () { var t = theme() === 'light' ? 'dark' : 'light'; if (site.themeBtn) document.getElementById(site.themeBtn).click(); else root.dataset.theme = t; store(t); });

  var dlg = $('dialog'), mt = $('.mt');
  mt.addEventListener('click', function () { dlg.showModal(); mt.setAttribute('aria-expanded', 'true'); });
  dlg.addEventListener('close', function () { mt.setAttribute('aria-expanded', 'false'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('a,.act,#x')) dlg.close(); });
  matchMedia('(min-width:901px)').addEventListener('change', function (e) { if (e.matches && dlg.open) dlg.close(); });

  // away while scrolling down, back while scrolling up (same as initTopBar in app.js)
  var last = Math.max(0, scrollY), wait = false;
  function room(on) { root.style.setProperty('--bar-h', (on ? bar.offsetHeight : 0) + 'px'); } // for a site's own sticky parts
  if (!site.slim) { room(true); addEventListener('resize', function () { room(!bar.classList.contains('is-away')); }); }
  function show(on) { if (site.slim) return; room(on); bar.classList.toggle('is-away', !on); root.classList.toggle('bar-over-page', on && scrollY > bar.offsetHeight); }
  addEventListener('scroll', function () { if (wait) return; wait = true; requestAnimationFrame(function () { wait = false; var y = Math.max(0, scrollY), d = y - last; if (y <= bar.offsetHeight) show(true); else if (Math.abs(d) < 8) return; else show(d < 0); last = y; }); }, { passive: true });
  bar.shadowRoot.addEventListener('focusin', function () { show(true); });

  // menu items that press the site's own buttons
  function buttons() {
    bar.shadowRoot.querySelectorAll('.act').forEach(function (b) {
      var t = document.getElementById(b.dataset.for), word = b.textContent;
      if (!t) { b.hidden = true; return; }
      b.addEventListener('click', function () { t.click(); if (b.dataset.done) { b.textContent = b.dataset.done; setTimeout(function () { b.textContent = word; }, 1800); } });
      if ('follow' in b.dataset) { var copy = function () { b.hidden = t.hidden; b.textContent = t.textContent.trim() || word; }; copy(); new MutationObserver(copy).observe(t, { attributes: true, childList: true, subtree: true, characterData: true }); }
    });
  }
  function end() {
    buttons();
    var I = ICONS;
    foot = make('sameer-foot', '<style>' + CSS + FOOT + '</style><footer><div class="wrap ct"><div class="main"><h2>Let\'s talk product.</h2><p>Open to Product Owner and Product Manager roles in lending and fintech.</p></div><div class="row"><div class="pill"><a href="mailto:samsm@outlook.in">' + I.email + 'samsm@outlook.in</a><button type="button" aria-label="Copy email address" title="Copy email address">' + I.copy + '</button><span class="said" role="status"></span></div><nav class="icons" aria-label="Profiles and resume">' +
      [['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/sameersm'], ['github', 'GitHub', 'https://github.com/cercit'], ['kaggle', 'Kaggle', 'https://www.kaggle.com/cercit'], ['resume', 'Resume (PDF)', ORIGIN + 'assets/Resume_Sameer_Mittimani_PM.pdf']].map(function (x) { return '<a href="' + x[2] + '" aria-label="' + x[1] + '" title="' + x[1] + '">' + I[x[0]] + '</a>'; }).join('') +
      '</nav></div></div><div class="end"><p class="wrap fine"><span>Sameer Shreenivas Mittimani, Chennai</span><a href="' + ORIGIN + 'about.html">More about me</a>' + (site.note ? '<span>' + esc(site.note) + '</span>' : '') + '</p></div></footer>');
    if (site.lift) foot.style.paddingBottom = innerWidth < site.lift ? '64px' : ''; // room for the app's own bottom menu
    if (key === 'coins-story') foot.style.zIndex = 1001; // over the story's arrows
    foot.id = 'contact'; document.body.appendChild(foot); paint();
    var said = foot.shadowRoot.querySelector('.said');
    foot.shadowRoot.querySelector('.pill button').addEventListener('click', function () {
      var tell = function (t) { said.textContent = t; setTimeout(function () { said.textContent = ''; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText('samsm@outlook.in').then(function () { tell('Email copied'); }, function () { tell('Please copy it by hand'); }); else tell('Please copy it by hand');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', end); else end();
})();
