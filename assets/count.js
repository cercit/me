/* Counts what happens on the site, not who does it. No name, no IP address, no cookie, nothing that is typed.
   A visitor is a random number kept in this browser for 90 days. Off when the browser asks not to be tracked, or after "Don't count me" on /analytics/.
   Loaded by every page: the main pages directly, the other sites through gtm.js. Goes to site_count() in the free database that also runs
   the AI chat (studio/live/site_analytics.sql). /analytics/ shows the numbers and lists every event. */
(function () {
  'use strict';
  try { if (/[?&]me=1(&|$)/.test(location.search)) localStorage.setItem('sm-off', '1'); if (localStorage.getItem('sm-off') || localStorage.getItem('sm-owner')) return; } catch (e) {}
  if (window.__count || window.self !== window.top || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return; window.__count = true;
  var TO = 'https://brliajwgrhsnbgxaucsu.supabase.co/rest/v1/rpc/site_count?apikey=sb_publishable_bP_c6aRD68YeavbmhalKMQ_gXRnKDnv';
  function rnd() { return (Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 8) + '00000000').slice(0, 14); }
  function keep(box, k, days) { try { var o = JSON.parse(box.getItem(k) || 'null'); if (!o || (days && Date.now() - o.t > days * 864e5)) { o = { id: rnd(), t: Date.now(), fresh: true }; box.setItem(k, JSON.stringify({ id: o.id, t: o.t })); } return o; } catch (e) { return { id: rnd(), fresh: true }; } }
  // where somebody came from: only the kind of place leaves the browser, never the address
  function kind(h, tag) {
    var t = { linkedin: 'LinkedIn', github: 'GitHub', google: 'Search', whatsapp: 'Mail or chat', email: 'Mail or chat', resume: 'Resume link', naukri: 'Job site' }[(tag || '').toLowerCase()];
    return t || (!h ? 'Direct' : /linkedin|lnkd\.in/.test(h) ? 'LinkedIn' : /github/.test(h) ? 'GitHub' : /chatgpt|openai|perplexity|claude|gemini|copilot|deepseek/.test(h) ? 'AI tools'
      : /naukri|indeed|glassdoor|foundit|instahyre|iimjobs|hirist|cutshort|wellfound|greenhouse|lever\.co|workday|smartrecruiters/.test(h) ? 'Job site' : /mail|outlook|whatsapp|telegram|^t\.me$|teams|slack|discord/.test(h) ? 'Mail or chat'
      : /google|bing|duckduckgo|yahoo|ecosia|brave|yandex|baidu/.test(h) ? 'Search' : /twitter|^t\.co$|(^|\.)x\.com$|facebook|instagram|reddit|youtube|threads/.test(h) ? 'Social' : 'Other');
  }
  var who = keep(window.localStorage, 'sm-count', 90), visit = keep(window.sessionStorage, 'sm-visit'), ab = (document.cookie.match(/(?:^|; )ab=(old|new)/) || [])[1] || '';
  var W = innerWidth, dev = W < 700 ? 'phone' : W < 1100 ? 'tablet' : 'pc', page = location.pathname.replace(/index\.html$/, ''), q = [], seen = 0, since = document.hidden ? 0 : Date.now(), lcp = 0, cls = 0, inp = 0, touched = false, told = false;
  function put(e, x, n) { q.push({ e: e, p: page, x: x || undefined, n: n }); if (q.length > 7) send(); }
  function send() { try { if (localStorage.getItem('sm-off')) q = []; } catch (e) {} if (!q.length) return; var b = JSON.stringify({ v: who.id, s: visit.id, d: dev, ab: ab, ev: q.splice(0) }); if (!(navigator.sendBeacon && navigator.sendBeacon(TO, new Blob([b], { type: 'text/plain' })))) fetch(TO, { method: 'POST', body: b, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); }
  if (visit.fresh) { var r = ''; try { r = document.referrer ? new URL(document.referrer).host : ''; } catch (e) {} put('visit', kind(r === location.host ? '' : r, new URLSearchParams(location.search).get('utm_source'))); }
  put('page');
  // clicks: the ones that matter get a name, also inside the shared top bar, the contact band and the chat
  addEventListener('click', function (ev) {
    var a = (ev.composedPath ? ev.composedPath() : [ev.target]).find(function (n) { return n.matches && n.matches('a[href],button,[role=button],summary'); }); if (!a) return;
    if (a.id === 'cws-btn') return put('chat', 'open'); if (/copy email/i.test(a.getAttribute('aria-label') || a.textContent || '')) return put('email');
    if (a.closest && a.closest('.h-proof')) put('proof');   // "See how" under a result
    var h = a.href ? new URL(a.href, location.href) : null; if (!h) return; if (h.protocol === 'mailto:') return put('email'); if (h.protocol === 'tel:') return put('phone'); if (!/^http/.test(h.protocol)) return;
    if (a.hasAttribute('download') || /\.(pdf|zip|xlsx?|docx?|pptx?|csv|md)$/i.test(h.pathname)) return put(/resume/i.test(h.pathname) ? 'resume' : 'download', decodeURIComponent(h.pathname.split('/').pop()));
    if (h.origin !== location.origin) return put('outside', /linkedin/.test(h.host) ? 'LinkedIn' : /^cercit\.github\.io$/.test(h.host) ? 'Demo' : /github/.test(h.host) ? 'GitHub' : /kaggle/.test(h.host) ? 'Kaggle' : 'Other');
    if (h.pathname !== location.pathname) put('go', h.pathname);
  }, true);
  addEventListener('sm-chat', function (e) { put('chat', e.detail[0], e.detail[1]); });   // from ask.js: a question was asked, answered or failed. Never the words
  addEventListener('error', function (e) { if (e.message) put('error', (String(e.message).match(/[A-Za-z]{0,24}Error/) || ['Other'])[0]); });
  ['pointerdown', 'keydown'].forEach(function (k) { addEventListener(k, function () { touched = true; }, { capture: true, passive: true }); });
  function watch(type, f, more) { try { new PerformanceObserver(function (l) { l.getEntries().forEach(f); }).observe(Object.assign({ type: type, buffered: true }, more)); } catch (e) {} }
  watch('largest-contentful-paint', function (e) { lcp = e.startTime; }); watch('layout-shift', function (e) { if (!e.hadRecentInput) cls += e.value; }); watch('event', function (e) { if (e.interactionId) inp = Math.max(inp, e.duration); }, { durationThreshold: 40 });
  function pause() {
    if (since) { seen += Date.now() - since; since = 0; }
    if (!told) { told = true; if (lcp) put('speed', '', Math.round(lcp)); put('jump', '', Math.round(cls * 1000)); if (touched) put('inp', '', Math.round(inp || 40)); }
    put('read', '', Math.round(seen / 1000)); seen = 0; send();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else since = Date.now(); }); addEventListener('pagehide', pause);
  setTimeout(send, 1500); setInterval(send, 15000);
})();
