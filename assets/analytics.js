/* Site analytics: fetches finished totals and draws them. The fixed words are in tools/analytics_page.py.
   Everybody gets numbers up to yesterday, from 10 people on, rounded down to fives. With the owner key (kept only in the owner's browser) the same
   address gives live, exact numbers and the Private part. */
(function () {
  'use strict';
  var root = document.getElementById('an'); if (!root) return;
  var $ = function (i) { return document.getElementById('an-' + i); }, FROM = 'https://brliajwgrhsnbgxaucsu.supabase.co/rest/v1/rpc/site_numbers?apikey=sb_publishable_bP_c6aRD68YeavbmhalKMQ_gXRnKDnv';
  var LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname), days = 30, key = '', J = null, last = 0, asked = 0, was = {};
  try { key = localStorage.getItem('sm-owner') || ''; } catch (e) {}
  if (LOCAL && !key && !/[?&]public/.test(location.search)) key = 'laptop';   // on the owner's own laptop no key is needed
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }, nf = function (x) { return (x || 0).toLocaleString('en-IN'); };
  var noon = function (d) { return Date.parse(d + 'T12:00'); }, iso = function (t) { return new Date(t).toLocaleDateString('en-CA'); }, back = function (d, n) { return iso(noon(d) - n * 864e5); };
  var date = function (d, long) { return new Date(noon(d)).toLocaleDateString('en-GB', long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }); };
  var some = function (n, one, more) { return nf(n) + ' ' + (n === 1 ? one : more); }, secs = function (s) { return s < 90 ? some(s, 'second', 'seconds') : Math.round(s / 60) + ' minutes'; };
  // small groups: counts only. From 30 people a rough share, from 100 a percentage
  function share(a, n) { var p = Math.round(100 * a / n); return a == null || !n ? '–' : n < 30 ? a + ' of ' + n : n < 100 ? a + ' of ' + n + ' (about ' + p + '%)' : p + '%'; }
  var none = function (t) { return '<p class="an-none">' + (t || 'Not enough people yet. This appears from 10 people on.') + '</p>'; };
  var AREA = { main: 'Home, about, work, resume', projects: 'My projects', IITR: 'Class notes', coins: 'World of Coins', GTAVI: 'Rockstar products', finstack: 'FinStack', 'hiremate-survey': 'HireMate', 'ownly-together': 'Ownly, case study', 'ownly.food': 'Ownly, app', 'upi-wrong-payment-recovery': 'UPI Recover', 'resume-rag': 'Resume Tailor', 'masai-pm-mock-eval': 'Module 1 exam', 'pm-module4-prep': 'Module 4 exam', analytics: 'This page' };
  var DEV = { phone: 'Phone', tablet: 'Tablet', pc: 'Computer', mobile: 'Phone or tablet' }, TRY = { proof: 'Clicked "See how" under a result', demo: 'Opened a demo', chat: 'Asked the AI chat' }, lands; try { lands = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  var land = function (c) { try { return c === 'Other' ? c : c === '??' ? 'Unknown' : lands ? lands.of(c) : c; } catch (e) { return c; } };
  // draws only what has changed, and keeps an opened table open and the keyboard where it was
  function put(i, html, see) {
    var e = $(i), s = $(i + '-see'); if (s && s.textContent !== (see || '')) s.textContent = see || ''; if (!e || was[i] === html) return;
    var D = function () { return [].slice.call(e.querySelectorAll('details')); }, open = D().map(function (d) { return d.open; }), at = D().map(function (d) { return d.contains(document.activeElement); }).indexOf(true);
    was[i] = html; e.innerHTML = html; D().forEach(function (d, k) { if (open[k]) d.open = true; }); if (at >= 0 && D()[at]) D()[at].querySelector('summary').focus({ preventScroll: true });
  }
  function rows(L, right, wide) { var top = Math.max.apply(null, L.map(function (x) { return x[1]; }).concat(1)); return '<ul class="an-rows">' + L.map(function (x) { return '<li data-tip="' + esc(x[0] + ': ' + nf(x[1])) + '"><span>' + esc(x[0]) + '</span><em>' + (right ? right(x) : '<b>' + nf(x[1]) + '</b>') + '</em><u style="width:' + Math.max(1, wide ? wide(x) : 100 * x[1] / top) + '%"></u></li>'; }).join('') + '</ul>'; }
  function table(heads, L, fit) { return '<div class="an-scroll"><table class="an-t' + (fit ? ' fit' : '') + '"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td data-h="' + esc(heads[i]) + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  // L: [label, number or null, unfinished?]
  function cols(L, what, ends) {
    var top = Math.max.apply(null, L.map(function (x) { return x[1] || 0; }).concat(1)), say = function (x) { return x[1] == null ? 'under 10' : nf(x[1]); };
    return '<div class="an-cols" role="img" aria-label="' + esc(what + ', highest ' + top) + '">' + L.map(function (x) { return '<i class="' + (x[1] == null ? 'few' : x[2] ? 'part' : '') + '" style="--h:' + (x[1] ? Math.max(3, 100 * x[1] / top) : 0) + '%" data-tip="' + esc(x[0] + ': ' + say(x) + (x[2] ? ', not a full one' : '')) + '"></i>'; }).join('') + '</div><div class="an-ends"><span>' + esc(ends[0]) + '</span><span>highest: ' + nf(top) + '</span><span>' + esc(ends[1]) + '</span></div>'
      + '<details class="an-more"><summary>As a table</summary>' + table(['When', what], L.map(function (x) { return [x[0], say(x)]; }), true) + '</details>';
  }
  function tile(name, value, small) { value = String(value); return '<div class="an-tile"><span>' + name + '</span><b class="' + (value.length > 7 ? 'long' : '') + '">' + value + '</b><small>' + (small || '') + '</small></div>'; }
  // which group is the biggest, said only when it is true
  function biggest(L, p, name, half, more) {
    if (L.length < 2) return ''; if (p < 30) return 'Too few people to decide anything by this.'; var S = L.slice().sort(function (a, b) { return b[1] - a[1]; });
    return S[0][1] === S[1][1] ? name(S[0][0]) + ' and ' + name(S[1][0]) + ' are equal.' : (S[0][1] * 2 > p ? half(name(S[0][0])) : more(name(S[0][0]), S[0][1]));
  }

  function overview() {
    var a = J.all, b = J.before, p = a ? a.people : 0, dial = $('dial'), ring = $('ring'), t = a && a.serious != null, v = t && p ? 100 * a.serious / p : 0;
    dial.textContent = !t ? '–' : p < 30 ? a.serious + ' of ' + p : Math.round(v) + '%'; dial.className = t && p < 30 ? 'long' : ''; ring.classList.toggle('on', v > 0); if (ring.dataset.v !== String(v)) { ring.dataset.v = v; ring.style.setProperty('--ring', v); ring.style.strokeDasharray = v + ' 100'; }
    $('main').textContent = t ? nf(a.serious) + ' of ' + some(p, 'person', 'people') + ' took a serious step' : a ? (p < 30 ? 'Shown from 30 people on. So far: ' + p : 'Fewer than 10 of ' + nf(p) + ' people took a serious step') : 'People who take a serious step';
    $('goal').textContent = 'Goal: 5 of 100, my first guess.' + (t ? p < 100 ? ' Too few people to judge it yet.' : v >= 5 ? ' Reached.' : ' Not reached.' : '') + (b && b.serious != null ? ' In the ' + J.days + ' days before: ' + nf(b.serious) + ' of ' + nf(b.people) + '.' : '');
    var before = function (k) { return b && b[k] != null ? 'before: ' + share(b[k], b.people) : ''; }, s = J.speed.phone || J.speed.pc || J.speed.tablet, on = J.speed.phone ? 'phone' : J.speed.pc ? 'computer' : 'tablet';
    put('tiles', a ? tile('People', nf(p), b ? nf(b.people) + ' in the ' + J.days + ' days before' : 'since ' + date(J.from)) + tile('Stayed', share(a.engaged, p), before('engaged') || 'over 10 seconds, a second page, or an action') + tile('Opened a project', share(a.projects, p), before('projects') || 'one of my case studies')
      + tile('Page opens in', s && s.lcp != null ? (s.lcp / 1000).toFixed(1) + ' s' : '–', s && s.lcp != null ? 'on a ' + on + ', 3 of 4 page loads. ' + (s.lcp > 2500 ? '▲ Limit: 2.5 s' : '✓ Good') : 'not enough people yet') + tile('Page errors', J.errors.n == null ? 'a few' : nf(J.errors.n), J.errors.n === 0 ? 'as it should be' : J.errors.visits ? 'in ' + some(J.errors.visits, 'visit', 'visits') : 'in under 10 visits') : '');
    // weeks: the first one is only full if counting began on its Monday, the last one only if its Sunday is over
    var by = {}, mon = function (d) { return back(d, (new Date(noon(d)).getDay() + 6) % 7); }, L = [], w, at; J.weeks.forEach(function (x) { by[x[0]] = x[1]; });
    if (J.since) for (w = mon(J.to), at = 0; at < (J.ever ? 60 : 13) && w >= mon(J.since); at++, w = back(w, 7)) L.unshift([w, w in by ? by[w] : 0, w < J.since || back(w, -6) > J.to]);
    var full = L.filter(function (x) { return !x[2]; }), x = full[full.length - 1], y = full[full.length - 2], fresh = x && back(x[0], -13) >= J.to, say = '';
    if (x && fresh) say = x[1] == null ? 'Last full week: fewer than 10 people.' : 'Last full week: ' + some(x[1], 'person', 'people') + (y && y[1] != null && x[1] >= 30 && y[1] >= 30 ? x[1] > y[1] ? ', up from ' + nf(y[1]) + ' the week before.' : x[1] < y[1] ? ', down from ' + nf(y[1]) + ' the week before.' : ', the same as the week before.' : '. Too few to call it a trend.');
    // short periods: people per day, if most days may be shown; otherwise per week
    var dd = {}, Y = [], seen = (J.daily || []).filter(function (z) { return z[1] != null; }).length; (J.daily || []).forEach(function (z) { dd[z[0]] = z[1]; }); if (J.daily && J.from && a && (J.own || seen * 2 >= J.days)) for (w = J.from; w <= J.to; w = back(w, -1)) Y.push([date(w), w in dd ? dd[w] : 0, J.own && w === J.to]);
    var best = Y.slice().sort(function (m, n) { return (n[1] || 0) - (m[1] || 0); })[0]; $('weeks-sub').textContent = Y.length ? 'People per day.' : 'People per week, Monday to Sunday.';
    if (Y.length) put('weeks', cols(Y, 'People', [Y[0][0], J.own ? 'today so far' : Y[Y.length - 1][0]]), best[1] ? 'Best day: ' + best[0] + ', ' + some(best[1], 'person', 'people') + '.' : '');
    else put('weeks', L.some(function (z) { return z[1]; }) ? cols(L.map(function (z) { return ['Week of ' + date(z[0]), z[1], z[2]]; }), 'People', [date(L[0][0]), L[L.length - 1][2] ? 'this week so far' : 'last week']) : none(), say);
    if (!a) { put('funnel', none()); return; }
    var S = [['Came to the site', p], ['Stayed', a.engaged], ['Opened a project, or took a serious step', a.deeper], ['Took a serious step', a.serious]], LOST = [], i, gone = S.some(function (z) { return z[1] == null; });
    var why = ['leave within 10 seconds without doing anything', 'stay but open no project', 'open a project but take no serious step'], next = ['look at the first screen on a phone', 'make the way to my projects clearer', 'bring my resume and contact closer to the projects'];
    for (i = 1; i < 4; i++) if (S[i][1] != null && S[i - 1][1]) LOST.push({ i: i - 1, lost: S[i - 1][1] - S[i][1], of: S[i - 1][1], q: (S[i - 1][1] - S[i][1]) / S[i - 1][1] });
    var q = LOST.slice().sort(function (m, n) { return n.q - m.q; })[0], most = LOST.slice().sort(function (m, n) { return n.lost - m.lost; })[0], tell = function (z) { return nf(z.lost) + ' of ' + nf(z.of) + ' people ' + why[z.i]; };
    put('funnel', rows(S.filter(function (z) { return z[1] != null; }), function (z) { return '<b>' + nf(z[1]) + '</b>' + (z === S[0] || p < 30 ? '' : ', ' + Math.round(100 * z[1] / p) + '%'); }) + (gone ? '<p class="an-none">' + (p < 30 && a.serious == null ? 'The last step appears from 30 people on.' : 'Steps with fewer than 10 people are left out.') + '</p>' : ''),
      !q || !q.lost ? '' : p < 30 ? 'Too few people to act on this yet.' : (gone ? 'Largest share lost, of the steps shown: ' : 'Largest share lost: ') + tell(q) + '. Next step: ' + next[q.i] + '.' + (most.i !== q.i && most.lost > q.lost ? ' Most in number: ' + tell(most) + '.' : ''));
  }
  // Google Analytics counts the same site a second time, in its own way. Never added to our own counter
  function google() {
    var g = J.google, s = g && g.sum, I = ['ga-days', 'ga-from', 'ga-areas', 'ga-lands', 'ga-devices', 'ga-now']; if (!g) { put('ga-tiles', ''); I.forEach(function (i) { put(i, none('No numbers from Google yet.')); }); return; }
    var D = g.days, views = D.reduce(function (n, d) { return n + d[1]; }, 0), at = {}, L = [], d, first = D.length ? D[0][0] : g.last, few = 'under 10', time = date(first) + ' to ' + date(g.last), best = D.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    D.forEach(function (x) { at[x[0]] = x[1]; }); for (d = first; d <= g.last; d = back(d, -1)) if (g.skip.indexOf(d) < 0) L.push([date(d), at[d] || 0]);
    var F = [['People', s ? nf(s.people) : few, time], ['Visits', s ? nf(s.visits) : few, 'one person can come twice'], ['Page views', nf(views), 'on all twelve sites'], ['Stayed', s ? share(s.stayed, s.visits) : '–', 'of the visits'], ['Time on the site', s ? secs(s.secs) : '–', 'on average per person']];
    put('ga-tiles', F.map(function (f) { return tile(f[0], f[1], f[2]); }).join('')); put('ga-now', '<dl class="an-facts an-five">' + F.map(function (f) { return '<div><dt>' + f[1] + '</dt><dd>' + f[0].toLowerCase() + (f[0] === 'Stayed' ? ', of the visits' : f[0] === 'Time on the site' ? ', on average' : '') + '</dd></div>'; }).join('') + '</dl>', date(first) + ' to ' + date(g.last, 1) + '.');
    var old = Math.round((noon(J.now.slice(0, 10)) - noon(g.last)) / 864e5), all = g.whole ? 'All days since ' + date(g.first) + '. ' : '', name = function (z) { return AREA[z[0]] || z[0]; }, stay = function (z) { return '<b>' + nf(z[1]) + '</b>' + (z[2] ? ', ' + nf(z[2]) + ' stayed' : ''); }, folk = function (z) { return '<b>' + nf(z[1]) + '</b>' + (z[2] ? ', ' + some(z[2], 'visit', 'visits') + ' stayed' : ''); };
    put('ga-days', L.length ? cols(L, 'Page views', [L[0][0], L[L.length - 1][0]]) : none(), (best ? 'Best day: ' + date(best[0]) + ', ' + nf(best[1]) + ' page views. ' : '') + 'Last full day from Google: ' + date(g.last) + '.' + (old > 4 ? ' ▲ That is ' + old + ' days ago: the reading has stopped.' : ''));
    put('ga-from', g.sources.length ? rows(g.sources, stay) : none(), all + '"Direct" means typed in, or opened from an app that doesn\'t say.');
    var few7 = function (L) { var A = L.filter(function (z) { return z[0] !== 'Other'; }), rest = L.filter(function (z) { return z[0] === 'Other'; }).concat(A.slice(7)); return A.slice(0, 7).map(function (z) { return [name(z), z[1]]; }).concat(rest.length ? [['Everything else', rest.reduce(function (n, z) { return n + z[1]; }, 0)]] : []); };
    put('ga-areas', g.areas.length ? rows(few7(g.areas)) : none(), all.trim());
    var robots = g.countries.filter(function (z) { return z[0] !== 'Other' && z[0] !== '??' && z[1] >= 15 && (z[2] || 0) < z[1] * .1; }).map(function (z) { return land(z[0]); });
    put('ga-lands', g.countries.length ? rows(g.countries.slice(0, 8).map(function (z) { return [land(z[0]), z[1], z[2]]; }), folk) : none(), all + (robots.length ? robots.join(' and ') + ': hardly any of these visits lasted, so most of them are robots.' : ''));
    put('ga-devices', g.devices.length ? rows(g.devices.map(function (z) { return [DEV[z[0]] || z[0], z[1], z[2]]; }), folk) : none(), all.trim());
  }
  function tested(no, more) { var t = J.rag && J.rag.test; return t && t.answers ? t.answers.first + ' of ' + t.answers.n + (more ? ' test questions right at the first try, ' + date(t.day) : '') : no; }
  // the table of measures: always there, a number as soon as there is one
  function measures() {
    var a = J.all, p = a ? a.people : 0, wait = 'not yet', s = J.speed.phone || J.speed.pc || J.speed.tablet, g = J.github, e = J.errors;
    var N = { serious: !a ? wait : a.serious != null ? share(a.serious, p) : p < 30 ? 'from 30 people on' : 'under 10 people', stayed: !a ? wait : a.engaged == null ? 'under 10 people' : share(a.engaged, p), projects: !a ? wait : a.projects == null ? 'under 10 people' : share(a.projects, p),
      lcp: s && s.lcp != null ? (s.lcp / 1000).toFixed(1) + ' seconds' : wait, errors: !J.since ? wait : e.n === 0 ? 'none' : e.n == null ? 'a few' : nf(e.n), github: g && g.days.length ? nf(g.days.reduce(function (n, d) { return n + d[1]; }, 0)) + ' since ' + date(g.days[0][0]) : wait, chat: tested(wait) };
    Object.keys(N).forEach(function (i) { put('n-' + i, esc(N[i])); $('n-' + i).classList.toggle('no', N[i] === wait); });
  }
  function visitors() {
    var a = J.all, p = a ? a.people : 0, own = J.own, extra = function (z) { return '<b>' + nf(z[1]) + '</b>' + (z[2] != null ? ', ' + nf(z[2]) + ' stayed' : '') + (own && z[3] != null ? ', ' + nf(z[3]) + ' serious' : ''); };
    var direct = J.sources.some(function (s) { return s[0] === 'Direct'; }) ? ' "Direct" means typed in, or opened from an app that doesn\'t say.' : '';
    put('sources', J.sources.length ? rows(J.sources, extra) : none(), J.sources.length ? biggest(J.sources, p, function (n) { return '"' + n + '"'; }, function (n) { return 'More than half come from ' + n + '.'; }, function (n, k) { return 'The biggest group: ' + n + ', ' + nf(k) + ' of ' + nf(p) + '.'; }) + direct : '');
    put('areas', J.areas.length ? rows(J.areas.map(function (z) { return [AREA[z[0]] || z[0], z[1], z[2]]; }), function (z) { return '<b>' + nf(z[1]) + '</b>, ' + secs(z[2]); }) + (J.pages.length ? '<details class="an-more"><summary>The most read pages</summary>' + table(['Page', 'People', 'Typical time'], J.pages.map(function (z) { return [z[0] === '/' ? 'Home page' : z[0], nf(z[1]), secs(z[2])]; }), true) + '</details>' : '') : none());
    put('tried', J.tried.length ? rows(J.tried.map(function (z) { return [TRY[z[0]], z[1]]; }), function (z) { return '<b>' + nf(z[1]) + '</b> of ' + nf(p); }, function (z) { return p ? 100 * z[1] / p : 0; }) : none());
    put('devices', J.devices.length ? rows(J.devices.map(function (z) { return [DEV[z[0]] || z[0], z[1], z[2], z[3]]; }), extra) : none(), biggest(J.devices, p, function (n) { return DEV[n] || n; }, function (n) { return 'More than half come on a ' + n.toLowerCase() + ', so I test that first.'; }, function (n) { return 'The biggest group: ' + n.toLowerCase() + '.'; }));
    put('countries', J.countries.length ? rows(J.countries.map(function (z) { return [land(z[0]), z[1]]; })) : none());
    put('back', a && a.back != null ? '<p class="an-big">' + share(a.back, p) + '</p>' : none(), a && a.back != null ? 'At least: some browsers forget the random number after a week. No goal, because a recruiter may need one visit only.' : '');
    var c = J.chat, few = 'by under 10 people'; put('chat', c ? table(['Question', 'Answer'], [['Is it used?', some(c.people, 'person', 'people') + ' opened it'], ['Do people ask?', c.asked == null ? few : some(c.asked, 'question', 'questions') + (own ? ', ' + c.good + ' good and ' + c.bad + ' bad marks' : '')], ['Does it work?', (c.ms != null ? 'answers in ' + (c.ms / 1000).toFixed(1) + ' seconds, ' : '') + (c.failed === 0 ? 'none failed' : c.failed == null ? 'a few failed' : nf(c.failed) + ' failed')], ['Is it right?', tested('not tested yet', 1)]], true) : none());
  }
  function github() {
    var g = J.github; if (!g) { put('gh-tiles', ''); ['gh-days', 'gh-repos', 'gh-from'].forEach(function (i) { put(i, none('No numbers yet. My laptop brings them once a day.')); }); return; }
    var sum = function (i) { return g.days.reduce(function (s, d) { return s + (d[i] || 0); }, 0); }, by = {}, L = [], d, first = g.days.length ? g.days[0][0] : g.last, end = g.days.length ? g.days[g.days.length - 1][0] : g.last; g.days.forEach(function (x) { by[x[0]] = x[1]; });
    put('gh-tiles', tile('Page views', nf(sum(1)), 'since ' + date(first)) + tile('Public projects', nf(g.projects), 'open to everybody') + (J.own ? tile('Copies', nf(sum(2)), 'mostly robots') + tile('Stars', nf(g.stars), nf(g.downloads) + ' downloads') + tile('Followers', nf(g.followers), 'of my profile') : ''));
    for (d = first; d <= end; d = back(d, -1)) L.push([date(d), by[d] || 0, d === iso(noon(J.now.slice(0, 10)))]);
    var old = Math.round((noon(J.now.slice(0, 10)) - noon(g.last)) / 864e5), top = g.repos[0];
    put('gh-days', L.length ? cols(L, 'Page views', [L[0][0], L[L.length - 1][0]]) : none('No views in this time.'), (top ? 'Most viewed: ' + top[0] + ', ' + nf(top[1]) + ' of ' + nf(sum(1)) + '. ' : '') + 'Last read on ' + date(g.last) + '.' + (old > 2 ? ' ▲ That is ' + old + ' days ago: the daily reading has stopped.' : ''));
    put('gh-repos', g.repos.length ? table(['Project', 'Views'].concat(J.own ? ['Copies'] : []), g.repos.slice(0, 8).map(function (r) { return [r[0], nf(r[1])].concat(J.own ? [nf(r[2])] : []); }), true) : none('No views in this time.')); put('gh-from', g.sources.length ? rows(g.sources) : none('No visits from other sites in the last 14 days.'));
  }
  // LinkedIn: from the file he exports himself; two numbers typed by hand, only for him
  function linkedin() {
    var l = J.linkedin || {}, D = (l.days || []).filter(function (d) { return J.ever || d[0] >= back(J.to, J.days - 1); }), sum = function (i) { return D.reduce(function (s, d) { return s + d[i]; }, 0); }, P = (l.posts || []).slice().reverse(), src = J.sources.filter(function (s) { return s[0] === 'LinkedIn'; })[0], wait = 'No numbers yet. They come from a file that LinkedIn gives me.', T = '';
    if (D.length) T += tile('Posts shown', nf(sum(1)), 'times, since ' + date(D[0][0])) + tile('Reactions', nf(sum(2)), 'also comments and clicks') + tile('New followers', nf(sum(3)), l.followers ? nf(l.followers) + ' in all' : 'since ' + date(D[0][0]));
    else if (P.length) T += tile('Last post shown', nf(P[0][1]), 'times, ' + date(P[0][0])) + tile('People reached', nf(P[0][2]), 'by that post') + tile('New followers', nf(P[0][4]), 'from that post');
    if (J.own && l.views != null) T += tile('Profile views', nf(l.views), 'typed on ' + date(l.typed) + ', only for you'); if (J.own && l.searches != null) T += tile('Search appearances', nf(l.searches), 'typed on ' + date(l.typed) + ', only for you'); put('li-tiles', T);
    var top = D.slice().sort(function (a, b) { return b[1] - a[1]; })[0], old = l.day ? Math.round((noon(J.now.slice(0, 10)) - noon(l.day)) / 864e5) : 0;
    put('li-days', D.length ? cols(D.map(function (d) { return [date(d[0]), d[1]]; }), 'Times shown', [date(D[0][0]), date(D[D.length - 1][0])]) : none(P.length ? 'No numbers per day yet, only for single posts.' : wait), D.length ? 'Best day: ' + date(top[0]) + ', shown ' + nf(top[1]) + ' times. Last day in the file: ' + date(l.day) + '.' + (J.own && old > 14 ? ' ▲ Time for a new export.' : '') : '');
    put('li-posts', P.length ? table(['Post of', 'Shown', 'Reached', 'Reactions', 'New followers'], P.slice(0, 8).map(function (z) { return [date(z[0]), nf(z[1]), nf(z[2]), nf(z[3]), nf(z[4])]; })) : none(wait));
    put('li-here', src ? '<p class="an-big">' + nf(src[1]) + '</p>' : none(J.own ? 'Nobody yet.' : null), (src ? (src[2] != null ? nf(src[2]) + ' of them stayed' : '') + (J.own && src[3] != null ? ', ' + nf(src[3]) + ' took a serious step' : '') + '. ' : '') + 'LinkedIn counts how often a post is shown, this site counts people. So the two don\'t make a funnel.');
  }
  // the AI chat is a RAG: the search first, the answer after. Test results come from the laptop, real questions only as totals
  function aichat() {
    var r = J.rag || {}, t = r.test, u = r.use, was = t && t.before || {}, N = {}, G = t || {};
    var of = function (a, n) { return nf(a) + ' of ' + nf(n) + (n >= 100 && a && a < n ? ' (' + Math.floor(100 * a / n) + '%)' : ''); }, sec = function (x) { return Math.round(x.half) + ' and ' + Math.round(x.slow) + ' seconds'; };
    // name, group, the number, of how many, good if this is true
    [['found', 'search', 'found', 'n', function (q) { return q >= .9; }], ['useful', 'search', 'right', 'pieces', function (q) { return q >= .5; }], ['right', 'answers', 'first', 'n', function (q) { return q === 1; }], ['faith', 'faith', 'ok', 'n', function (q) { return q >= .95; }], ['read', 'read', 'ok', 'n', function (q) { return q >= .95; }],
      ['traps', 'traps', 'ok', 'n', function (q) { return q === 1; }], ['quiet', 'quiet', 'no', 'n', function (q) { return q < .02; }], ['failed', 'failed', 'no', 'n', function (q) { return q < .02; }]].forEach(function (z) {
      var x = G[z[1]], b = was[z[1]]; if (x && x[z[3]]) N[z[0]] = [of(x[z[2]], x[z[3]]), z[4](x[z[2]] / x[z[3]]), b && b[z[3]] && z[0] !== 'read' ? of(b[z[2]], b[z[3]]) : ''];
    });
    if (G.time) N.time = [sec(G.time), Math.round(G.time.half) <= 6 && Math.round(G.time.slow) <= 15, was.time ? sec(was.time) : '']; if (t) N.cost = ['₹0', true, '']; if (N.read) N.read[3] = 'read on ' + date(G.read.day);
    if (u) [['missing', .2], ['broke', .02]].forEach(function (z) { var n = u[z[0] === 'broke' ? 'failed' : 'missing'], top = n == null ? 9 : n; N[z[0]] = [n == null ? 'under 10 of ' + nf(u.asked) : of(n, u.asked), top / u.asked < z[1] ? true : n == null ? null : false, '']; });
    if (u && u.up != null && u.up + u.down) N.thumbs = [of(u.up, u.up + u.down), u.up + u.down < 10 ? null : u.up / (u.up + u.down) >= .8, ''];
    ['found', 'useful', 'right', 'faith', 'read', 'traps', 'quiet', 'time', 'failed', 'cost', 'missing', 'broke', 'thumbs'].forEach(function (i) {
      var x = N[i], few = i === 'thumbs' ? 'from 10 marks on' : 'not yet'; put('r-' + i, x ? esc(x[0]) + (x[1] == null ? '' : '<small class="' + (x[1] ? 'an-ok">✓ good' : 'an-bad">▲ not yet') + '</small>') + (x[3] ? '<small>' + esc(x[3]) + '</small>' : '') + (x[2] ? '<small>before: ' + esc(x[2]) + '</small>' : '') : few); $('r-' + i).classList.toggle('no', !x);
    });
    $('r-missed').textContent = t && t.missed && t.missed.length ? 'The right note didn\'t come for: ' + t.missed.map(function (q) { return '"' + q + '"'; }).join(', ') + '.' : '';
    $('r-asked').textContent = u ? some(u.asked, 'question', 'questions') + ' in this time' + (J.own ? '.' : ', rounded down.') : 'Appears from 10 people on.';
    [].forEach.call(root.querySelectorAll('.an-f.test'), function (e) { e.textContent = t ? 'Tested on ' + date(t.day) : 'Tested every Sunday'; });
  }
  function quality() {
    var LIM = [['lcp', 'Page opens in', 2500, 4000, function (v) { return (v / 1000).toFixed(1) + ' s'; }], ['inp', 'Reacts to a tap', 200, 500, function (v) { return v + ' ms'; }], ['cls', 'Jumps', 100, 250, function (v) { return (v / 1000).toFixed(2); }]], html = '', bad = {}, first;
    ['phone', 'tablet', 'pc'].forEach(function (d) { var s = J.speed[d]; if (!s) return; html += '<h3>' + DEV[d] + ', ' + some(s.n, 'page load', 'page loads') + '</h3>' + LIM.map(function (l) { var v = s[l[0]]; if (v == null) return ''; var ok = v <= l[2]; if (!ok) (bad[d] = bad[d] || []).push(l[1].toLowerCase() + ' ' + l[4](v)); return '<div data-tip="' + esc(l[1] + ': ' + l[4](v) + ', limit ' + l[4](l[2])) + '"><span>' + l[1] + '</span><span class="an-bar"><i style="width:' + Math.min(100, 50 * v / l[2]) + '%"></i></span><em><b>' + l[4](v) + '</b> <span class="' + (ok ? 'an-ok">✓ good' : 'an-bad">▲ ' + (v <= l[3] ? 'over the limit' : 'far over')) + '</span></em></div>'; }).join(''); });
    first = ['phone', 'pc', 'tablet'].filter(function (d) { return bad[d]; })[0];
    put('speed', html ? '<div class="an-limit">' + html + '</div>' : none(), html ? first ? 'Over the limit on a ' + DEV[first].toLowerCase() + ': ' + bad[first].join(', ') + '. That gets repaired first.' : 'Everything is inside Google\'s limits.' : '');
    var e = J.errors; put('errors', J.since ? '<p class="an-big">' + (e.n === 0 ? 'None' : e.n == null ? 'A few' : nf(e.n)) + '</p>' : none('Nobody has been counted yet.'), !J.since ? '' : e.n === 0 ? 'No script has failed since ' + date(J.from) + '.' : (e.visits ? 'In ' + some(e.visits, 'visit', 'visits') + '. ' : 'In under 10 visits. ') + 'Errors get repaired the same day.');
  }
  function mine() {
    var x = J.mine, tab = $('tabs').lastElementChild; tab.hidden = !x; if (!x) { ['m-tiles', 'm-files', 'm-out', 'm-ab', 'm-box'].forEach(function (i) { put(i, ''); }); return; }
    var L = function (l, t) { return l.length ? rows(l) : none(t); }, A = x.ab.old && x.ab['new'], ab = A ? [['Old site', x.ab.old[0], x.ab.old[1]], ['New site', x.ab['new'][0], x.ab['new'][1]]] : [], low = A ? Math.min(ab[0][1], ab[1][1]) : 0;
    put('m-tiles', tile('Here now', nf(x.now), 'in the last 5 minutes') + tile('Today', nf(x.today), nf(x.yesterday) + ' yesterday') + tile('Resume', nf(x.resume), 'people opened it') + tile('Contact', nf(x.contact), 'people used mail or phone') + tile('Read a project', nf(x.readers), 'for a minute or more'));
    put('m-files', L(x.files, 'Nothing yet.')); put('m-out', L(x.out, 'Nowhere yet.'));
    put('m-ab', A ? rows(ab, function (z) { return '<b>' + (z[1] ? Math.round(100 * z[2] / z[1]) : 0) + '%</b>, ' + nf(z[2]) + ' of ' + nf(z[1]); }, function (z) { return z[1] ? 100 * z[2] / z[1] : 0; }) + none(low < 1060 ? 'Too early to decide: ' + nf(low) + ' of 1,060 people per version.' : 'Enough people. The rule for deciding is in document 4.') : none('No test is running.'));
    put('m-box', table(['What', 'Now'], [['Events kept', nf(x.rows) + ' of 3,00,000' + (x.rows > 240000 ? ' ▲ nearly full' : '')], ['Counting since', J.since ? date(J.since, 1) : 'not started'], ['Kinds of errors', x.kinds.length ? x.kinds.map(function (k) { return k[0] + ' ' + k[1]; }).join(', ') : 'none']], true));
  }
  function when(bad) {
    root.classList.remove('an-wait');   // everything is in place now: show it in one go, so nothing jumps
    var t = J ? J.now.slice(11, 16) : '', here = LOCAL ? 'On this laptop, only test visits. ' : ''; [].forEach.call(root.querySelectorAll('.an-f.live'), function (e) { e.textContent = J && J.own ? 'Live' : 'Up to yesterday'; }); root.classList.toggle('empty', !(J && J.all)); root.classList.toggle('own', !!(J && J.own));
    $('when').textContent = !J ? 'The numbers can\'t be reached right now. The page tries again every minute.' : bad ? 'No connection. These numbers are from ' + t + '.' : here + (!J.since ? 'Counting began on 24 December 2026. The first numbers show up a day later.' : J.own ? 'Exact numbers, only for you: ' + date(J.from) + ' to ' + date(J.to, 1) + ', updated at ' + t + '.' : !J.all ? 'Counting started on ' + date(J.since, 1) + '. The first numbers appear from 10 people on.' : date(J.from) + ' to ' + date(J.to, 1) + ', rounded down to fives.');
    if (bad) $('live').textContent = 'No connection.';
  }
  function draw() { [overview, measures, visitors, google, github, linkedin, aichat, quality, mine].forEach(function (f) { try { f(); } catch (e) { setTimeout(function () { throw e; }); } }); when(); if (location.hash === '#private' && J.mine && document.getElementById('private').hidden) show(document.getElementById('private')); }
  function load(say) {
    var my = ++asked; last = Date.now();
    return fetch(FROM, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ days: days, key: key }) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (my !== asked) return j; J = j; draw(); if (say) $('live').textContent = say; return j; }, function () { if (my === asked) when(true); });
  }
  // parts: each has its own address, Back goes to the part before, and links to other places of the page leave the open part alone
  var T = [].slice.call(root.querySelectorAll('.an-tab'));
  function show(tab) { T.forEach(function (t) { t.hidden = t !== tab; }); [].forEach.call($('tabs').querySelectorAll('a'), function (a) { if (a.hash === '#' + tab.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  function route(first) {
    var at = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), tab = at && root.contains(at) ? at.closest('.an-tab') : null;
    if (tab && tab.id === 'private' && !(J && J.mine)) tab = null; if (tab) { show(tab); if (at !== tab) { if (at.tagName === 'DETAILS') at.open = true; at.scrollIntoView(); } } else if (first || !location.hash) show(T[0]);
  }
  addEventListener('hashchange', function () { route(); }); addEventListener('popstate', function () { route(); });
  $('tabs').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); route(); });
  root.addEventListener('click', function (e) { var a = e.target.closest('a.an-go'); if (!a) return; e.preventDefault(); history.pushState(null, '', a.hash); route(); scrollTo(0, 0); });
  $('days').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; days = +b.dataset.d; [].forEach.call(this.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b); }); load('Numbers for ' + (days ? days + ' days.' : 'all time.')); });
  // off switch
  function off(set) { try { if (set != null) localStorage.setItem('sm-off', set ? '1' : ''); return !!localStorage.getItem('sm-off'); } catch (e) { return false; } }
  function say() { var o = off(); $('off').textContent = o ? 'Count me again' : 'Don\'t count me'; $('off-say').textContent = o ? 'You aren\'t counted in this browser, not by Google either.' : ''; }
  $('off').addEventListener('click', function () { off(!off()); if (off()) { try { localStorage.removeItem('sm-count'); } catch (e) {} } say(); }); say();
  $('key').addEventListener('submit', function (e) { e.preventDefault(); var k = $('key-in').value.trim(), old = key; if (!k) return; key = k; load().then(function (j) { if (j && j.own) { try { localStorage.setItem('sm-owner', k); } catch (x) {} $('key-say').textContent = 'Open. This browser remembers it and isn\'t counted.'; location.hash = '#private'; } else { key = old; $('key-say').textContent = j ? 'That key doesn\'t fit.' : 'No connection.'; load(); } $('key-in').value = ''; }); });
  $('li').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, m = { typed: J.to }; ['views', 'searches'].forEach(function (k) { var x = f.elements[k].value.replace(/\D/g, ''); if (x) m[k] = +x; }); if (m.views == null && m.searches == null) return;
    fetch(FROM.replace('site_numbers', 'site_bring'), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ key: key, linkedin: m }) }).then(function (r) { return r.json(); }).then(function (a) { if (a !== 'ok') throw 0; f.reset(); return load(); }).then(function () { $('li-say').textContent = 'Saved.'; }, function () { $('li-say').textContent = 'Not saved. Try again.'; });
  });
  // a small sign beside the mouse
  var tip = document.createElement('div'); tip.id = 'an-tip'; document.body.appendChild(tip);
  addEventListener('pointermove', function (e) { var t = e.target.closest && e.target.closest('[data-tip]'); tip.style.opacity = t ? 1 : 0; if (t) { tip.textContent = t.dataset.tip; tip.style.transform = 'translate(' + Math.max(8, Math.min(innerWidth - tip.offsetWidth - 10, e.clientX + 14)) + 'px,' + Math.max(8, e.clientY - 46) + 'px)'; } }, { passive: true });
  root.classList.add('empty'); route(true); load(); setInterval(function () { if (!document.hidden) load(); }, 60000); document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - last > 60000) load(); });
})();
