/* (c) 2026-2027 Sameer Shreenivas Mittimani, https://samsm.vercel.app/
   Credit on copy, for every site here: nothing shows on the page, but text copied from it carries the author and the link.
   Main pages load this file themselves; sub-sites get it from gtm.js. Short selections, code, form fields, the chat
   and the resume tailor (there the text belongs to the visitor) are left alone, so they paste clean. */
(function (d) {
  if (window.smCredit || /^\/resume-rag(\/|$)/.test(location.pathname) || /^samsm-resume-rag\./.test(location.hostname)) return;
  window.smCredit = 1;
  var KEEP = 'pre, code, input, textarea, [contenteditable], #cws-host';
  d.addEventListener('copy', function (e) {
    var sel = getSelection(), text = String(sel);
    if (!e.clipboardData || e.defaultPrevented || !sel.rangeCount || text.trim().length < 80) return;
    var range = sel.getRangeAt(0), node = range.commonAncestorContainer, el = node.nodeType === 1 ? node : node.parentElement;
    if ((el && el.closest(KEEP)) || (e.target && e.target.closest && e.target.closest(KEEP))) return;
    var canon = d.querySelector('link[rel="canonical"]'), link = (canon && canon.href) || location.href.split(/[?#]/)[0];
    var box = d.createElement('div'), p = d.createElement('p'), a = d.createElement('a'), by = 'Source: Sameer Shreenivas Mittimani, ';
    box.append(range.cloneContents());
    box.querySelectorAll('script, style').forEach(function (x) { x.remove(); });
    box.querySelectorAll('a[href]').forEach(function (x) { x.href = x.href; });
    box.querySelectorAll('img[src]').forEach(function (x) { x.src = x.src; });
    a.href = link; a.textContent = link; p.append(by, a); box.append(p);
    e.clipboardData.setData('text/plain', text + '\n\n' + by + link);
    e.clipboardData.setData('text/html', box.innerHTML);
    e.preventDefault();
  });
})(document);
