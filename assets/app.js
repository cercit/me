(() => {
  'use strict';

  const emailAddress = 'samsm@outlook.in';
  const themeStorageKey = 'sameer-portfolio-theme';

  // Light and dark: the browser decides until somebody chooses, then the choice is remembered. Neon: only by hand and only
  // for this visit (sessionStorage), its style file is fetched the moment it is chosen. assets/frame.js does the same on the small sites.
  function initTheme() {
    const root = document.documentElement;
    const buttons = [...document.querySelectorAll('[data-pick]')];
    const sky = document.querySelector('[data-sky]');
    const bolt = document.querySelector('.s-bolt');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const known = (t) => t === 'light' || t === 'dark';
    const saved = () => { try { return localStorage.getItem(themeStorageKey); } catch (_) { return null; } };
    const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
    const isNeon = () => root.dataset.look === 'neon';
    const home = () => known(saved()) ? saved() : deviceLight.matches ? 'light' : 'dark'; // where neon goes back to

    function show(theme) {
      const neon = theme === 'neon';
      root.dataset.theme = neon ? 'dark' : theme;
      if (neon) root.dataset.look = 'neon'; else delete root.dataset.look;
      if (themeColor) themeColor.content = neon ? '#070d12' : theme === 'dark' ? '#1b1c21' : '#e7e5e1';
      if (!sky) return;
      sky.dataset.pick = neon ? home() : theme === 'dark' ? 'light' : 'dark'; sky.title = sky.dataset.pick === 'dark' ? 'Dark' : 'Light';
      sky.setAttribute('aria-label', `${neon ? 'Leave neon, back to' : 'Change to'} ${sky.dataset.pick} theme`);
      bolt.setAttribute('aria-pressed', String(neon));
    }
    function pick(theme) {
      if (theme === 'neon' && isNeon()) theme = home(); // the bolt again: neon off
      try {
        if (theme === 'neon') sessionStorage.setItem('sameer-neon', '1');
        else { sessionStorage.removeItem('sameer-neon'); localStorage.setItem(themeStorageKey, theme); }
      } catch (_) { /* the switch works without storage too */ }
      if (theme !== 'neon') {
        if (!isNeon()) { root.classList.add('s-fade'); setTimeout(() => root.classList.remove('s-fade'), 700); }
        show(theme); return;
      }
      const on = () => { root.classList.add('neon-on'); show('neon'); setTimeout(() => root.classList.remove('neon-on'), 700); };
      let css = document.getElementById('neon-css');
      if (css) { on(); return; }
      css = document.createElement('link'); css.id = 'neon-css'; css.rel = 'stylesheet';
      css.href = document.querySelector('link[href*="assets/soft.css"]').href.replace('soft.css', 'neon.css');
      css.onload = on; document.head.append(css);
    }
    buttons.forEach((b) => b.addEventListener('click', () => pick(b.dataset.pick)));

    // No saved choice: keep following the device setting live
    deviceLight.addEventListener('change', (event) => { if (!isNeon() && !known(saved())) show(event.matches ? 'light' : 'dark'); });
    window.addEventListener('storage', (event) => { if (event.key === themeStorageKey && known(event.newValue) && !isNeon()) show(event.newValue); });
    show(isNeon() ? 'neon' : known(saved()) ? saved() : root.dataset.theme === 'dark' ? 'dark' : 'light');
  }

  // The top bar slides away when you scroll down and comes back when you scroll up.
  function initTopBar() {
    const bar = document.querySelector('.site-header');
    if (!bar) return;
    const root = document.documentElement;
    let last = Math.max(0, window.scrollY);
    let waiting = false;

    function show(on) {
      bar.classList.toggle('is-away', !on);
      root.classList.toggle('bar-over-page', on && window.scrollY > bar.offsetHeight);
    }

    function update() {
      waiting = false;
      const y = Math.max(0, window.scrollY); // a phone can bounce above the top
      const moved = y - last;
      if (y <= bar.offsetHeight) show(true); // near the top it always stays
      else if (Math.abs(moved) < 8) return; // a tiny movement should not make it flicker
      else show(moved < 0);
      last = y;
    }

    window.addEventListener('scroll', () => {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    bar.addEventListener('focusin', () => show(true)); // someone moving by keyboard must see where they are
    update();
  }

  function initMenu() {
    const dialog = document.getElementById('menuDialog');
    const toggle = document.getElementById('menuToggle');
    const closeButton = document.getElementById('menuClose');
    if (!dialog || !toggle) return;

    const supportsModal = typeof dialog.showModal === 'function';
    const desktop = window.matchMedia('(min-width: 1001px)');
    let focusDestination = null;
    let restoreTrigger = true;

    function isOpen() {
      return dialog.hasAttribute('open');
    }

    function focusElement(element) {
      if (!element || !element.isConnected) return;
      const needsTabIndex = !element.hasAttribute('tabindex') && !element.matches(
        'a[href], button, input, select, textarea, summary, [contenteditable="true"]'
      );

      if (needsTabIndex) {
        element.setAttribute('tabindex', '-1');
        element.addEventListener('blur', () => {
          element.removeAttribute('tabindex');
        }, { once: true });
      }

      element.focus({ preventScroll: true });
    }

    function cleanUp() {
      document.body.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    function finishClose() {
      cleanUp();
      const destination = focusDestination;
      const shouldRestore = restoreTrigger;
      focusDestination = null;
      restoreTrigger = true;

      window.requestAnimationFrame(() => {
        if (isOpen()) return;
        if (destination) {
          focusElement(destination);
        } else if (shouldRestore && toggle.getClientRects().length) {
          toggle.focus({ preventScroll: true });
        }
      });
    }

    function closeMenu({ destination = null, restore = true } = {}) {
      focusDestination = destination;
      restoreTrigger = restore;
      cleanUp();
      if (!isOpen()) return;

      if (supportsModal) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
        finishClose();
      }
    }

    function openMenu() {
      if (isOpen() || desktop.matches) return;
      focusDestination = null;
      restoreTrigger = true;

      if (supportsModal) {
        dialog.showModal();
        document.body.classList.add('menu-open');
      } else {
        dialog.setAttribute('open', '');
        dialog.setAttribute('aria-modal', 'false');
        // Older browsers use a navigation disclosure without locking the page.
      }

      toggle.setAttribute('aria-expanded', 'true');
      if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function getLinkDestination(link, event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
      if (link.target && link.target !== '_self') return null;

      try {
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin || url.pathname !== window.location.pathname
          || url.search !== window.location.search || !url.hash) return null;
        return document.getElementById(decodeURIComponent(url.hash.slice(1)));
      } catch (_) {
        return null;
      }
    }

    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      if (isOpen()) closeMenu();
      else openMenu();
    });
    if (closeButton) closeButton.addEventListener('click', () => closeMenu());

    dialog.addEventListener('close', finishClose);
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !supportsModal || !isOpen()) return;

      const focusable = [...dialog.querySelectorAll(
        'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable="true"]'
      )].filter((element) => (
        !element.matches(':disabled')
        && element.tabIndex >= 0
        && element.getClientRects().length > 0
        && window.getComputedStyle(element).visibility !== 'hidden'
        && !element.closest('[hidden], [inert], [aria-hidden="true"]')
      ));

      if (!focusable.length) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      const outsideControls = !focusable.includes(current);

      if ((event.shiftKey && (current === first || outsideControls))
        || (!event.shiftKey && (current === last || outsideControls))) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
      }
    });

    dialog.addEventListener('click', (event) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (link && dialog.contains(link)) {
        closeMenu({ destination: getLinkDestination(link, event) });
        return;
      }

      if (event.target !== dialog || !supportsModal) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMenu();
    });

    if (!supportsModal) {
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) closeMenu();
      });
    }

    function handleResize(event) {
      if (event.matches) closeMenu({ restore: false });
    }

    if (typeof desktop.addEventListener === 'function') {
      desktop.addEventListener('change', handleResize);
    } else {
      desktop.addListener(handleResize);
    }
  }

  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function initWorkFilters() {
    const controls = document.querySelector('[data-filters]');
    const searchInput = document.getElementById('workSearch');
    const buttons = [...document.querySelectorAll('[data-filter]')];
    const cards = [...document.querySelectorAll('[data-project-card]')];
    const count = document.getElementById('projectCount');
    const noResults = document.getElementById('noResults');
    const clearButton = document.getElementById('clearFilters');
    if (!controls || !cards.length) return;

    let activeFilter = 'all';
    const searchableCards = cards.map((card) => ({
      element: card,
      categories: normalize(card.dataset.category).split(/[\s,]+/),
      text: normalize(card.dataset.search || card.textContent)
    }));

    function update() {
      const terms = normalize(searchInput ? searchInput.value : '').split(/\s+/).filter(Boolean);
      let visibleCount = 0;

      searchableCards.forEach((card) => {
        const matchesCategory = activeFilter === 'all' || card.categories.includes(activeFilter);
        const matchesSearch = terms.every((term) => card.text.includes(term));
        const visible = matchesCategory && matchesSearch;
        card.element.hidden = !visible;
        if (visible) visibleCount += 1;
      });

      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter));
      });

      if (count) count.textContent = `${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'}`;
      if (noResults) noResults.hidden = visibleCount !== 0;
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        activeFilter = normalize(button.dataset.filter) || 'all';
        update();
      });
    });
    if (searchInput) searchInput.addEventListener('input', update);

    if (clearButton) {
      clearButton.addEventListener('click', () => {
        activeFilter = 'all';
        if (searchInput) searchInput.value = '';
        update();
        if (searchInput) searchInput.focus();
      });
    }

    update();
    controls.hidden = false;
  }

  function initCopyEmail() {
    const buttons = [...document.querySelectorAll('[data-copy-email]')];
    const statusTimers = new WeakMap();

    function showStatus(status, message) {
      if (!status) return;
      window.clearTimeout(statusTimers.get(status));
      status.textContent = message;
      statusTimers.set(status, window.setTimeout(() => {
        status.textContent = '';
      }, 2600));
    }

    // On success the ring closes around the button and ends in a tick, like the sign-in in the reel
    function celebrate(button) {
      if (!button.querySelector('.copy-ring')) {
        button.insertAdjacentHTML('beforeend', '<svg class="copy-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/></svg><svg class="copy-tick" viewBox="0 0 44 44" aria-hidden="true"><path pathLength="24" d="M14.5 22.8l5 5 10-10.6"/></svg>');
        void button.offsetWidth;
      }
      button.classList.add('is-copied');
      window.setTimeout(() => button.classList.remove('is-copied'), 2600);
    }

    buttons.forEach((button) => {
      button.addEventListener('click', async () => {
        const status = button.parentElement.querySelector('[data-copy-status]')
          || document.querySelector('[data-copy-status]');

        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          showStatus(status, `Copy unavailable here. Email: ${emailAddress}.`);
          return;
        }

        try {
          await navigator.clipboard.writeText(emailAddress);
          celebrate(button);
          showStatus(status, 'Email copied.');
        } catch (_) {
          showStatus(status, `Copy failed. Email: ${emailAddress}.`);
        }
      });
    });
  }

  function initReveal() {
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (!motionOk || !('IntersectionObserver' in window)) return;

    const cards = '.lead, .mini > a, .h-roles, .kit, .notes-pane, .row-list a, .career-list, .approach-grid, .education, .next-card, .ct';
    const flat = '.h-story-intro, .about-section > div:first-child, .offscreen, .case-section';
    const targets = [...document.querySelectorAll(`${cards}, ${flat}`)];
    if (!targets.length) return;

    targets.forEach((el, i) => {
      el.classList.add('reveal');
      if (el.matches(flat)) el.classList.add('flat');
      el.style.setProperty('--reveal-delay', `${(i % 4) * 70}ms`);
    });

    // The class is only needed while the element fades in. Removing it
    // afterwards leaves hover and filter styles to the normal rules.
    function settle(el) {
      el.classList.remove('reveal', 'is-visible', 'flat');
      el.style.removeProperty('--reveal-delay');
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        observer.unobserve(el);
        el.classList.add('is-visible');
        window.setTimeout(() => settle(el), 1200);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((el) => observer.observe(el));

    // Safety net: if the observer never fires, nothing stays hidden.
    window.setTimeout(() => {
      targets.forEach((el) => { observer.unobserve(el); settle(el); });
    }, 4000);
  }

  function init() {
    initTheme();
    initReveal();
    initTopBar();
    initMenu();
    initWorkFilters();
    initCopyEmail();
    document.documentElement.classList.add('enhanced');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
