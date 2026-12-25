"""Chat box on a phone: it opens without the keyboard, leaves room for the messages while you type, and after Send the
messages stay in view and the keyboard closes.

Run: python -I tools/test_chat_mobile.py      (needs Playwright + Chromium; the chatbot itself is faked)
A phone doesn't shrink the page when the keyboard opens. It shrinks only the visible area (visualViewport). Android slides
that area down to the message box, an iPhone keeps it at the top and shows the page behind its glass bars. The fake
viewport below does both.
"""
import functools, http.server, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FAKE_KEYBOARD = """(() => {
  const vv = new EventTarget(), HIGH = %d, SLIDES = %s; let kb = 0;
  Object.defineProperties(vv, { scale: {value: 1}, offsetLeft: {value: 0}, width: {get: () => innerWidth},
    height: {get: () => innerHeight - kb}, offsetTop: {get: () => SLIDES ? kb : 0} });
  Object.defineProperty(window, 'visualViewport', { value: vv });
  // a real keyboard needs a moment to come and go; a tap on Send is over before the chat moves
  let soon; const set = v => { clearTimeout(soon); soon = setTimeout(() => { if (v !== kb) { kb = v; vv.dispatchEvent(new Event('resize')); vv.dispatchEvent(new Event('scroll')); } }, 80); };
  const typing = e => { const x = e.composedPath()[0]; return x.matches && x.matches('textarea'); };
  // listen inside the chat's own box: moving from the chat to its message field never reaches the page
  const attach = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (o) {
    const r = attach.call(this, o);
    r.addEventListener('focusin', e => typing(e) && set(HIGH));
    r.addEventListener('focusout', e => typing(e) && set(0));
    return r;
  };
})()"""
STATE = """() => { const vv = visualViewport, top = vv.offsetTop, end = top + vv.height;
  const chat = document.getElementById('cws-host').shadowRoot;
  const box = s => [...chat.querySelectorAll(s)].pop()?.getBoundingClientRect();
  const seen = s => { const r = box(s); return !!r && r.top >= top - 1 && r.bottom <= end + 1; };
  return { keyboard: vv.height < innerHeight, mine: seen('.cws-you'), reply: seen('.cws-me:not(.cws-dots):not(.cws-first)'), box: seen('.cws-form'),
           header: seen('.cws-top'), hello: seen('.cws-first'), focus: chat.activeElement?.id,
           room: box('.cws-form').top - Math.max(box('.cws-id').bottom, box('.cws-x').bottom), high: vv.height,
           page: getComputedStyle(document.querySelector('main')).visibility, fits: chat.getElementById('cws').getBoundingClientRect().height <= vv.height + 1 }; }"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def run(browser, base, name, size, touch, how, slides=True):
    page = browser.new_context(viewport=size, has_touch=touch, is_mobile=touch).new_page()
    if touch:
        page.add_init_script(FAKE_KEYBOARD % (round(size["height"] * .475), str(slides).lower()))
    page.set_default_timeout(8000)
    page.route("**/functions/v1/ask-sameer", lambda r: r.fulfill(json={"answer": "Hi, I'm Sameer."}))
    page.goto(base, wait_until="domcontentloaded")
    page.click("#cws-btn"); page.wait_for_timeout(150)
    opened = page.evaluate(STATE)
    page.fill("#cws-q", "hello"); page.wait_for_timeout(150)
    typing = page.evaluate(STATE)
    page.press("#cws-q", "Enter") if how == "enter" else page.click(".cws-send")
    page.wait_for_selector(".cws-me:not(.cws-dots):not(.cws-first)")
    page.wait_for_timeout(200)
    after = page.evaluate(STATE)
    if touch:
        page.focus("#cws-q"); page.wait_for_timeout(150); again = page.evaluate(STATE)
        page.evaluate("document.getElementById('cws-host').shadowRoot.querySelector('.cws-x').click()")
        closed = page.evaluate("getComputedStyle(document.querySelector('main')).visibility")
        want = {"opened: no keyboard by itself": not opened["keyboard"], "opened: first words in view": opened["hello"] and opened["box"],
                "opened: page behind out of sight": opened["page"] == "hidden",
                "typing: keyboard open": typing["keyboard"], "typing: header in view": typing["header"], "typing: message box in view": typing["box"],
                "typing: chat only as high as the screen": typing["fits"], "typing: 65% of it for the messages": typing["room"] >= .65 * typing["high"],
                "sent: keyboard closed": not after["keyboard"], "sent: my message in view": after["mine"],
                "sent: reply in view": after["reply"], "typing again: chat in view": again["mine"] and again["reply"] and again["box"],
                "closed: page back": closed == "visible"}
    else:
        want = {"computer: cursor in the box at once": opened["focus"] == "cws-q", "computer: page stays": opened["page"] == "visible",
                "computer: cursor stays in the box": after["focus"] == "cws-q", "computer: reply in view": after["reply"]}
    bad = [k for k, ok in want.items() if not ok]
    print(("FAIL " if bad else "ok   ") + name, "; ".join("NOT " + b for b in bad))
    page.context.close()
    return not bad


if __name__ == "__main__":
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_port}/index.html"
    with sync_playwright() as p:
        b = p.chromium.launch()
        phone, desk = {"width": 393, "height": 800}, {"width": 1280, "height": 800}
        ok = [run(b, base, "phone, Send button", phone, True, "tap"), run(b, base, "phone, keyboard Enter", phone, True, "enter"),
              run(b, base, "iPhone, Send button", phone, True, "tap", slides=False),
              run(b, base, "small iPhone, Enter", {"width": 375, "height": 640}, True, "enter", slides=False),
              run(b, base, "computer, Enter", desk, False, "enter"), run(b, base, "computer, Send button", desk, False, "tap")]
        b.close()
    raise SystemExit(0 if all(ok) else 1)
