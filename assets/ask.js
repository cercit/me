// "Chat with Sameer": floating button + iMessage-style chat window on every page.
// Talks to the ask-sameer Supabase Edge Function. No preloaded questions.
(function () {
  var URL_ = 'https://brliajwgrhsnbgxaucsu.supabase.co/functions/v1/ask-sameer';
  if (document.getElementById('cws')) return;

  var css = '' +
    '#cws-btn{position:fixed;right:22px;bottom:22px;z-index:90;display:flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border:0;border-radius:999px;background:#0a84ff;color:#fff;font:600 16px/1.2 var(--font,"DM Sans",Arial,sans-serif);box-shadow:0 10px 30px #0006;cursor:pointer;transition:transform .2s}' +
    '#cws-btn:hover{transform:translateY(-2px)}#cws-btn svg{flex:none}' +
    '#cws-btn[aria-expanded=true]{display:none}' +
    '#cws{position:fixed;right:22px;bottom:22px;z-index:91;width:380px;height:min(600px,calc(100vh - 44px));display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:var(--cws-bg);color:var(--cws-ink);box-shadow:0 24px 70px #0008;border:1px solid var(--cws-line);font-family:var(--font,"DM Sans",Arial,sans-serif)}' +
    '#cws[hidden]{display:none}' +
    '#cws{--cws-bg:#000;--cws-head:#1c1c1e;--cws-ink:#f5f5f7;--cws-muted:#98989f;--cws-line:#2c2c2e;--cws-them:#26252a;--cws-field:#1c1c1e}' +
    '[data-theme=light] #cws{--cws-bg:#fff;--cws-head:#f6f6f6;--cws-ink:#111;--cws-muted:#6e6e73;--cws-line:#e3e3e6;--cws-them:#e9e9eb;--cws-field:#fff}' +
    '.cws-top{display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--cws-head);border-bottom:1px solid var(--cws-line)}' +
    '.cws-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(#a2a2a8,#7d7d84);color:#fff;font-weight:600;font-size:16px;flex:none}' +
    '.cws-who{flex:1;min-width:0}.cws-who b{display:block;font-size:16px;font-weight:600;line-height:1.2}.cws-who small{display:block;font-size:12px;color:var(--cws-muted);line-height:1.4}' +
    '.cws-x{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:var(--cws-muted);font-size:22px;line-height:1;cursor:pointer}.cws-x:hover{background:var(--cws-line)}' +
    '.cws-log{flex:1;overflow-y:auto;padding:16px 12px 8px;display:flex;flex-direction:column;gap:4px;overscroll-behavior:contain}' +
    '.cws-m{max-width:78%;padding:8px 13px;border-radius:19px;font-size:15px;line-height:1.4;word-wrap:break-word;white-space:pre-wrap}' +
    '.cws-m p{margin:0}.cws-m p+p{margin-top:8px}' +
    '.cws-you{align-self:flex-end;background:#0a84ff;color:#fff;border-bottom-right-radius:6px}' +
    '.cws-me{align-self:flex-start;background:var(--cws-them);color:var(--cws-ink);border-bottom-left-radius:6px}' +
    '.cws-you+.cws-me,.cws-me+.cws-you{margin-top:8px}' +
    '.cws-dots{display:flex;gap:4px;padding:12px 14px}.cws-dots i{width:7px;height:7px;border-radius:50%;background:var(--cws-muted);animation:cws-b 1.2s infinite}.cws-dots i:nth-child(2){animation-delay:.15s}.cws-dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes cws-b{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}' +
    '.cws-note{text-align:center;font-size:11px;color:var(--cws-muted);padding:2px 16px 6px}' +
    '.cws-form{display:flex;align-items:flex-end;gap:8px;padding:8px 10px 12px;border-top:1px solid var(--cws-line)}' +
    '.cws-form textarea{flex:1;resize:none;max-height:110px;min-height:36px;padding:8px 14px;border:1px solid var(--cws-line);border-radius:18px;background:var(--cws-field);color:var(--cws-ink);font-size:15px;line-height:1.35;font-family:inherit;outline:none;overflow:hidden}' +
    '.cws-form textarea:focus{border-color:#0a84ff}' +
    '.cws-send{width:34px;height:34px;flex:none;border:0;border-radius:50%;background:#0a84ff;color:#fff;display:grid;place-items:center;cursor:pointer}.cws-send:disabled{opacity:.4;cursor:default}' +
    '@media (max-width:520px){#cws{right:0;bottom:0;width:100%;height:100%;border-radius:0;border:0}#cws-btn{right:14px;bottom:14px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bubble = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.6 3.4 6.1-.2 1.4-.9 2.7-1.9 3.6 2 0 3.9-.7 5.3-1.8.9.2 2 .3 3.2.3 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>';
  var btn = document.createElement('button');
  btn.id = 'cws-btn'; btn.type = 'button';
  btn.setAttribute('aria-controls', 'cws'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = bubble + '<span>Chat with Sameer</span>';

  var box = document.createElement('section');
  box.id = 'cws'; box.hidden = true; box.setAttribute('aria-label', 'Chat with Sameer');
  box.innerHTML =
    '<div class="cws-top"><span class="cws-av" aria-hidden="true">S</span><div class="cws-who"><b>Sameer</b><small>Answers from my public notes. Can be wrong.</small></div><button class="cws-x" type="button" aria-label="Close chat">&times;</button></div>' +
    '<div class="cws-log" aria-live="polite"></div>' +
    '<form class="cws-form"><label class="sr-only" for="cws-q">Message</label><textarea id="cws-q" rows="1" maxlength="500" placeholder="Message"></textarea>' +
    '<button class="cws-send" type="submit" aria-label="Send"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>';

  document.body.appendChild(btn); document.body.appendChild(box);

  var log = box.querySelector('.cws-log'), form = box.querySelector('form'),
      input = box.querySelector('textarea'), send = box.querySelector('.cws-send');
  var history = [], busy = false;

  function open() { box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus(); }
  function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', open);
  box.querySelector('.cws-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });

  function add(role, text) {
    var m = document.createElement('div');
    m.className = 'cws-m cws-' + role;
    String(text).split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement('p'); p.textContent = para.trim(); m.appendChild(p);
    });
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    return m;
  }
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; }

  function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true; send.disabled = true;
    add('you', q);
    input.value = ''; grow();
    var dots = document.createElement('div');
    dots.className = 'cws-m cws-me cws-dots'; dots.innerHTML = '<i></i><i></i><i></i>';
    dots.setAttribute('aria-label', 'Sameer is typing');
    log.appendChild(dots); log.scrollTop = log.scrollHeight;
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, history: history.slice(-4) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        dots.remove();
        add('me', d.answer || d.error || 'Something went wrong. Try again.');
        if (d.answer && !d.limited) history.push({ role: 'user', content: q }, { role: 'assistant', content: d.answer });
      })
      .catch(function () { dots.remove(); add('me', 'Chat is down for a bit. Try again later.'); })
      .then(function () { busy = false; send.disabled = false; input.focus(); });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  input.addEventListener('input', grow);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); }
  });
})();
