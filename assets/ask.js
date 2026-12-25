// "Chat with Sameer": floating button + iMessage-style chat window on every page.
// Talks to the ask-sameer Supabase Edge Function. No preloaded questions.
// It lives in a shadow root, so the styles of the site it sits on (15 different sites) can't change how it looks,
// and its own styles can't leak out. Keep every style in the css string below.
(function () {
  var URL_ = 'https://brliajwgrhsnbgxaucsu.supabase.co/functions/v1/ask-sameer';
  if (document.getElementById('cws-host')) return;
  if (window.self !== window.top) return; // a page of ours shown inside another one (HireMate strategy): the outer page already has the chat
  var me = document.currentScript && document.currentScript.src;
  var PHOTO = me ? me.replace(/ask\.js.*$/, 'images/chat-avatar.jpg') : 'assets/images/chat-avatar.jpg';

  var BASE = PHOTO.replace(/images\/chat-avatar\.jpg$/, '');
  // The chat brings its own font: a sub-site may not have DM Sans.
  try { new FontFace('DM Sans Chat', 'url("' + new URL(BASE + 'fonts/font-1.woff2', location.href).href + '") format("woff2")', { weight: '400 700' }).load().then(function (f) { document.fonts.add(f); }, function () {}); } catch (e) {}

  // The look is the soft kit (assets/soft.css): one surface, raised and pressed shapes, one orange accent. The same values are
  // repeated here because this widget also sits on sites that do not load the kit.
  var FONT = '"DM Sans Chat","DM Sans",Arial,sans-serif';
  var css = '' +
    ':host{all:initial!important}*{box-sizing:border-box}button,textarea{margin:0;letter-spacing:normal;text-transform:none}svg{display:block;flex:none}img{max-width:none}' +
    '.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '#cws-btn,#cws{--bg:#1b1c21;--face:#26272c;--lo:rgb(0 0 0 / .46);--hi:rgb(255 255 255 / .055);--rim:rgb(255 255 255 / .06);color-scheme:dark;--ink:#ecebe6;--ink2:#c6c5c2;--muted:#aeadaf;--accent:#ff5a36;--ain:#ff8568;--line:linear-gradient(rgb(0 0 0 / .5) 0 1px,rgb(255 255 255 / .07) 1px 2px)}' +
    '#cws-btn.cws-light,#cws.cws-light{--bg:#e7e5e1;--face:#eeece8;--lo:rgb(139 129 122 / .42);--hi:rgb(255 255 255 / .85);--rim:rgb(255 255 255 / 0);color-scheme:light;--ink:#29282a;--ink2:#494642;--muted:#57534e;--ain:#b3320f;--line:linear-gradient(rgb(139 129 122 / .34) 0 1px,rgb(255 255 255 / .9) 1px 2px)}' +
    '#cws-btn,#cws{--up1:3px 3px 7px var(--lo),-3px -3px 7px var(--hi);--up2:5px 5px 12px var(--lo),-5px -5px 12px var(--hi);--in1:inset 2.5px 2.5px 5px var(--lo),inset -2.5px -2.5px 5px var(--hi);--in2:inset 4px 4px 9px var(--lo),inset -4px -4px 9px var(--hi)}' +
    // neon (assets/neon.css): thin teal lines instead of shadows, green for what you press
    '#cws-btn.cws-neon,#cws.cws-neon{--bg:#070d12;--face:#0e2228;--lo:rgb(0 0 0 / .5);--hi:rgb(79 216 208 / .03);--rim:rgb(255 255 255 / 0);--ink:#f2fbf8;--ink2:#c5d6d3;--muted:#97b1af;--accent:#55f0a0;--ain:#55f0a0;--line:linear-gradient(transparent 0 1px,rgb(79 216 208 / .24) 1px 2px);--up1:inset 0 0 0 1px rgb(79 216 208 / .5);--up2:inset 0 0 0 1.5px rgb(79 216 208 / .6),0 0 14px rgb(79 216 208 / .16);--in1:inset 0 0 0 1px rgb(79 216 208 / .4);--in2:inset 0 0 0 1px rgb(79 216 208 / .4)}@media (min-width:521px){#cws.cws-neon:not(.cws-full){box-shadow:0 0 0 1.5px rgb(79 216 208 / .6),0 0 30px rgb(85 240 160 / .16),0 26px 70px rgb(0 0 0 / .5)}}#cws.cws-neon .cws-you{background:rgb(85 240 160 / .1);box-shadow:inset 0 0 0 1px rgb(85 240 160 / .5)}#cws.cws-neon .cws-send{color:#04140d;box-shadow:0 0 14px rgb(85 240 160 / .4)}' +
    '#cws-btn{position:fixed;right:clamp(8px,calc(50vw - 698px),22px);bottom:22px;z-index:90;display:flex;align-items:center;gap:11px;padding:7px 22px 7px 7px;border:0;border-radius:999px;background:var(--bg);color:var(--ink);font:600 16.5px/1.2 ' + FONT + ';box-shadow:var(--up2),0 10px 26px rgb(0 0 0 / .16),inset 0 0 0 1px var(--rim),inset 1px 1px 1px var(--rim);cursor:pointer;transition:box-shadow .22s ease,color .2s ease,transform .28s ease}' +
    '#cws-btn:hover{color:var(--ain)}#cws-btn:active{box-shadow:var(--in2)}#cws-btn img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:center;box-shadow:0 0 0 2.5px var(--bg),0 0 0 4.5px var(--accent)}#cws-btn .cws-btn-t{padding-left:4px}' +
    '#cws-btn:focus-visible,#cws button:focus-visible,#cws a:focus-visible{outline:3px solid var(--ain);outline-offset:3px}' +
    '#cws-btn[aria-expanded=true]{display:none}' +
    '@media (max-width:1000px){#cws-btn.cws-tuck:not(:focus-visible){transform:translateX(calc(50% + 8px))}#cws-btn.cws-away:not(:focus-visible){transform:translateY(calc(100% + 44px))}}' + // no free margin here: on the first screen of a page only half of it looks in from the edge, and it leaves while you read on
    '@media (min-width:521px){#cws-btn .cws-btn-t{max-width:180px;overflow:hidden;white-space:nowrap;transition:max-width .25s,padding .25s}#cws-btn.cws-small:not(:hover):not(:focus-visible){padding:7px;gap:0}#cws-btn.cws-small:not(:hover):not(:focus-visible) .cws-btn-t{max-width:0;padding:0}}' +
    '#cws{position:fixed;right:22px;bottom:22px;z-index:2147483000;width:420px;height:min(660px,calc(100vh - 44px));display:flex;flex-direction:column;border-radius:36px;overflow:hidden;background:var(--bg);color:var(--ink);box-shadow:0 26px 70px rgb(0 0 0 / .34),inset 1px 1px 1px var(--hi);border:0;font-size:18px;line-height:1.65;text-align:left;font-family:' + FONT + '}' +
    '#cws[hidden]{display:none}#cws:focus{outline:0}' +
    '#cws.cws-full{right:0;bottom:0;width:100%;height:100%;border-radius:0;box-shadow:none}' +
    '#cws.cws-full .cws-log,#cws.cws-full .cws-form{width:min(820px,100%);margin-inline:auto}' +
    '#cws>.cws-card{border-radius:inherit}' +
    '.cws-top{position:absolute;inset:0 0 auto;z-index:1;display:flex;justify-content:space-between;align-items:flex-start;padding:12px 12px 0;pointer-events:none}.cws-top>*{pointer-events:auto}' +   // floats over the messages, like in a message app: the text scrolls away under it
    '.cws-top::before{content:"";position:absolute;z-index:-1;inset:0 0 -20px;pointer-events:none;background:linear-gradient(var(--bg) 26%,transparent);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);-webkit-mask-image:linear-gradient(#000 58%,transparent);mask-image:linear-gradient(#000 58%,transparent)}' +
    '.cws-ic{width:44px;height:44px;border:0;border-radius:50%;background:var(--bg);color:var(--ink);box-shadow:var(--up1);display:grid;place-items:center;cursor:pointer;flex:none;transition:box-shadow .2s ease,color .2s ease}.cws-ic:hover{color:var(--ain)}.cws-ic:active{box-shadow:var(--in1)}' +
    '.cws-id{display:flex;flex-direction:column;align-items:center;background:none;border:0;padding:0;color:var(--ink);cursor:pointer;font:inherit;border-radius:24px}' +
    '.cws-id img{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:center;box-shadow:0 0 0 2px var(--bg),0 0 0 3.5px var(--accent)}' +
    '.cws-pill{margin-top:-4px;display:inline-flex;align-items:center;gap:4px;padding:2px 13px;border-radius:999px;background:var(--face);box-shadow:var(--up1);font-size:15px;line-height:1.5;font-weight:700;position:relative}' +
    '.cws-pill i{font-style:normal;color:var(--ain);font-weight:400}' +
    '.cws-card{position:absolute;inset:0;z-index:2;background:var(--bg);overflow-y:auto;padding:18px 20px 26px;display:flex;flex-direction:column;align-items:center}' +
    '.cws-card[hidden]{display:none}.cws-card .cws-ic{align-self:flex-start}' +
    '.cws-card img{width:156px;height:156px;padding:22px;border-radius:50%;object-fit:cover;object-position:center;margin-top:-24px;box-shadow:inset 7px 7px 14px var(--lo),inset -7px -7px 14px var(--hi)}' +
    '.cws-card h3{font-size:28px;font-weight:700;margin:14px 0 18px;letter-spacing:-.045em;line-height:1.1}' +
    '.cws-acts{display:flex;gap:18px;margin-bottom:26px}.cws-acts a{width:58px;height:58px;border-radius:50%;background:var(--bg);color:var(--ink);box-shadow:var(--up2);display:grid;place-items:center}.cws-acts a:hover{color:var(--ain)}.cws-acts a:active{box-shadow:var(--in2)}' +
    '.cws-rows{width:100%;border-radius:26px;overflow:hidden;box-shadow:var(--in2);padding:6px 0}' +
    '.cws-rows a{display:block;padding:11px 24px;color:var(--ink);text-decoration:none;background:var(--line) bottom/calc(100% - 48px) 2px no-repeat}.cws-rows a:last-child{background:none}.cws-rows a:hover span{color:var(--ain)}' +
    '.cws-rows small{display:block;font-size:13px;color:var(--muted)}.cws-rows span{display:block;font-size:17px;word-break:break-all}' +
    '.cws-log{position:relative;flex:1;overflow-y:auto;padding:102px 14px 6px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--muted) transparent}' +
    '.cws-m{max-width:88%;padding:9px 16px;border-radius:21px;font-size:17px;line-height:1.45;word-wrap:break-word}' +
    '.cws-hi{align-self:center;max-width:94%;margin:0 0 8px;text-align:center;font-size:14px;line-height:1.4;color:var(--muted)}' +
    '.cws-m p{margin:0}.cws-m p+p{margin-top:10px}' +
    '.cws-you{align-self:flex-end;background:var(--bg);color:var(--ink);box-shadow:var(--in2);border-bottom-right-radius:8px}' +
    '.cws-tk{display:inline-flex;vertical-align:-1px;margin-left:8px;color:var(--muted)}.cws-tk.cws-read{color:var(--accent)}.cws-tk.cws-fail{color:#e5484d}' +
    '.cws-err{align-self:flex-end;font-size:13px;color:var(--ain);padding:2px 4px 0}' +
    '.cws-links{align-self:flex-start;display:flex;flex-wrap:wrap;gap:12px;margin:4px 0 6px}.cws-link{font:inherit;font-size:14px;font-weight:600;line-height:1.4;color:var(--ink);background:var(--bg);box-shadow:var(--up1);border-radius:999px;padding:7px 15px;text-decoration:none}.cws-link:hover{color:var(--ain)}.cws-link:active{box-shadow:var(--in1)}.cws-inl{color:inherit;text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:3px;font-weight:600}' +
    '.cws-me{align-self:flex-start;background:var(--face);color:var(--ink);box-shadow:var(--up1);border-bottom-left-radius:8px}' +
    '.cws-you+.cws-me,.cws-me+.cws-you,.cws-err+.cws-you{margin-top:10px}' +
    '.cws-dots{display:flex;align-items:center;gap:6px;padding:13px 18px;min-height:20px}.cws-dots span{font-size:15px;color:var(--muted);white-space:nowrap;animation:cws-in .35s ease-out}.cws-dots span:not(:empty){margin-left:6px}@keyframes cws-in{from{opacity:0;transform:translateY(4px)}}.cws-dots i{width:7px;height:7px;border-radius:9px;background:var(--muted);animation:cws-b 1.2s infinite}.cws-dots i:nth-child(2){animation-delay:.2s}.cws-dots i:nth-child(3){animation-delay:.4s}' +
    '@keyframes cws-b{0%,60%,100%{width:7px;background:var(--muted);opacity:.5}30%{width:17px;background:var(--accent);opacity:1}}' + // the reel's step dots: the current one stretches
    '.cws-more{width:48px;height:48px}.cws-more svg{transition:transform .2s ease}.cws-more[aria-expanded=true]{color:var(--ain);box-shadow:var(--in1)}.cws-more[aria-expanded=true] svg{transform:rotate(45deg)}' +
    '.cws-tools{position:absolute;left:10px;bottom:calc(100% + 2px);z-index:2;display:grid;min-width:216px;padding:8px;border-radius:24px;background:var(--bg);box-shadow:var(--up2),0 14px 34px rgb(0 0 0 / .3),inset 0 0 0 1px var(--rim)}.cws-tools[hidden]{display:none}' +
    '.cws-tools button{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 16px;border:0;border-radius:17px;background:none;color:var(--ink);font:inherit;font-size:16px;font-weight:600;cursor:pointer}.cws-tools button svg{width:18px;height:18px;color:var(--ain)}.cws-tools button:hover:not(:disabled){box-shadow:var(--in1)}.cws-tools button:disabled{opacity:.45;cursor:default}' +
    '.cws-rate{align-self:flex-start;display:flex;gap:12px;margin:6px 0 8px}.cws-rate button{font:inherit;font-size:15px;color:var(--ink);background:var(--bg);box-shadow:var(--up1);border:0;border-radius:999px;padding:6px 16px;cursor:pointer}.cws-rate button:hover:not(:disabled){color:var(--ain)}.cws-rate button:disabled{opacity:.5;cursor:default}.cws-rate button.cws-on{opacity:1;box-shadow:var(--in1);color:var(--ain)}' +
    '.cws-form{position:relative;display:flex;align-items:flex-end;gap:10px;padding:8px 12px 12px;box-sizing:border-box}.cws-field{position:relative;flex:1;min-width:0;display:flex}' +
    '.cws-form textarea{flex:1;resize:none;max-height:120px;min-height:48px;padding:12px 54px 12px 20px;border:0;border-radius:24px;background:var(--bg);color:var(--ink);box-shadow:var(--in2);font-size:17px;line-height:1.4;font-family:inherit;outline:none;overflow:hidden}.cws-form textarea::placeholder{color:var(--muted);opacity:1}' +
    '.cws-form textarea:focus{outline:2px solid var(--accent);outline-offset:1px}' +
    '.cws-send{position:absolute;right:5px;bottom:5px;width:38px;height:38px;border:0;border-radius:50%;background:var(--accent);color:#1f0a04;box-shadow:2px 2px 6px var(--lo),inset 1.5px 1.5px 2px rgb(255 255 255 / .38),inset -2px -2px 5px rgb(0 0 0 / .16);display:grid;place-items:center;cursor:pointer}.cws-send::before{content:"";position:absolute;inset:-5px}.cws-send:active{box-shadow:inset 3px 3px 7px rgb(0 0 0 / .32),inset -2px -2px 6px rgb(255 255 255 / .25)}.cws-send:disabled{background:none;color:var(--muted);box-shadow:none;cursor:default}' +
    // little height (keyboard open, phone on its side): picture and name share one line with the cross, the messages get the room
    '.cws-low .cws-top{padding-top:8px}.cws-low .cws-id{flex-direction:row;gap:10px;height:44px;padding:0 15px 0 7px;background:var(--face);box-shadow:var(--up1)}.cws-low .cws-id img{width:30px;height:30px}.cws-low .cws-pill{margin:0;padding:0;background:none;box-shadow:none}.cws-low .cws-top::before{inset:0 0 -16px;background:linear-gradient(var(--bg) 66%,transparent);-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)}.cws-low .cws-log{padding-top:66px}.cws-low .cws-form{padding:6px 12px 8px}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}' +
    '@media (max-width:520px){#cws{right:0;bottom:0;width:100%;height:100%;border-radius:0;box-shadow:none}#cws-btn{right:14px;bottom:14px;padding:6px;gap:0}#cws-btn img{width:44px;height:44px}#cws-btn .cws-btn-t{display:none}.cws-full-btn{visibility:hidden}}' +
    '@media (max-height:520px) and (pointer:coarse){#cws{right:0;bottom:0;width:100%;height:100%;border-radius:0;box-shadow:none}.cws-full-btn{visibility:hidden}}'; // a phone on its side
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
  var ICON_PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var ICON_DL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var ICON_FB = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11v9H4v-9h3zm0 0l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/></svg>';
  var TICK2 ='<svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6.5l3.5 3.5L12 2.5M8 9.5l.5.5L16 2.5"/></svg>';

  var btn = document.createElement('button');
  btn.id = 'cws-btn'; btn.type = 'button';
  btn.setAttribute('aria-controls', 'cws'); btn.setAttribute('aria-label', 'Ask Sameer\u2019s AI'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<img src="' + PHOTO + '" alt="" width="38" height="38"><span class="cws-btn-t">Ask Sameer\u2019s AI</span>';
  // It must not cover the page. PC: the pill with words greets you on the home page only, and becomes the round picture once you scroll;
  // everywhere else it is round from the start and stands in the free margin. Mouse over it, or Tab, and the words slide out.
  // Phone and tablet: on the first screen of every page but the home page only half of it looks in from the right edge (cws-tuck), so it covers no words;
  // it slides away while you scroll down and comes back in full when you scroll up, at the end of the page, or with Tab.
  var HOME = location.href.split(/[?#]/)[0].replace(/index\.html$/, '') === new URL(BASE + '../', location.href).href;
  if (!HOME || window.innerWidth <= 1000) btn.classList.add('cws-small');
  if (!HOME && window.scrollY < 80) btn.classList.add('cws-tuck');
  var lastY = Math.max(0, window.scrollY), waiting = false;
  function place() {
    waiting = false;
    var y = Math.max(0, window.scrollY), d = y - lastY, end = y + window.innerHeight >= document.documentElement.scrollHeight - 60;
    if (y > 200 || !HOME || window.innerWidth <= 1000) btn.classList.add('cws-small'); else btn.classList.remove('cws-small');
    btn.classList.toggle('cws-tuck', !HOME && y < 80 && !end);
    if (y < 80 || end) btn.classList.remove('cws-away');
    else if (Math.abs(d) < 8) return; // a trembling finger is not a direction
    else btn.classList.toggle('cws-away', d > 0);
    lastY = y;
  }
  window.addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(place); } }, { passive: true });

  var box = document.createElement('section');
  box.id = 'cws'; box.hidden = true; box.setAttribute('aria-label', 'Chat with Sameer\u2019s AI');
  box.innerHTML =
    '<div class="cws-top"><button class="cws-ic cws-x" type="button" aria-label="Close chat">' + ICON_X + '</button>' +
    '<button class="cws-id" type="button" aria-label="Contact details for Sameer"><img src="' + PHOTO + '" alt="" width="52" height="52"><span class="cws-pill">Sameer <i>&rsaquo;</i></span></button>' +
    '<button class="cws-ic cws-full-btn" type="button" aria-label="Full screen">' + ICON_FULL + '</button></div>' +
    '<div class="cws-card" hidden><button class="cws-ic cws-back" type="button" aria-label="Back to chat">' + ICON_BACK + '</button>' +
    '<img src="' + PHOTO + '" alt="Sameer Mittimani" width="120" height="120"><h3>Sameer Mittimani</h3>' +
    '<div class="cws-acts"><a href="mailto:samsm@outlook.in" aria-label="Email">' + ICON_MAIL + '</a><a href="https://www.linkedin.com/in/sameersm" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICON_IN + '</a><a href="https://github.com/cercit" target="_blank" rel="noopener" aria-label="GitHub">' + ICON_GH + '</a><a href="https://samsm.vercel.app" target="_blank" rel="noopener" aria-label="Website">' + ICON_WEB + '</a></div>' +
    '<div class="cws-rows">' + LINKS.map(function (l) { return '<a href="' + l[2] + '"' + (l[2].indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '') + '><small>' + l[0] + '</small><span>' + l[1] + '</span></a>'; }).join('') + '</div></div>' +
    '<div class="cws-log" aria-live="polite"><p class="cws-hi">You are chatting with an AI version of Sameer.<br>It answers from his public work and notes.</p><div class="cws-m cws-me cws-first"><p>Hi! Ask me about my work, my projects or my class notes.</p></div></div>' +
    '<form class="cws-form"><div class="cws-tools" id="cws-tools" hidden><button type="button" class="cws-dl" disabled>' + ICON_DL + 'Download chat</button><button type="button" class="cws-fb">' + ICON_FB + 'Give feedback</button></div>' +
    '<button class="cws-ic cws-more" type="button" aria-label="More: download chat, give feedback" aria-expanded="false" aria-controls="cws-tools">' + ICON_PLUS + '</button>' +
    '<div class="cws-field"><label class="sr-only" for="cws-q">Message</label><textarea id="cws-q" rows="1" maxlength="500" placeholder="Message"></textarea>' +
    '<button class="cws-send" type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div></form>';

  root.appendChild(btn); root.appendChild(box); document.body.appendChild(host);

  var log = box.querySelector('.cws-log'), form = box.querySelector('form'),
      input = box.querySelector('textarea'), send = box.querySelector('.cws-send'),
      fullBtn = box.querySelector('.cws-full-btn');
  var history = [], busy = false, LIMIT = 25;
  var tools = box.querySelector('.cws-tools'), more = box.querySelector('.cws-more');
  function menu(on) { tools.hidden = !on; more.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  more.addEventListener('click', function () { menu(tools.hidden); if (!tools.hidden) tools.querySelector('button:not(:disabled)').focus(); });
  tools.addEventListener('click', function (e) { if (e.target.closest('button')) menu(false); });
  box.addEventListener('pointerdown', function (e) { if (!tools.hidden && !e.target.closest('.cws-tools,.cws-more')) menu(false); });
  // Every message with its time, kept only in this browser tab, for "Download chat".
  var transcript = [], rated = false, fb = null; // fb: {rating} while waiting for the typed feedback
  function used() { try { return +sessionStorage.getItem('cws-n') || 0; } catch (e) { return 0; } }
  // for the site's own counter: that a question was asked, answered (after how long) or failed. Never the words
  function tell(k, n) { try { dispatchEvent(new CustomEvent('sm-chat', { detail: [k, n] })); } catch (e) {} }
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
  // iPhone (iOS 26): the page shines through the address bar and the bar above the keyboard, and nothing of a fixed box is
  // drawn there. So as long as the chat fills the screen, the page itself is out of sight; only its background stays.
  var TOUCH = window.matchMedia('(pointer:coarse)').matches, vv = window.visualViewport;
  var FILLS = window.matchMedia('(max-width:520px),(max-height:520px) and (pointer:coarse)'); // the same two sizes as in the css above
  var hush = document.createElement('style'); hush.textContent = '@media screen{body *:not(#cws-host){visibility:hidden!important}}';
  function fit() {
    var full = TOUCH && !box.hidden && (FILLS.matches || box.classList.contains('cws-full')), on = full && vv && vv.scale < 1.05;
    box.style.top = on ? vv.offsetTop + 'px' : ''; box.style.bottom = on ? 'auto' : ''; box.style.height = on ? vv.height + 'px' : '';
    box.classList.toggle('cws-low', !!on && vv.height < 480);
    if (!full) hush.remove(); else if (!hush.parentNode) document.head.appendChild(hush);
  }
  if (vv) { vv.addEventListener('resize', function () { fit(); if (!box.hidden) grow(); scroll(); }); vv.addEventListener('scroll', fit); }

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
  function theme() { var l = pageIsLight(); var n = document.documentElement.dataset.look === 'neon'; [box, btn].forEach(function (x) { x.classList.toggle('cws-light', l && !n); x.classList.toggle('cws-neon', n); }); }
  theme(); window.addEventListener('load', theme);
  new MutationObserver(function () { theme(); setTimeout(theme, 300); setTimeout(theme, 700); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-look', 'class', 'style'] });
  // On a computer the cursor stands in the message box at once. On a phone that would bring up the keyboard, and half the
  // screen would be gone before anybody has read a word: there it comes when the box is tapped.
  if (TOUCH) box.tabIndex = -1;
  function ready() { if (TOUCH) box.focus({ preventScroll: true }); else input.focus(); }
  function open() { theme(); box.hidden = false; fit(); btn.setAttribute('aria-expanded', 'true'); if (!lockIfDone()) ready(); }
  function close() { card.hidden = true; box.hidden = true; setFull(false); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  var card = box.querySelector('.cws-card');
  box.querySelector('.cws-id').addEventListener('click', function () { card.hidden = false; card.querySelector('.cws-back').focus(); });
  card.querySelector('.cws-back').addEventListener('click', function () { card.hidden = true; ready(); });
  btn.addEventListener('click', open);
  box.querySelector('.cws-x').addEventListener('click', close);
  fullBtn.addEventListener('click', function () { setFull(!box.classList.contains('cws-full')); scroll(); });
  function esc(e) { if (e.key === 'Escape' && !box.hidden) { if (!tools.hidden) { menu(false); more.focus(); } else if (!card.hidden) card.hidden = true; else close(); } }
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
    var top = parseFloat(getComputedStyle(log).paddingTop); // room for the name above the messages
    if (role === 'me' && m.offsetHeight > log.clientHeight - top - 6) log.scrollTop = m.offsetTop - top + 2; // a long answer starts at its first line, just under the name
    transcript.push({ who: role === 'you' ? 'Query' : 'Response', t: new Date(), text: String(text).trim() });
    tools.querySelector('.cws-dl').disabled = false;
    return m;
  }
  function stamp(d) {
    var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + ', ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  // Built in the browser from this tab's messages; nothing is fetched from the server.
  function download() {
    var now = new Date(), out = ['Chat with Sameer\u2019s AI (samsm.vercel.app)', 'Downloaded <' + stamp(now) + '>', ''];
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
        b.classList.add('cws-on'); rated = true; fb = { rating: r[0] }; tell(r[0] === 'up' ? 'good' : 'bad');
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
  // The message box grows with the text up to four lines, less where the keyboard leaves hardly any height.
  function grow() { var most = box.clientHeight < 180 ? 48 : box.clientHeight < 240 ? 96 : 120; input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, most) + 'px'; }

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
      bump(); var t0 = Date.now(), real = !payload.feedback && !payload.submit; if (real) tell('asked');
      var id = sid(); if (id) payload.session = id;
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (real) tell(d && d.answer ? 'answered' : 'failed', Date.now() - t0); onData(d); })
        .catch(function () {
          if (real) tell('failed');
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
