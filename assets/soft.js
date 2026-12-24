/* Soft UI kit, the moving part. Loaded by the main pages and by any sub-site that uses tabs.
   <span class="s-seg" data-seg>   links or buttons; the chosen one has aria-current, aria-pressed=true or aria-selected=true.
        A raised pill slides to the chosen one. With data-seg="hover" it also visits the one under the mouse.
   data-spy   the links point to parts of this page (#id): the one you are reading becomes the chosen one. */
(function () {
  'use strict';
  if (window.softSeg) return;
  var CHOSEN = '[aria-current]:not([aria-current=false]),[aria-pressed=true],[aria-selected=true]';

  function seg(el) {
    if (el.dataset.segReady) return;
    el.dataset.segReady = '1';
    var pill = document.createElement('span');
    pill.className = 's-pill'; pill.setAttribute('aria-hidden', 'true');
    el.insertBefore(pill, el.firstChild);
    el.classList.add('has-pill');
    function place(target, jump) {
      if (!target || !target.offsetWidth) { pill.style.opacity = 0; return; }
      var tall = getComputedStyle(el).flexDirection === 'column', hidden = pill.style.opacity !== '1';
      if (jump || hidden) pill.style.transition = 'none';
      if (tall) { pill.style.left = target.offsetLeft + 'px'; pill.style.width = target.offsetWidth + 'px'; pill.style.height = target.offsetHeight + 'px'; pill.style.transform = 'translateY(' + target.offsetTop + 'px)'; }
      else {
        pill.style.width = target.offsetWidth + 'px'; pill.style.height = target.offsetHeight + 'px'; pill.style.top = '0'; pill.style.bottom = 'auto'; // tabs may wrap to a second line
        pill.style.transform = 'translate(' + target.offsetLeft + 'px,' + target.offsetTop + 'px)';
      }
      if (jump || hidden) { void pill.offsetWidth; pill.style.transition = ''; }
      pill.style.opacity = 1;
    }
    function chosen() { return el.querySelector(CHOSEN); }
    function rest(jump) { place(chosen(), jump === true); }
    rest(true);
    new MutationObserver(function () { rest(); }).observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed', 'aria-selected', 'hidden'] });
    if (window.ResizeObserver) new ResizeObserver(function () { rest(true); }).observe(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { rest(true); });
    if (el.dataset.seg === 'hover' && matchMedia('(hover:hover)').matches) {
      el.addEventListener('mouseover', function (e) { var t = e.target.closest('a,button'); if (t && el.contains(t)) place(t); });
      el.addEventListener('mouseleave', function () { rest(); });
    }
  }

  function spy(el) {
    var links = [].slice.call(el.querySelectorAll('a[href^="#"]')).map(function (a) { return { a: a, to: document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))) }; }).filter(function (x) { return x.to; });
    if (!links.length) return;
    var waiting = false;
    function look() {
      waiting = false;
      var line = innerHeight * .38, now = null;
      links.forEach(function (x) { if (x.to.getBoundingClientRect().top <= line) now = x; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0) now = links[links.length - 1];
      links.forEach(function (x) { if (x === now) { if (!x.a.hasAttribute('aria-current')) x.a.setAttribute('aria-current', 'true'); } else x.a.removeAttribute('aria-current'); });
    }
    addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(look); } }, { passive: true });
    addEventListener('resize', look);
    look();
  }

  window.softSeg = seg; window.softSpy = spy;
  function start() {
    [].forEach.call(document.querySelectorAll('[data-spy]'), spy);
    [].forEach.call(document.querySelectorAll('[data-seg],.toc'), seg);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
