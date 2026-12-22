"""Chat box on a phone: after Send the messages must stay in view and the keyboard must close.

Run: python -I tools/test_chat_mobile.py      (needs Playwright + Chromium; the chatbot itself is faked)
Android Chrome doesn't shrink the page when the keyboard opens. It shrinks only the visible area
(visualViewport) and slides it down to the message box. The fake viewport below does the same.
"""
import functools, http.server, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FAKE_KEYBOARD = """(() => {
  const vv = new EventTarget(); let kb = 0;
  Object.defineProperties(vv, { scale: {value: 1}, offsetLeft: {value: 0}, width: {get: () => innerWidth},
    height: {get: () => innerHeight - kb}, offsetTop: {get: () => kb} });
  Object.defineProperty(window, 'visualViewport', { value: vv });
  const set = v => { if (v !== kb) { kb = v; vv.dispatchEvent(new Event('resize')); vv.dispatchEvent(new Event('scroll')); } };
  const typing = e => { const x = e.composedPath()[0]; return x.matches && x.matches('textarea'); };
  document.addEventListener('focusin', e => typing(e) && set(380));
  document.addEventListener('focusout', e => typing(e) && set(0));
})()"""
STATE = """() => { const vv = visualViewport, top = vv.offsetTop, end = top + vv.height;
  const chat = document.getElementById('cws-host').shadowRoot;
  const seen = s => { const r = [...chat.querySelectorAll(s)].pop()?.getBoundingClientRect(); return !!r && r.top >= top - 1 && r.bottom <= end + 1; };
  return { keyboard: vv.height < innerHeight, mine: seen('.cws-you'), reply: seen('.cws-me:not(.cws-dots):not(.cws-first)'), box: seen('.cws-form'),
           header: seen('.cws-top'), focus: chat.activeElement?.id }; }"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def run(browser, base, name, size, touch, how):
    page = browser.new_context(viewport=size, has_touch=touch, is_mobile=touch).new_page()
    if touch:
        page.add_init_script(FAKE_KEYBOARD)
    page.route("**/functions/v1/ask-sameer", lambda r: r.fulfill(json={"answer": "Hi, I'm Sameer."}))
    page.goto(base, wait_until="domcontentloaded")
    page.click("#cws-btn")
    page.fill("#cws-q", "hello")
    typing = page.evaluate(STATE)
    page.press("#cws-q", "Enter") if how == "enter" else page.click(".cws-send")
    page.wait_for_selector(".cws-me:not(.cws-dots):not(.cws-first)")
    page.wait_for_timeout(200)
    after = page.evaluate(STATE)
    if touch:
        page.focus("#cws-q"); again = page.evaluate(STATE)
        want = {"typing: header in view": typing["header"], "typing: message box in view": typing["box"],
                "sent: keyboard closed": not after["keyboard"], "sent: my message in view": after["mine"],
                "sent: reply in view": after["reply"], "typing again: chat in view": again["mine"] and again["reply"] and again["box"]}
    else:
        want = {"computer: cursor stays in the box": after["focus"] == "cws-q", "computer: reply in view": after["reply"]}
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
              run(b, base, "computer, Enter", desk, False, "enter"), run(b, base, "computer, Send button", desk, False, "tap")]
        b.close()
    raise SystemExit(0 if all(ok) else 1)
