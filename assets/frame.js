/* One top bar and one contact band for every site under samsm.vercel.app/<site>/.
   Each page has one line, first thing in <body>:  <script src="https://samsm.vercel.app/assets/frame.js?v=56" data-site="iitr"></script>
   Menus, names and theme rules live in SITES below.
   The look is the soft kit (assets/soft.css): the same colours and shadows, repeated here because a shadow root cannot use the page's classes.
   Options: fixed 'dark'/'light' = the site has one theme; slim = one thin line instead of the bar (an app with
   its own menu); themeBtn = the site's own theme button, pressed for us. A menu item '@id' presses the site's own button with that id:
   its words follow that button if the third value is true, and a third value in words is shown for a moment after the press. The main pages write the same bar in their own HTML (tools/build-site.py);
   change both together. Top left is the trail, at most three buttons: Sameer > this site > this page (see leaf()). Drawn in a shadow root, so a site's own styles and these never touch each other. */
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
    'ownly-app': { name: 'Ownly Together', home: 'ownly-together/', here: 'Prototype', slim: true, say: 'Concept prototype, not an official Rapido product.', menu: [['How it was built', 'ownly-together/']], note: 'Ownly and Rapido belong to their owners. Payments are a demo; no real money moves.', lift: 1024 },
    'upi-app': { name: 'UPI Recover', lift: 768, home: 'upi-wrong-payment-recovery/', here: 'Prototype', slim: true, say: 'Clickable prototype of a concept. Not affiliated with PhonePe.', menu: [['Case study', 'upi-wrong-payment-recovery/']] },
    gtavi: { name: '9 Rockstar products', home: 'GTAVI/', menu: [['Products', 'GTAVI/#select'], ['Connections', 'GTAVI/#ecosystem'], ['PM concepts', 'GTAVI/#concepts'], ['About', 'GTAVI/#about']], note: 'Independent product breakdown, not an official Rockstar Games website. Artwork, screenshots and logos © Rockstar Games / Take-Two Interactive.' },
    coins: { name: 'World of Coins', home: 'coins/', menu: [['Map', 'coins/'], ['Countries', 'coins/country/'], ['India', 'coins/india.html'], ['China', 'coins/china.html'], ['UK', 'coins/timeline.html']] },
    'coins-story': { name: 'World of Coins', lift: 801, home: 'coins/', menu: [['Map', 'coins/'], ['Countries', 'coins/country/'], ['India', 'coins/india.html'], ['China', 'coins/china.html'], ['UK', 'coins/timeline.html'], ['Share', '@shareBtn', 'Link copied']] },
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

  // the trail: raised = you can go there, pressed in = you are here. A page's short name comes from the menu, else from its address
  var NAMES = { 'day-01': 'GTA V', 'day-02': 'GTA Online', 'day-03': 'RAGE', 'day-04': 'Rockstar account', 'day-05': 'Launcher', 'day-06': 'Shark Cards', 'day-07': 'GTA+', 'day-08': 'FiveM', 'day-09': 'GTA VI', prd: 'PRD', 'fintech-apis': 'Fintech APIs', 'no-code-platform': 'No-code platform', exam: 'Mock exam', 'mock-eval': 'Mock evaluation' };
  function leaf() {
    var m; if (here === path(site.home)) return ''; if (site.here) return site.here;
    m = site.menu.filter(function (x) { return !/[@#]/.test(x[1]) && path(x[1]) === here; })[0]; if (m) return m[0];
    m = key === 'coins' && document.title.match(/^(.+?) Coins\b/); if (m) return m[1];
    var slug = here.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
    if (NAMES[slug]) return NAMES[slug];
    m = slug.match(/^class-(\d+)/); if (m) return 'Class ' + m[1]; m = slug.match(/^day-0*(\d+)/); if (m) return 'Day ' + m[1];
    return /^workshop-/.test(slug) ? 'Workshop' : NAMES[slug] || slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
  }
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>', page = leaf();
  var trail = '<nav class="trail" aria-label="Where you are"><a class="tb root" href="' + ORIGIN + '" aria-label="Sameer Mittimani, main site"><span class="name" aria-hidden="true"><span>S</span>ameer</span></a><span class="rest">' + CHEV + '<a class="tb" href="' + esc(url(site.home)) + '"' + (page ? '' : ' aria-current="page"') + '>' + esc(site.name) + '</a>' +
    (page ? CHEV + '<a class="tb leaf" href="' + esc(location.pathname) + '" aria-current="page"><span>' + esc(page) + '</span></a>' : '') + '</span></nav>';

  var CSS = [
    ':host{--s-k:1;--s-bg:#1b1c21;--s-face:#26272c;--s-lo:rgb(0 0 0 / .46);--s-hi:rgb(255 255 255 / .055);--s-rim:rgb(255 255 255 / .06);--s-ink:#ecebe6;--s-ink-2:#c6c5c2;--s-label:#aeadaf;--s-accent:#ff5a36;--s-accent-ink:#ff8568;--s-off:#43444a;color-scheme:dark}',
    ':host([data-theme=light]){--s-bg:#e7e5e1;--s-face:#eeece8;--s-lo:rgb(139 129 122 / .4);--s-hi:rgb(255 255 255 / .85);--s-rim:rgb(255 255 255 / 0);--s-ink:#29282a;--s-ink-2:#494642;--s-label:#57534e;--s-accent-ink:#b3320f;--s-off:#bdb7b2;color-scheme:light}',
    // neon: the values of assets/neon.css once more, because a shadow root doesn't see that file
    '@media screen{:host([data-look=neon]){--s-bg:#070d12;--s-face:#10242a;--s-lo:rgb(0 0 0 / .5);--s-hi:rgb(79 216 208 / .03);--s-rim:rgb(255 255 255 / 0);--s-ink:#f2fbf8;--s-ink-2:#c5d6d3;--s-label:#97b1af;--s-accent:#55f0a0;--s-accent-ink:#55f0a0;--s-off:#33504f}}',
    '@media(max-width:700px){:host{--s-k:.68}}',
    ':host,:host([data-theme]){--up1:3px 3px 7px var(--s-lo),-3px -3px 7px var(--s-hi);--up2:calc(6px*var(--s-k)) calc(6px*var(--s-k)) calc(14px*var(--s-k)) var(--s-lo),calc(-6px*var(--s-k)) calc(-6px*var(--s-k)) calc(14px*var(--s-k)) var(--s-hi);--up4:calc(18px*var(--s-k)) calc(18px*var(--s-k)) calc(34px*var(--s-k)) var(--s-lo),calc(-18px*var(--s-k)) calc(-18px*var(--s-k)) calc(34px*var(--s-k)) var(--s-hi);--in1:inset 2.5px 2.5px 5px var(--s-lo),inset -2.5px -2.5px 5px var(--s-hi);--in2:inset 5px 5px 10px var(--s-lo),inset -5px -5px 10px var(--s-hi);--edge:inset 0 0 0 1px var(--s-rim),inset 1px 1px 1px var(--s-rim);--knob:2px 2px 5px var(--s-lo),-1px -1px 3px var(--s-hi);--ease:cubic-bezier(.3,.7,.2,1);',
    'font-family:"DM Sans",Arial,sans-serif;font-size:18px;line-height:1.65;color:var(--s-ink);text-align:left;letter-spacing:normal;-webkit-font-smoothing:antialiased}',
    '@media(prefers-reduced-motion:no-preference){:host{transition:transform .28s ease}:host(.fade){transition:--s-bg .5s ease,--s-face .5s ease,--s-lo .5s ease,--s-hi .5s ease,--s-rim .5s ease,--s-ink .5s ease,--s-ink-2 .5s ease,--s-label .5s ease,--s-accent-ink .5s ease,transform .28s ease}}',
    '@media screen{:host([data-look=neon]){--up1:inset 0 0 0 1px rgb(79 216 208 / .48);--up2:inset 0 0 0 1.5px rgb(79 216 208 / .6),0 0 14px rgb(79 216 208 / .14);--up4:inset 0 0 0 1.5px rgb(79 216 208 / .65),0 0 24px rgb(85 240 160 / .18);--in1:inset 0 0 0 1px rgb(79 216 208 / .34);--in2:inset 0 0 0 1px rgb(79 216 208 / .34);--edge:0 0 #0000;--knob:inset 0 0 0 1.5px rgb(79 216 208 / .8);--mono:ui-monospace,SFMono-Regular,Menlo,"Cascadia Mono",Consolas,monospace}:host([data-look=neon]) :is(.tb,.mt,.pill,.said,dialog nav a,dialog .act){border-radius:8px}:host([data-look=neon]) dialog{border-radius:14px;box-shadow:inset 0 0 0 1.5px rgb(79 216 208 / .6),0 24px 60px rgb(0 0 0 / .6)}:host([data-look=neon]) .bar .seg{box-shadow:none}:host([data-look=neon]) .glide{display:none}:host([data-look=neon]) .bar .seg>*{padding:0 9px;background:none;font-family:var(--mono);letter-spacing:-.04em}:host([data-look=neon]) .bar .seg>:not(.glide)::before{content:"["}:host([data-look=neon]) .bar .seg>:not(.glide)::after{content:"]"}:host([data-look=neon]) .bar .seg>[aria-current]{color:#55f0a0}:host([data-look=neon]) .ct{border-radius:16px;background:linear-gradient(#55f0a0,#55f0a0) 0 0/34px 3px,linear-gradient(#55f0a0,#55f0a0) 0 0/3px 34px,linear-gradient(#55f0a0,#55f0a0) 100% 100%/34px 3px,linear-gradient(#55f0a0,#55f0a0) 100% 100%/3px 34px,#081318;background-repeat:no-repeat}:host([data-look=neon]) h2{color:#55f0a0;font-family:var(--mono);letter-spacing:-.05em}@media(min-width:801px){:host([data-look=neon]:not(.slim)) .name::before{content:">_ ";font-family:var(--mono);color:#55f0a0;letter-spacing:-.1em}}}',
    '*{box-sizing:border-box}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;cursor:pointer}p,h2{margin:0}[hidden]{display:none!important}a,button{-webkit-tap-highlight-color:transparent}',
    'a:focus-visible,button:focus-visible{outline:3px solid var(--s-accent-ink);outline-offset:3px;border-radius:999px}',
    '.wrap{width:min(1240px,calc(100% - 96px));margin-inline:auto}@media(max-width:1000px){.wrap{width:calc(100% - 56px)}}@media(max-width:700px){.wrap{width:calc(100% - 36px)}}',
    '.disc{display:grid;place-items:center;flex:none;width:50px;height:50px;padding:0;border:0;border-radius:50%;background:var(--s-bg);color:var(--s-ink);box-shadow:var(--up2),var(--edge);transition:box-shadow .22s var(--ease),color .2s ease}.disc:hover{color:var(--s-accent-ink)}.disc:active{box-shadow:var(--in2)}',
    '@media(prefers-contrast:more){.disc,.pill,.seg,.switch,.mt,.ct{border:1px solid var(--s-ink-2)!important}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}'
  ].join('');
  var BAR = [
    ':host{position:sticky;top:0;z-index:900;display:block;background:var(--s-bg)}:host(.is-away){transform:translateY(calc(-100% - 26px))}:host(:not(.slim))::after{content:"";position:absolute;top:100%;left:0;right:0;height:24px;background:linear-gradient(var(--s-bg),transparent);pointer-events:none}',
    '.bar{display:flex;align-items:center;min-height:92px;gap:24px}@media(max-width:1000px){.bar{min-height:78px;gap:14px}}',
    '.trail,.rest{display:flex;align-items:center;gap:10px}.trail{flex:none;margin-right:auto}.tb{display:inline-flex;align-items:center;justify-content:center;flex:none;min-height:48px;padding:0 20px;border-radius:999px;background:var(--s-bg);box-shadow:var(--up2),var(--edge);color:var(--s-ink);font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.2;white-space:nowrap;transition:box-shadow .22s var(--ease),color .2s ease,transform .22s var(--ease)}.tb:hover,.tb[aria-current]{color:var(--s-accent-ink)}.tb[aria-current]{box-shadow:var(--in1)}.tb:active{box-shadow:var(--in2);transform:scale(.985)}',
    '.name{font-size:23px;font-weight:700;letter-spacing:-.06em;line-height:1;color:var(--s-ink)}.name span{color:var(--s-accent-ink)}.chev{flex:none;width:15px;height:15px;color:var(--s-label)}.leaf{flex:0 1 auto;min-width:0;max-width:260px}.leaf span{padding-block:2px;overflow:hidden;text-overflow:ellipsis}',
    '@media(max-width:1000px){.trail{flex:0 1 auto;min-width:0}.rest{min-width:0}.tb{min-height:44px;padding:0 18px}}@media(max-width:800px){.bar{flex-wrap:wrap;gap:12px 14px;padding-block:14px 8px}.trail{display:contents}.root{margin-right:auto}.rest{order:5;width:100%;gap:9px}.rest>.chev:first-child{display:none}.rest .tb{min-height:42px;padding:0 14px;font-size:15.5px}.rest .leaf{white-space:normal;line-height:1.12}}',
    '.seg{position:relative;display:flex;align-items:center;padding:5px;border-radius:999px;box-shadow:var(--in1)}.seg>a,.seg>button{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 17px;border:0;border-radius:999px;background:none;color:var(--s-label);font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.2;white-space:nowrap;transition:color .25s ease}.seg>a:hover,.seg>button:hover,.seg>[aria-current]{color:var(--s-ink)}',
    '.glide{position:absolute;z-index:0;top:5px;left:0;height:40px;width:0;border-radius:999px;background:var(--s-face);box-shadow:var(--knob),var(--edge);opacity:0;transition:transform .42s var(--ease),width .42s var(--ease),opacity .25s ease;pointer-events:none}',
    '.switch{--k:30px;--g:2px;--p:4px;--d:24px;position:relative;display:inline-flex;flex:none;gap:var(--g);padding:var(--p);border-radius:999px;background:var(--s-bg);box-shadow:var(--in1)}.switch button{position:relative;z-index:1;display:grid;place-items:center;width:var(--k);height:var(--k);padding:0;border:0;border-radius:50%;background:none;color:var(--s-label);transition:color .25s ease}.switch button::before{content:"";position:absolute;inset:-8px calc(var(--g) / -2)}.switch svg{width:17px;height:17px}.switch button:hover{color:var(--s-ink)}.switch [aria-pressed=true]{color:var(--s-accent)}.switch .bolt,.switch .bolt:hover{color:#04140d}.bolt i{display:grid;place-items:center;width:var(--d);height:var(--d);border-radius:50%;background:#55f0a0;box-shadow:inset 0 0 0 1px rgb(0 90 50 / .45);transition:transform .3s var(--ease),box-shadow .3s ease}.bolt svg{width:14px;height:14px}.bolt[aria-pressed=true] i{transform:scale(1.12);box-shadow:0 0 0 2px var(--s-bg),0 0 0 4px #55f0a0,0 0 20px 4px rgb(85 240 160 / .65)}.bolt[aria-pressed=true] svg{fill:currentColor}.knob{position:absolute;top:var(--p);left:var(--p);width:var(--k);height:var(--k);border-radius:50%;background:var(--s-face);box-shadow:var(--knob);transition:transform .45s var(--ease),opacity .25s ease}:host(:not([data-theme=light])) .knob{transform:translateX(calc(var(--k) + var(--g)))}:host([data-look=neon]) .knob{opacity:0}@media(max-width:1000px){.switch{--k:44px;--g:4px;--p:3px;--d:30px}.switch button::before{inset:-3px calc(var(--g) / -2)}.switch svg{width:20px;height:20px}.bolt svg{width:17px;height:17px}}@media(max-width:380px){.switch{--k:40px;--g:3px}}',
    '.mt{display:none;align-items:center;gap:10px;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:var(--s-bg);box-shadow:var(--up2),var(--edge);font-size:16px;font-weight:600;white-space:nowrap}.mt:active{box-shadow:var(--in2)}@media(max-width:1000px){.bar .seg{display:none}.mt{display:inline-flex}}.tight .seg{display:none}.tight .mt{display:inline-flex}@media(max-width:480px){.bar{gap:12px}.mt{width:44px;padding:0;justify-content:center;gap:0;font-size:0}}.mt i{font-style:normal;font-size:15px}@media(max-width:480px){.mt i{font-size:18px}}',
    '@media(max-width:380px){.bar{gap:11px 8px}.name{font-size:21px}.rest{gap:6px}.rest .tb{padding:0 13px;font-size:15px}}@media(max-width:350px){.switch{--k:34px;--g:2px;--p:2px;--d:24px}.rest{gap:4px}.rest .tb{padding:0 10px;font-size:14px}.rest .chev{width:12px}.slim .rest.rest{gap:3px}.slim .trail .root{padding:0 7px}.slim .rest .tb{padding:0 7px;font-size:13px}.slim .rest.rest>.chev{width:8px}}dialog{width:calc(100% - 36px);max-width:480px;padding:24px;border:0;border-radius:34px;background:var(--s-bg);color:var(--s-ink);box-shadow:0 24px 60px rgb(0 0 0 / .28),inset 1px 1px 1px var(--s-hi)}dialog::backdrop{background:rgb(20 20 24 / .55);backdrop-filter:blur(9px)}.dt{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;padding-left:8px;font-size:16px;color:var(--s-label)}.dt .disc{font-size:26px;line-height:1}',
    'dialog nav{display:grid;gap:14px}dialog nav a,dialog .act{display:flex;align-items:center;min-height:58px;padding:0 26px;border:0;border-radius:999px;background:var(--s-bg);box-shadow:var(--up1),var(--edge);font-size:21px;font-weight:700;letter-spacing:-.03em;text-align:left}dialog nav a:active,dialog nav a[aria-current],dialog .act:active{box-shadow:var(--in2);color:var(--s-accent-ink)}',
    ':host(.slim){position:relative;z-index:50}.slim .bar{min-height:56px;gap:6px 18px;padding-block:0;flex-wrap:wrap;font-size:14px;color:var(--s-ink-2)}.slim .trail{display:flex;gap:7px}.slim .rest{order:0;width:auto;gap:7px}.slim .root{margin:0}.slim .tb,.slim .seg a{min-height:36px;padding:0 14px;font-size:14px;box-shadow:var(--up1),var(--edge)}.slim .tb[aria-current]{box-shadow:var(--in1)}.slim .name{font-size:18px}.slim .rest>.chev{display:block;width:12px;height:12px}.slim .seg{display:flex;box-shadow:none;padding:0}.slim .seg a{color:var(--s-ink);background:var(--s-bg)}.slim .mt,.slim .glide{display:none}@media(min-width:1001px){.slim .switch{--k:25px;--p:3px;--d:19px}.slim .switch svg{width:14px;height:14px}.slim .bolt svg{width:12px;height:12px}}@media(max-width:640px){.slim .tb{padding:0 12px;font-size:13.5px}.slim .name{font-size:17px}.slim .bar{gap:9px 14px;padding-block:10px 9px}.slim .trail{width:100%}.slim .seg{display:none}.slim .say{flex:1;font-size:13px;line-height:1.4}}@media(max-width:380px){.slim .tb{padding:0 10px;font-size:13px}.slim .trail,.slim .rest{gap:4px}}@media print{:host{display:none}}'
  ].join('');
  var FOOT = [
    ':host{display:block;position:sticky;top:100vh;z-index:60}footer{padding-top:44px}',
    '.ct{display:flex;align-items:center;justify-content:space-between;gap:24px 40px;padding:38px 44px;border-radius:44px;background:var(--s-bg);box-shadow:var(--up4)}.main{flex:1 1 320px;min-width:0}h2{font-size:30px;line-height:1.06;font-weight:700;letter-spacing:-.045em}.main p{margin-top:8px;font-size:16.5px;line-height:1.5;text-wrap:balance;color:var(--s-ink-2)}',
    '.row{display:flex;flex-wrap:wrap;align-items:center;gap:18px 22px;flex:none}.icons{display:flex;gap:16px}.pill{position:relative;display:flex;align-items:center;gap:6px;min-height:60px;padding:0 8px 0 22px;border-radius:999px;box-shadow:var(--in2)}.pill a{display:inline-flex;align-items:center;gap:12px;min-height:44px;font-size:17px;font-weight:600;letter-spacing:-.01em}.pill a svg{color:var(--s-label)}.pill a:hover{color:var(--s-accent-ink)}',
    '.pill .disc{position:relative;width:44px;height:44px;margin-left:10px;background:var(--s-face);box-shadow:var(--up1),var(--edge)}.pill .disc:active{box-shadow:var(--in1)}.pill .disc>svg:first-child{width:18px;height:18px;transition:opacity .2s ease}.ring,.tick{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--s-accent);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:0}.ring{transform:rotate(-90deg);stroke-dasharray:100;stroke-dashoffset:100}.tick{stroke-dasharray:24;stroke-dashoffset:24}.done>svg:first-child{opacity:0}.done .ring,.done .tick{opacity:1;stroke-dashoffset:0}@media(prefers-reduced-motion:no-preference){.done .ring{transition:stroke-dashoffset .55s ease}.done .tick{transition:stroke-dashoffset .28s ease .45s}}',
    '.said{position:absolute;inset:6px 66px 6px 12px;display:flex;align-items:center;padding-left:12px;border-radius:999px;font-size:17px;font-weight:600;pointer-events:none}.said:not(:empty){background:var(--s-bg)}',
    '.fine{display:flex;flex-wrap:wrap;gap:4px 24px;padding:34px 90px 30px 0;font-size:15px;line-height:1.5;color:var(--s-label)}.fine a{display:inline-block;padding-block:3px;text-decoration:underline;text-decoration-color:var(--s-off);text-underline-offset:4px}.fine a:hover{color:var(--s-accent-ink)}',
    '@media(max-width:1120px){.ct{flex-direction:column;align-items:flex-start}.main{flex:none}}@media(max-width:700px){footer{padding-top:28px}.ct{padding:26px 22px 28px;border-radius:34px}h2{font-size:27px}.row,.pill{width:100%}.pill a{flex:1}.icons{width:100%;justify-content:space-between}.fine{padding:26px 80px 26px 4px}}@media(max-width:380px){.pill{padding-left:16px}.pill a{gap:8px;font-size:16px}}@media print{:host{display:none}}'
  ].join('');
  var ICONS = /*ICONS*/{"email": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"4.5\" width=\"19\" height=\"15\" rx=\"2\"/><path d=\"M3 6.5l9 6.5 9-6.5\"/></svg>", "copy": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"8.5\" y=\"8.5\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3\"/></svg>", "resume": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 2.5h9l5 5v14H5z\"/><path d=\"M14 2.5v5h5M8.5 13h7M8.5 17h5\"/></svg>", "linkedin": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z\"/></svg>", "github": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>", "kaggle": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.285.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358\"/></svg>"}/*END*/;

  if (!document.querySelector('link[href*="assets/fonts.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'fonts.css'; document.head.appendChild(l); }
  // the kit, if the page has not loaded it itself, and the one button we want clicked (class "main-action")
  if (!document.querySelector('link[href*="assets/soft.css"]')) { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = BASE + 'soft.css'; document.head.insertBefore(k, document.head.querySelector('link[rel=stylesheet],style')); }
  var act = document.createElement('style'); act.textContent = (site.slim ? '' : 'html{scroll-padding-top:110px}@media(max-width:800px){html{scroll-padding-top:146px}}') + 'body{min-height:100vh}.main-action,.main-action:visited{background:var(--s-act,#ff5a36)!important;border-color:transparent!important;color:var(--s-act-ink,#1f0a04)!important;box-shadow:var(--s-up-2),inset 1.5px 1.5px 2px rgb(255 255 255 / .38),inset -2px -2px 5px rgb(0 0 0 / .16)!important}.main-action:hover{filter:brightness(1.05)}.main-action:active{box-shadow:inset 4px 4px 9px rgb(0 0 0 / .32),inset -3px -3px 7px rgb(255 255 255 / .25)!important}'; document.head.appendChild(act);
  if (window.self !== window.top) return; // shown inside another page of ours: no second bar
  function make(tag, html) { var h = document.createElement(tag); h.attachShadow({ mode: 'open' }).innerHTML = html; return h; }
  function store(v) { try { if (v) localStorage.setItem(KEY, v); else return localStorage.getItem(KEY); } catch (e) {} }

  var bar = make('sameer-bar', '<style>' + CSS + BAR + '</style><div' + (site.slim ? ' class="slim"' : '') + '><header class="bar wrap">' + trail + (site.say ? '<span class="say">' + esc(site.say) + '</span>' : '') + '<nav class="seg" aria-label="' + esc(site.name) + '"><span class="glide" aria-hidden="true"></span>' + links + '</nav>' +
    (site.fixed ? '' : '<div class="switch" id="th" role="group" aria-label="Theme"><span class="knob"></span><button type="button" data-pick="light" aria-pressed="false" aria-label="Light theme" title="Light"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v1.8m0 15.2v1.8M2.6 12h1.8m15.2 0h1.8M5.3 5.3l1.3 1.3m10.8 10.8 1.3 1.3M5.3 18.7l1.3-1.3M17.4 6.6l1.3-1.3"/></svg></button><button type="button" data-pick="dark" aria-pressed="false" aria-label="Dark theme" title="Dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z"/></svg></button><button type="button" data-pick="neon" class="bolt" aria-pressed="false" aria-label="Neon theme" title="Neon"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 2.8 5 13.6h6.2l-.9 7.6L19 10.2h-6.4z"/></svg></i></button></div>') +
    '<button class="mt" type="button" aria-haspopup="dialog" aria-expanded="false">Menu <i aria-hidden="true">☰</i></button></header><dialog aria-label="Navigation"><div class="dt"><span>' + esc(site.name) + '</span><button class="disc" id="x" type="button" aria-label="Close menu">×</button></div><nav aria-label="Mobile navigation">' + links + '</nav></dialog></div>');
  if (site.slim) bar.className = 'slim';
  me.parentNode.insertBefore(bar, me);
  var $ = function (q) { return bar.shadowRoot.querySelector(q); }, foot;

  function theme() { return site.fixed || (root.dataset.theme === 'light' ? 'light' : 'dark'); }
  // light and dark: the browser decides until somebody chooses. Neon: dark plus data-look, only by hand and only for this visit; same rules in assets/app.js
  function neon() { return root.dataset.look === 'neon'; }
  function paint() {
    if (neon() && root.dataset.theme !== 'dark') { root.dataset.theme = 'dark'; return; } // a site's own script put its saved theme back
    var t = theme(), n = neon(), m = document.querySelector('meta[name="theme-color"]');
    [bar, foot].forEach(function (h) { if (h) { h.dataset.theme = t; if (n) h.dataset.look = 'neon'; else delete h.dataset.look; } });
    if (m && (n || m.dataset.neon)) { m.content = n ? '#070d12' : t === 'dark' ? '#1b1c21' : '#e7e5e1'; m.dataset.neon = n ? 1 : ''; }
    bar.shadowRoot.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pick === (n ? 'neon' : t))); });
  }
  function set(t) { if (theme() !== t) { if (site.themeBtn) document.getElementById(site.themeBtn).click(); else root.dataset.theme = t; } }
  function pick(t) {
    var was = store();
    try { if (t === 'neon') sessionStorage.setItem('sameer-neon', '1'); else sessionStorage.removeItem('sameer-neon'); } catch (e) {}
    if (t !== 'neon') { if (!neon()) fade(); delete root.dataset.look; set(t); store(t); return; }
    if (neon()) return;
    function on() { root.classList.add('neon-on'); set('dark'); root.dataset.look = 'neon'; try { if (was) store(was); else localStorage.removeItem(KEY); } catch (e) {} setTimeout(function () { root.classList.remove('neon-on'); }, 700); }
    var css = document.getElementById('neon-css'); if (css) { on(); return; }
    css = document.createElement('link'); css.id = 'neon-css'; css.rel = 'stylesheet'; css.href = me.src.replace('frame.js', 'neon.css'); css.onload = on; document.head.appendChild(css);
  }
  function fade() { // light and dark melt into each other, only while the switch is being used
    root.classList.add('s-fade'); bar.classList.add('fade'); if (foot) foot.classList.add('fade');
    setTimeout(function () { root.classList.remove('s-fade'); bar.classList.remove('fade'); if (foot) foot.classList.remove('fade'); }, 700);
  }
  paint(); new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-look'] });
  if ($('#th')) $('#th').addEventListener('click', function (e) { var b = e.target.closest('[data-pick]'); if (b) pick(b.dataset.pick); });

  var dlg = $('dialog'), mt = $('.mt');
  mt.addEventListener('click', function () { dlg.showModal(); mt.setAttribute('aria-expanded', 'true'); });
  dlg.addEventListener('close', function () { mt.setAttribute('aria-expanded', 'false'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('a,.act,#x')) dlg.close(); });
  matchMedia('(min-width:1001px)').addEventListener('change', function (e) { if (e.matches && dlg.open) dlg.close(); });

  // the raised pill of the menu sits on the page you are on, or on the part you are reading, and visits the word under the mouse
  var seg = $('.bar .seg'), glide = $('.glide');
  function go(to) {
    if (!to || !to.offsetWidth) { glide.style.opacity = 0; return; }
    var first = glide.style.opacity !== '1'; if (first) glide.style.transition = 'none';
    glide.style.width = to.offsetWidth + 'px'; glide.style.transform = 'translateX(' + to.offsetLeft + 'px)';
    if (first) { void glide.offsetWidth; glide.style.transition = ''; } glide.style.opacity = 1;
  }
  var head = $('.bar');
  function fit() { head.classList.remove('tight'); if (!site.slim && innerWidth > 1000 && ($('.switch') || seg).getBoundingClientRect().right > head.getBoundingClientRect().right + 1) head.classList.add('tight'); } // no room beside the trail: the menu folds into its button
  function rest() { fit(); go(seg.querySelector('[aria-current]')); }
  var parts = [].slice.call(bar.shadowRoot.querySelectorAll('.bar .seg a')).filter(function (a) { return a.hash.length > 1 && path(a.getAttribute('href').split('#')[0]) === here; });
  function reading() {
    var now = null; if (!parts.length) return;
    parts.forEach(function (a) { var t = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (t && t.getBoundingClientRect().top <= innerHeight * .38) now = a; });
    parts.forEach(function (a) { if (a === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (!seg.matches(':hover')) go(seg.querySelector('[aria-current]'));
  }
  if (!site.slim) {
    if (matchMedia('(hover:hover)').matches) { seg.addEventListener('mouseover', function (e) { var t = e.target.closest('a,button'); if (t) go(t); }); seg.addEventListener('mouseleave', rest); }
    addEventListener('scroll', function () { requestAnimationFrame(reading); }, { passive: true }); addEventListener('resize', rest); addEventListener('load', function () { reading(); rest(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rest); rest();
  }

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
    foot = make('sameer-foot', '<style>' + CSS + FOOT + '</style><footer><div class="wrap"><div class="ct"><div class="main"><h2>Let\'s talk product.</h2><p>Open to Product Owner and Product Manager roles in lending and fintech.</p></div><div class="row"><div class="pill"><a href="mailto:samsm@outlook.in">' + I.email + 'samsm@outlook.in</a><button class="disc" type="button" aria-label="Copy email address" title="Copy email address">' + I.copy + '<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/></svg><svg class="tick" viewBox="0 0 44 44" aria-hidden="true"><path pathLength="24" d="M14.5 22.8l5 5 10-10.6"/></svg></button><span class="said" role="status"></span></div><nav class="icons" aria-label="Profiles and resume">' +
      [['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/sameersm'], ['github', 'GitHub', 'https://github.com/cercit'], ['kaggle', 'Kaggle', 'https://www.kaggle.com/cercit'], ['resume', 'Resume (PDF)', ORIGIN + 'assets/Resume_Sameer_Mittimani_PM.pdf']].map(function (x) { return '<a class="disc" href="' + x[2] + '" aria-label="' + x[1] + '" title="' + x[1] + '">' + I[x[0]] + '</a>'; }).join('') +
      '</nav></div></div></div><div class="end"><p class="wrap fine"><span>Sameer Shreenivas Mittimani, Chennai</span><a href="' + ORIGIN + 'about.html">More about me</a><a href="' + ORIGIN + 'analytics/#privacy">Privacy</a>' + (site.note ? '<span>' + esc(site.note) + '</span>' : '') + '</p></div></footer>');
    if (site.lift) foot.style.paddingBottom = innerWidth < site.lift ? '64px' : ''; // room for the app's own bottom menu
    if (key === 'coins-story') foot.style.zIndex = 1001; // over the story's arrows
    foot.id = 'contact'; document.body.appendChild(foot); paint();
    var said = foot.shadowRoot.querySelector('.said');
    var cp = foot.shadowRoot.querySelector('.pill button');
    cp.addEventListener('click', function () {
      var tell = function (t) { said.textContent = t; setTimeout(function () { said.textContent = ''; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText('samsm@outlook.in').then(function () { cp.classList.add('done'); setTimeout(function () { cp.classList.remove('done'); }, 2200); tell('Email copied'); }, function () { tell('Please copy it by hand'); }); else tell('Please copy it by hand');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', end); else end();
})();
