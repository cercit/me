// "Ask Sameer" chat box on the home page. Talks to the ask-sameer Supabase Edge Function.
(function () {
  var URL_ = 'https://brliajwgrhsnbgxaucsu.supabase.co/functions/v1/ask-sameer';
  var box = document.getElementById('ask');
  if (!box) return;
  var form = box.querySelector('form'), input = box.querySelector('textarea'),
      log = box.querySelector('.ask-log'), btn = box.querySelector('button[type=submit]');
  var history = [];

  function add(role, text) {
    var p = document.createElement('div');
    p.className = 'ask-msg ask-' + role;
    text.split(/\n\s*\n/).forEach(function (para) {
      var el = document.createElement('p'); el.textContent = para.trim(); p.appendChild(el);
    });
    log.appendChild(p); log.hidden = false;
    p.scrollIntoView({ block: 'nearest' });
    return p;
  }

  function ask(q) {
    q = q.trim();
    if (!q || btn.disabled) return;
    add('you', q);
    input.value = ''; btn.disabled = true;
    var wait = add('me', 'Thinking...'); wait.classList.add('ask-wait');
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, history: history.slice(-4) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        wait.remove();
        var a = d.answer || d.error || 'Something went wrong. Try again.';
        add('me', a);
        if (d.answer && !d.limited) history.push({ role: 'user', content: q }, { role: 'assistant', content: d.answer });
      })
      .catch(function () { wait.remove(); add('me', 'Chat is down for a bit. Try again later.'); })
      .then(function () { btn.disabled = false; input.focus(); });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); }
  });
  box.querySelectorAll('.ask-chips button').forEach(function (b) {
    b.addEventListener('click', function () { ask(b.textContent); });
  });
})();
