// "Chat with Sameer": floating button + iMessage-style chat window on every page.
// Talks to the ask-sameer Supabase Edge Function. No preloaded questions.
// It lives in a shadow root, so the styles of the site it sits on (15 different sites) can't change how it looks,
// and its own styles can't leak out. Keep every style in the css string below.
(function () {
  var URL_ = 'https://brliajwgrhsnbgxaucsu.supabase.co/functions/v1/ask-sameer';
  if (document.getElementById('cws-host')) return;
  var me = document.currentScript && document.currentScript.src;
  var PHOTO = me ? me.replace(/ask\.js.*$/, 'images/chat-avatar.jpg') : 'assets/images/chat-avatar.jpg';

  var BASE = PHOTO.replace(/images\/chat-avatar\.jpg$/, '');
  // The chat brings its own font: a sub-site may not have DM Sans.
  try { new FontFace('DM Sans Chat', 'url("' + new URL(BASE + 'fonts/font-1.woff2', location.href).href + '") format("woff2")', { weight: '400 700' }).load().then(function (f) { document.fonts.add(f); }, function () {}); } catch (e) {}

  var css = '' +
    ':host{all:initial!important}*{box-sizing:border-box}button,textarea{margin:0;letter-spacing:normal;text-transform:none}svg{display:block;flex:none}img{max-width:none}' +
    '.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '#cws-btn{position:fixed;right:22px;bottom:22px;z-index:90;display:flex;align-items:center;gap:10px;padding:8px 20px 8px 8px;border:0;border-radius:999px;background:#0a84ff;color:#fff;font:600 17px/1.2 "DM Sans Chat","DM Sans",Arial,sans-serif;box-shadow:0 10px 30px #0006;cursor:pointer;transition:transform .2s}' +
    '#cws-btn:hover{transform:translateY(-2px)}#cws-btn img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:center;border:2px solid #fff}' +
    '#cws-btn[aria-expanded=true]{display:none}' +
    '@media (min-width:521px){#cws-btn .cws-btn-t{max-width:170px;overflow:hidden;white-space:nowrap;transition:max-width .25s}#cws-btn.cws-small:not(:hover):not(:focus-visible){padding:8px;gap:0}#cws-btn.cws-small:not(:hover):not(:focus-visible) .cws-btn-t{max-width:0}}' +
    '#cws{--cws-bg:#000;--cws-head:rgba(28,28,30,.94);--cws-ink:#f5f5f7;--cws-muted:#98989f;--cws-line:#2c2c2e;--cws-them:#26252a;--cws-field:#1c1c1e;--cws-glass:rgba(255,255,255,.1);--cws-pill:rgba(70,70,74,.85);' +
      'position:fixed;right:22px;bottom:22px;z-index:2147483000;width:420px;height:min(660px,calc(100vh - 44px));display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--cws-bg);color:var(--cws-ink);box-shadow:0 24px 70px #0008;border:1px solid var(--cws-line);font-size:18px;line-height:1.65;text-align:left;font-family:"DM Sans Chat","DM Sans",Arial,sans-serif}' +
    '#cws.cws-light{--cws-bg:#fff;--cws-head:rgba(246,246,246,.96);--cws-ink:#111;--cws-muted:#6e6e73;--cws-line:#e0e0e4;--cws-them:#e9e9eb;--cws-field:#fff;--cws-glass:rgba(0,0,0,.06);--cws-pill:rgba(232,232,236,.95)}' +
    '#cws[hidden]{display:none}' +
    '#cws.cws-full{right:0;bottom:0;width:100%;height:100%;border-radius:0;border:0}' +
    '#cws.cws-full .cws-log,#cws.cws-full .cws-form{width:min(820px,100%);margin-inline:auto}' +
    '#cws{position:fixed}#cws>.cws-card{border-radius:inherit}' +
    '.cws-top{position:relative;display:flex;justify-content:space-between;align-items:flex-start;padding:14px 14px 12px;background:var(--cws-head);border-bottom:1px solid var(--cws-line)}' +
    '.cws-ic{width:44px;height:44px;border:0;border-radius:50%;background:var(--cws-glass);color:var(--cws-ink);display:grid;place-items:center;cursor:pointer;flex:none}.cws-ic:hover{filter:brightness(1.25)}' +
    '.cws-id{display:flex;flex-direction:column;align-items:center;background:none;border:0;padding:0;color:var(--cws-ink);cursor:pointer;font:inherit}' +
    '.cws-id img{width:68px;height:68px;border-radius:50%;object-fit:cover;object-position:center}' +
    '.cws-pill{margin-top:-10px;display:inline-flex;align-items:center;gap:4px;padding:5px 14px;border-radius:999px;background:var(--cws-pill);backdrop-filter:blur(10px);font-size:17px;font-weight:700;position:relative}' +
    '.cws-pill i{font-style:normal;color:var(--cws-muted);font-weight:400}' +
    '.cws-card{position:absolute;inset:0;z-index:2;background:var(--cws-bg);overflow-y:auto;padding:16px 18px 24px;display:flex;flex-direction:column;align-items:center}' +
    '.cws-card[hidden]{display:none}.cws-card .cws-ic{align-self:flex-start}' +
    '.cws-card img{width:120px;height:120px;border-radius:50%;object-fit:cover;object-position:center;margin-top:-20px}' +
    '.cws-card h3{font-size:30px;font-weight:700;margin:14px 0 18px;letter-spacing:-.02em}' +
    '.cws-acts{display:flex;gap:14px;margin-bottom:22px}.cws-acts a{width:58px;height:58px;border-radius:50%;background:var(--cws-glass);color:var(--cws-ink);display:grid;place-items:center}' +
    '.cws-rows{width:100%;background:var(--cws-them);border-radius:18px;overflow:hidden}' +
    '.cws-rows a{display:block;padding:12px 18px;color:var(--cws-ink);text-decoration:none;border-bottom:1px solid var(--cws-line)}.cws-rows a:last-child{border:0}' +
    '.cws-rows small{display:block;font-size:13px;color:var(--cws-muted)}.cws-rows span{display:block;font-size:17px;word-break:break-all}' +
    '.cws-log{flex:1;overflow-y:auto;padding:18px 14px 8px;display:flex;flex-direction:column;gap:4px;overscroll-behavior:contain}' +
    '.cws-m{max-width:80%;padding:10px 15px;border-radius:20px;font-size:17px;line-height:1.45;word-wrap:break-word}' +
    '.cws-hi{align-self:center;max-width:92%;margin:0 0 14px;text-align:center;font-size:14px;line-height:1.45;color:var(--cws-muted)}' +
    '.cws-m p{margin:0}.cws-m p+p{margin-top:10px}' +
    '.cws-you{align-self:flex-end;background:#0b5cad;color:#fff;border-bottom-right-radius:6px}' +
    '.cws-tk{display:inline-flex;vertical-align:-1px;margin-left:8px;color:rgba(255,255,255,.55)}.cws-tk.cws-read{color:#7fd4ff}.cws-tk.cws-fail{color:#ff8a80}' +
    '.cws-err{align-self:flex-end;font-size:12px;color:#ff6b60;padding:2px 4px 0}' +
    '.cws-links{align-self:flex-start;display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 4px}.cws-link{font:inherit;font-size:13px;color:var(--cws-ink);background:var(--cws-glass);border-radius:14px;padding:5px 11px;text-decoration:none}.cws-link:hover{filter:brightness(1.25)}.cws-inl{color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:600}' +
    '.cws-me{align-self:flex-start;background:var(--cws-them);color:var(--cws-ink);border-bottom-left-radius:6px}' +
    '.cws-you+.cws-me,.cws-me+.cws-you,.cws-err+.cws-you{margin-top:10px}' +
    '.cws-dots{display:flex;align-items:center;gap:5px;padding:12px 16px;min-height:20px}.cws-dots span{font-size:15px;color:var(--cws-muted);white-space:nowrap;animation:cws-in .35s ease-out}.cws-dots span:not(:empty){margin-left:6px}@keyframes cws-in{from{opacity:0;transform:translateY(4px)}}.cws-dots i{width:8px;height:8px;border-radius:50%;background:var(--cws-muted);animation:cws-b 1.2s infinite}.cws-dots i:nth-child(2){animation-delay:.15s}.cws-dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes cws-b{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}' +
    '.cws-tools{display:flex;justify-content:center;gap:18px;padding:6px 12px 0;border-top:1px solid var(--cws-line)}.cws-tools[hidden]{display:none}' +
    '.cws-tools button{font:inherit;font-size:13px;color:var(--cws-muted);background:none;border:0;padding:4px 2px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}.cws-tools button:hover{color:var(--cws-ink)}' +
    '.cws-tools+.cws-form{border-top:0}' +
    '.cws-rate{align-self:flex-start;display:flex;gap:8px;margin:2px 0 6px}.cws-rate button{font:inherit;font-size:15px;color:var(--cws-ink);background:var(--cws-glass);border:1px solid var(--cws-line);border-radius:16px;padding:6px 14px;cursor:pointer}.cws-rate button:hover:not(:disabled){filter:brightness(1.25)}.cws-rate button:disabled{opacity:.45;cursor:default}.cws-rate button.cws-on{opacity:1;border-color:#0a84ff}' +
    '.cws-form{display:flex;align-items:flex-end;gap:8px;padding:10px 12px 14px;border-top:1px solid var(--cws-line);box-sizing:border-box}' +
    '.cws-form textarea{flex:1;resize:none;max-height:120px;min-height:40px;padding:9px 16px;border:1px solid var(--cws-line);border-radius:20px;background:var(--cws-field);color:var(--cws-ink);font-size:17px;line-height:1.35;font-family:inherit;outline:none;overflow:hidden}' +
    '.cws-form textarea:focus{border-color:#0a84ff}' +
    '.cws-send{width:38px;height:38px;flex:none;border:0;border-radius:50%;background:#0a84ff;color:#fff;display:grid;place-items:center;cursor:pointer}.cws-send:disabled{opacity:.4;cursor:default}' +
    '@media (max-width:520px){#cws{right:0;bottom:0;width:100%;height:100%;border-radius:0;border:0}#cws-btn{right:14px;bottom:14px;padding:6px;gap:0}#cws-btn .cws-btn-t{display:none}.cws-full-btn{visibility:hidden}}';
  var host = document.createElement('div'); host.id = 'cws-host';
  var root = host.attachShadow({ mode: 'open' });
  var st = document.createElement('style'); st.textContent = css; root.appendChild(st);

  var ICON_X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_FULL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  var ICON_SMALL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/></svg>';
  var ICON_BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_MAIL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.3V17h16V7.3l-8 5.4-8-5.4zM5.6 7l6.4 4.3L18.4 7H5.6z"/></svg>';
  var ICON_IN = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6v5.4h-4v-4.8c0-1.2 0-2.7-1.6-2.7s-1.9 1.3-1.9 2.6v4.9h-4v-11z"/></svg>';
  var ICON_GH = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>';
  var ICON_WEB = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
  var LINKS = [
    ['email', 'samsm@outlook.in', 'mailto:samsm@outlook.in'],
    ['website', 'samsm.vercel.app', 'https://samsm.vercel.app'],
    ['GitHub', 'github.com/cercit', 'https://github.com/cercit'],
    ['LinkedIn', 'linkedin.com/in/sameersm', 'https://www.linkedin.com/in/sameersm']
  ];
  var ICON_DL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var ICON_FB = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11v9H4v-9h3zm0 0l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/></svg>';
  var TICK2 ='<svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6.5l3.5 3.5L12 2.5M8 9.5l.5.5L16 2.5"/></svg>';

  var btn = document.createElement('button');
  btn.id = 'cws-btn'; btn.type = 'button';
  btn.setAttribute('aria-controls', 'cws'); btn.setAttribute('aria-label', 'Chat with Sameer'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<img src="' + PHOTO + '" alt="" width="38" height="38"><span class="cws-btn-t">Chat with Sameer</span>';
  // The full label greets the visitor, then shrinks to the photo so it stops covering the page. Hover or Tab brings it back.
  var small = function () { btn.classList.add('cws-small'); window.removeEventListener('scroll', small); };
  setTimeout(small, 5000); window.addEventListener('scroll', small, { passive: true });

  var box = document.createElement('section');
  box.id = 'cws'; box.hidden = true; box.setAttribute('aria-label', 'Chat with Sameer');
  box.innerHTML =
    '<div class="cws-top"><button class="cws-ic cws-x" type="button" aria-label="Close chat">' + ICON_X + '</button>' +
    '<button class="cws-id" type="button" aria-label="Contact details for Sameer"><img src="' + PHOTO + '" alt="" width="68" height="68"><span class="cws-pill">Sameer <i>&rsaquo;</i></span></button>' +
    '<button class="cws-ic cws-full-btn" type="button" aria-label="Full screen">' + ICON_FULL + '</button></div>' +
    '<div class="cws-card" hidden><button class="cws-ic cws-back" type="button" aria-label="Back to chat">' + ICON_BACK + '</button>' +
    '<img src="' + PHOTO + '" alt="Sameer Mittimani" width="120" height="120"><h3>Sameer Mittimani</h3>' +
    '<div class="cws-acts"><a href="mailto:samsm@outlook.in" aria-label="Email">' + ICON_MAIL + '</a><a href="https://www.linkedin.com/in/sameersm" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICON_IN + '</a><a href="https://github.com/cercit" target="_blank" rel="noopener" aria-label="GitHub">' + ICON_GH + '</a><a href="https://samsm.vercel.app" target="_blank" rel="noopener" aria-label="Website">' + ICON_WEB + '</a></div>' +
    '<div class="cws-rows">' + LINKS.map(function (l) { return '<a href="' + l[2] + '"' + (l[2].indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '') + '><small>' + l[0] + '</small><span>' + l[1] + '</span></a>'; }).join('') + '</div></div>' +
    '<div class="cws-log" aria-live="polite"><p class="cws-hi">You are chatting with an AI version of Sameer.<br>It answers from his public work and notes.</p><div class="cws-m cws-me cws-first"><p>Hi! Ask me about my work, my projects or my class notes.</p></div></div>' +
    '<div class="cws-tools" hidden><button type="button" class="cws-dl">' + ICON_DL + 'Download chat</button><button type="button" class="cws-fb">' + ICON_FB + 'Give feedback</button></div>' +
    '<form class="cws-form"><label class="sr-only" for="cws-q">Message</label><textarea id="cws-q" rows="1" maxlength="500" placeholder="Message"></textarea>' +
    '<button class="cws-send" type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>';

  root.appendChild(btn); root.appendChild(box); document.body.appendChild(host);

  var log = box.querySelector('.cws-log'), form = box.querySelector('form'),
      input = box.querySelector('textarea'), send = box.querySelector('.cws-send'),
      fullBtn = box.querySelector('.cws-full-btn');
  var history = [], busy = false, LIMIT = 25;
  var tools = box.querySelector('.cws-tools');
  // Every message with its time, kept only in this browser tab, for "Download chat".
  var transcript = [], rated = false, fb = null; // fb: {rating} while waiting for the typed feedback
  function used() { try { return +sessionStorage.getItem('cws-n') || 0; } catch (e) { return 0; } }
  function bump() { try { sessionStorage.setItem('cws-n', used() + 1); } catch (e) {} }
  // Chat-window id: the server counts 25 per window with it, so clearing the counter above doesn't reset the cap.
  function sid() {
    try { var v = sessionStorage.getItem('cws-sid'); if (!v) { v = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('cws-sid', v); } return v; }
    catch (e) { return ''; }
  }
  function lockIfDone() {
    if (used() < LIMIT) return false;
    input.disabled = true; send.disabled = true; input.placeholder = 'Chat limit reached';
    return true;
  }

  // On a phone the keyboard covers the page instead of shrinking it, so a full-height chat box ends up half
  // hidden. Keep the box exactly on the part of the screen that is visible.
  var TOUCH = window.matchMedia('(pointer:coarse)').matches, vv = window.visualViewport;
  function fit() {
    var on = vv && TOUCH && !box.hidden && vv.scale < 1.05 && (window.innerWidth <= 520 || box.classList.contains('cws-full'));
    box.style.top = on ? vv.offsetTop + 'px' : ''; box.style.bottom = on ? 'auto' : ''; box.style.height = on ? vv.height + 'px' : '';
  }
  if (vv) { vv.addEventListener('resize', function () { fit(); scroll(); }); vv.addEventListener('scroll', fit); }

  function setFull(on) {
    box.classList.toggle('cws-full', on);
    fullBtn.innerHTML = on ? ICON_SMALL : ICON_FULL;
    fullBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    fit();
  }
  // A light page gets a light chat. Read the page's real background, because each site does its themes differently.
  function pageIsLight() {
    var els = [document.body, document.documentElement];
    for (var i = 0; i < els.length; i++) {
      var c = (getComputedStyle(els[i]).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (c.length >= 3 && (c.length < 4 || c[3] > .5)) return (.299 * c[0] + .587 * c[1] + .114 * c[2]) > 140;
    }
    var t = document.documentElement.dataset.theme;
    return t ? t === 'light' : !getComputedStyle(document.body).backgroundImage.match(/gradient|url/);
  }
  function theme() { box.classList.toggle('cws-light', pageIsLight()); }
  new MutationObserver(function () { if (!box.hidden) setTimeout(theme, 300); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  function open() { theme(); box.hidden = false; fit(); btn.setAttribute('aria-expanded', 'true'); if (!lockIfDone()) input.focus(); }
  function close() { card.hidden = true; box.hidden = true; setFull(false); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  var card = box.querySelector('.cws-card');
  box.querySelector('.cws-id').addEventListener('click', function () { card.hidden = false; card.querySelector('.cws-back').focus(); });
  card.querySelector('.cws-back').addEventListener('click', function () { card.hidden = true; input.focus(); });
  btn.addEventListener('click', open);
  box.querySelector('.cws-x').addEventListener('click', close);
  fullBtn.addEventListener('click', function () { setFull(!box.classList.contains('cws-full')); scroll(); });
  function esc(e) { if (e.key === 'Escape' && !box.hidden) { if (!card.hidden) card.hidden = true; else close(); } }
  document.addEventListener('keydown', esc);
  // Typing in the chat must not set off the page's own keyboard shortcuts (search, slides, games).
  box.addEventListener('keydown', function (e) { esc(e); e.stopPropagation(); });

  function scroll() { log.scrollTop = log.scrollHeight; }
  function add(role, text) {
    var m = document.createElement('div');
    m.className = 'cws-m cws-' + role;
    String(text).split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement('p');
      if (role === 'me') linkify(p, para.trim()); else p.textContent = para.trim();
      m.appendChild(p);
    });
    log.appendChild(m); scroll();
    transcript.push({ who: role === 'you' ? 'Query' : 'Response', t: new Date(), text: String(text).trim() });
    tools.hidden = false;
    return m;
  }
  function stamp(d) {
    var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + ', ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  // Built in the browser from this tab's messages; nothing is fetched from the server.
  function download() {
    var now = new Date(), out = ['Chat with Sameer (samsm.vercel.app)', 'Downloaded <' + stamp(now) + '>', ''];
    transcript.forEach(function (m) { out.push(m.who + ' <' + stamp(m.t) + '> ' + m.text.replace(/\s*\n\s*/g, ' '), ''); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
    a.download = 'chat-with-sameer-' + stamp(now).replace(/[ ,:]+/g, '-') + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  // Feedback: thumbs up or down, then the visitor types a line, which is saved for the real me.
  function askRating() {
    if (fb) return;
    add('me', 'How would you rate this chat?');
    var row = document.createElement('div'); row.className = 'cws-rate';
    [['up', '👍 Good'], ['down', '👎 Not good']].forEach(function (r) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = r[1];
      b.addEventListener('click', function () {
        row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        b.classList.add('cws-on'); rated = true; fb = { rating: r[0] };
        transcript.push({ who: 'Query', t: new Date(), text: 'Rated: ' + (r[0] === 'up' ? 'thumbs up' : 'thumbs down') });
        add('me', "Please type your feedback, it'll help me improve. Or say skip.");
        if (!TOUCH) input.focus();
      });
      row.appendChild(b);
    });
    log.appendChild(row); scroll();
  }
  tools.querySelector('.cws-dl').addEventListener('click', download);
  tools.querySelector('.cws-fb').addEventListener('click', function () { if (!busy) askRating(); });
  // Any web address in an answer becomes a short link, never the full address: my site = "click here",
  // GitHub = "GitHub", anything else = its site name. Only http(s), so nothing else can be run from a link.
  function linkify(p, t) {
    var re = /(https?:\/\/[^\s<>"'`)\]]+|(?:samsm\.vercel\.app|github\.com\/cercit|cercit\.github\.io)(?:[\/#][^\s,;)<>"'`\]]*)?)/g, last = 0, mt;
    while ((mt = re.exec(t))) {
      var raw = mt[0].replace(/[.,;:!?]+$/, ''), url = /^https?:\/\//.test(raw) ? raw : 'https://' + raw, host;
      try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { continue; }
      p.appendChild(document.createTextNode(t.slice(last, mt.index)));
      var a = document.createElement('a');
      a.className = 'cws-inl'; a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = host === 'samsm.vercel.app' ? (/^\/?$/.test(new URL(url).pathname) ? 'my site' : 'click here') : host === 'github.com' ? 'GitHub' : host;
      p.appendChild(a);
      last = mt.index + raw.length; re.lastIndex = last;
    }
    p.appendChild(document.createTextNode(t.slice(last)));
  }
  function addLinks(links) {
    var ok = (links || []).filter(function (l) {
      return l && typeof l.url === 'string' && /^https:\/\/(samsm\.vercel\.app|github\.com\/cercit)(\/|$|#)/.test(l.url);
    }).slice(0, 3);
    if (!ok.length) return;
    var row = document.createElement('div'); row.className = 'cws-links';
    ok.forEach(function (l) {
      var a = document.createElement('a');
      a.className = 'cws-link'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Open ' + String(l.label || 'page') + ' \u2192';
      row.appendChild(a);
    });
    var last = transcript[transcript.length - 1];
    if (last && last.who === 'Response') last.text += ' (Links: ' + ok.map(function (l) { return String(l.label || 'page') + ' ' + l.url; }).join(', ') + ')';
    log.appendChild(row); scroll();
  }
  function status(el, state) {
    // grey double tick = sent; blue double tick = read (reply arrived); red ! = not delivered
    el.className = 'cws-tk' + (state === 'read' ? ' cws-read' : state === 'fail' ? ' cws-fail' : '');
    el.innerHTML = state === 'fail' ? '<b aria-hidden="true">!</b>' : TICK2;
    el.setAttribute('aria-label', state === 'read' ? 'Read' : state === 'fail' ? 'Not delivered' : 'Sent');
  }
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }

  // What the typing bubble says while the answer is on its way (often 20 to 50 seconds on the free models),
  // in milliseconds from Send. Short lines only, so each fits on one line even on a phone.
  var WAIT = [
    [800, 'Reading your question'],
    [3500, 'Searching my notes'],
    [8000, 'Found a few things'],
    [13000, 'Thinking it through'],
    [19000, 'Writing the answer'],
    [26000, 'Checking the links'],
    [34000, 'Still writing'],
    [43000, 'Nearly there'],
    [53000, 'Taking a bit longer'],
    [64000, 'Almost done']
  ];
  var pending = null; // a request in progress: {stage: 'reason'|'email', req: {...}, message, reason, miss}
  var EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
  var CANCEL = /^(no|nope|nah|skip|cancel|stop|never\s?mind|nothing|leave it|not now|no thanks?|forget it)\b/i;
  var QUESTION = /\?|^(what|how|why|who|whom|where|when|which|tell|show|explain|can|could|do|does|did|is|are|have|has)\b/i;
  var THANKS = /\b(thanks|thank\s?you|thx|thanku|tq|ty)\b/i;

  function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    // The email step must never trap a visitor: a real question, or a second miss, drops the request.
    if (pending && pending.stage === 'email' && !EMAIL.test(q) && !CANCEL.test(q) && (pending.miss || QUESTION.test(q))) pending = null;
    var local = (fb && CANCEL.test(q)) || (pending && (pending.stage === 'reason' || (pending.stage === 'email' && !EMAIL.test(q))));
    if (!local && lockIfDone()) return;
    busy = true; send.disabled = true;
    var bub = add('you', q);
    var st = document.createElement('span'); bub.lastChild.appendChild(st); status(st, 'sent');
    input.value = ''; grow();
    if (TOUCH) input.blur(); // close the keyboard so the chat is readable
    var dots = null, timers = [], done = false;
    function wait(ms, fn) { timers.push(setTimeout(function () { if (!done) fn(); }, ms)); }
    wait(local ? 200 : 700, function () {
      dots = document.createElement('div');
      dots.className = 'cws-m cws-me cws-dots'; dots.innerHTML = '<i></i><i></i><i></i><span aria-hidden="true"></span>';
      dots.setAttribute('aria-label', 'Sameer is typing');
      log.appendChild(dots); scroll();
    });
    if (!local) WAIT.forEach(function (w) {
      wait(w[0], function () {
        var s = dots.querySelector('span'); s.textContent = w[1];
        s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; // replay the fade for each line
        scroll();
      });
    });
    function finish() {
      done = true; timers.forEach(clearTimeout);
      if (dots) dots.remove();
    }
    function reply(text) { finish(); status(st, 'read'); add('me', text); }
    function release() {
      busy = false; send.disabled = false;
      if (used() >= LIMIT && !pending) { add('me', "That's 25 questions for this chat, thanks for talking. If you want more, email me at samsm@outlook.in or find me on LinkedIn."); lockIfDone(); }
      else if (!TOUCH) input.focus();
    }
    function later(text) { setTimeout(function () { reply(text); release(); }, 900); }
    function post(payload, onData) {
      bump();
      var id = sid(); if (id) payload.session = id;
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (d) { onData(d); })
        .catch(function () {
          finish(); status(st, 'fail');
          var er = document.createElement('div'); er.className = 'cws-err'; er.textContent = 'Not delivered. Try again.';
          log.appendChild(er); scroll();
        })
        .then(release);
    }
    function submit() {
      var r = pending.req;
      post({ question: q, submit: { message: pending.message, action: r.action, what: r.what, how: r.how, contact: r.contact, reason: pending.reason } },
        function (d) {
          if (d.saved) pending = null;
          reply(d.answer || d.error || 'Something went wrong. Try again.');
        });
    }

    // Typed feedback after a thumbs up/down.
    if (fb) {
      var f = fb; fb = null;
      if (CANCEL.test(q)) {
        post({ question: '(rating only)', feedback: { rating: f.rating, text: '' } }, function () { reply('No problem. Thanks for rating.'); });
        return;
      }
      return post({ question: q, feedback: { rating: f.rating, text: q } }, function (d) {
        reply(d.answer || d.error || 'Something went wrong. Try again.');
      });
    }

    // A request in progress: ask why, then for an email, then send it to the real me. "No" or "skip" drops it.
    if (pending && CANCEL.test(q)) {
      pending = null;
      return later("No problem, I won't pass it on. Ask me anything else.");
    }
    if (pending && pending.stage === 'reason') {
      pending.reason = q;
      if (pending.req.contact) return submit();
      pending.stage = 'email';
      return later("Thanks. What's your email id, so I can reach you?");
    }
    if (pending && pending.stage === 'email') {
      var m = q.match(EMAIL);
      if (!m) { pending.miss = 1; return later("That doesn't look like an email id. Type it again, or say skip and I'll drop the request."); }
      pending.req.contact = m[0];
      return submit();
    }

    post({ question: q, history: history.slice(-4) }, function (d) {
      reply(d.answer || d.error || 'Something went wrong. Try again.');
      if (d.links) addLinks(d.links);
      if (d.request) pending = { stage: 'reason', req: d.request, message: q };
      else if (d.answer && !d.limited) history.push({ role: 'user', content: q }, { role: 'assistant', content: d.answer });
      if (THANKS.test(q) && !rated && !d.request && !d.limited) setTimeout(askRating, 600);
    });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  input.addEventListener('input', grow);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); }
  });
})();
