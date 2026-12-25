"""Writes assets/neon.css, the third theme. Neon = dark plus <html data-look="neon">, so everything that asks for "dark" keeps working.
Only fetched when a visitor presses the bolt (assets/app.js, assets/frame.js) or moves on to the next page with neon on (small script in every head).
The bar, the contact band and the chat are closed boxes: their neon colours stand in frame.js and ask.js.
   python tools/build-neon.py"""
import urllib.parse as u
from pathlib import Path
G, T, Y = '#55f0a0', '#4fd8d0', '#e4ff1a'   # green: frames, buttons, links. teal: thin lines, labels. yellow: small details
def svg(body, w=120, h=120): return "url(\"data:image/svg+xml," + u.quote(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' width='{w}' height='{h}' fill='none'>{body}</svg>", safe="/:='()., ") + "\")"
def frame(fill): return svg(f"<path d='M14 1H106L119 14V106L106 119H14L1 106V14Z' fill='#081318' fill-opacity='{fill}' stroke='{T}' stroke-opacity='.7' stroke-width='1.6'/><path d='M2 40V14L14 2H40M80 2H106L118 14V40M118 80V106L106 118H80M40 118H14L2 106V80' stroke='{G}' stroke-width='4'/><path d='M12 26V18L18 12H26M94 12H102L108 18V26M108 94V102L102 108H94M26 108H18L12 102V94' stroke='{T}' stroke-opacity='.7' stroke-width='1.5'/>")
def arc(r, c, w, d, o=1, rot=0): return f"<circle cx='240' cy='240' r='{r}' stroke='{c}' stroke-width='{w}' stroke-dasharray='{d}' stroke-opacity='{o}' transform='rotate({rot} 240 240)'/>"
wires = ''.join(f"<g transform='rotate({a} 240 240)'><path d='M226 92V64L208 46V20M240 92V12M254 92V58L270 42V24' stroke='{T}' stroke-opacity='.65' stroke-width='1.8'/><circle cx='208' cy='16' r='4' stroke='{T}' stroke-width='1.8'/><circle cx='240' cy='8' r='4' fill='{G}'/><circle cx='270' cy='20' r='4' stroke='{T}' stroke-width='1.8'/></g>" for a in (34, 146, 214, 326))
arcs = arc(146, T, 9, '120 38 60 20 190 30', .75, 20) + arc(146, Y, 9, '52 865', 1, -52) + arc(146, Y, 9, '52 865', 1, 38) + arc(132, T, 7, '2 6', .55)
ring = svg(wires + arcs + f"<path d='M240 76V100M240 380V404M76 240H100M380 240H404' stroke='{Y}' stroke-width='3'/>", 480, 480)
small = svg(arcs, 480, 480).replace("viewBox='0 0 480 480'", "viewBox='86 86 308 308'")
chip = svg(f"<g stroke='{T}' stroke-width='2.4'><rect x='40' y='40' width='40' height='40' rx='4'/><rect x='50' y='50' width='20' height='20' fill='{T}' fill-opacity='.5'/><path d='M50 40V18L38 6M60 40V8M70 40V22L84 8M50 80V102L38 114M60 80V112M70 80V98L84 112M40 50H18L6 38M40 60H8M40 70H22L8 84M80 50H102L114 38M80 60H112M80 70H98L112 84'/></g>")
aim = svg(f"<g stroke='{T}' stroke-width='2.4'><circle cx='60' cy='60' r='34'/><circle cx='60' cy='60' r='20' stroke='{G}'/><circle cx='60' cy='60' r='4' fill='{G}'/><path d='M60 8V44M60 76V112M8 60H44M76 60H112'/></g>")
clock = svg(f"<g stroke='{T}' stroke-width='2.4'><circle cx='60' cy='60' r='36' stroke-dasharray='30 8'/><circle cx='60' cy='60' r='27'/><path d='M60 42V60L73 68' stroke='{G}' stroke-width='3'/><path d='M60 10V20M60 100V110M10 60H20M100 60H110'/></g>")
N = 'html[data-look=neon]'
css = f'''/* Neon, the third theme. Written by tools/build-neon.py, change it there. */
@media screen {{
{N}, {N} [data-theme] {{
  --n-g: 85 240 160; --n-t: 79 216 208; --n-y: 228 255 26; --n-mono: ui-monospace, SFMono-Regular, Menlo, "Cascadia Mono", Consolas, monospace;
  --s-bg: #070d12; --s-face: #10242a; --s-lo: rgb(0 0 0 / .5); --s-hi: rgb(var(--n-t) / .03); --s-rim: rgb(255 255 255 / 0);
  --s-ink: #f2fbf8; --s-ink-2: #c5d6d3; --s-label: #97b1af; --s-accent: {G}; --s-accent-ink: {G}; --s-act: {G}; --s-act-ink: #04140d;
  --s-off: #33504f; --s-line-lo: rgb(0 0 0 / 0); --s-line-hi: rgb(var(--n-t) / .24); --s-window-lo: rgb(0 0 0 / .4); --s-window-hi: rgb(var(--n-t) / .2);
  --s-ok: {G}; --s-warn: #ffd45e; --s-bad: #ff9a90;
  --s-up-1: inset 0 0 0 1px rgb(var(--n-t) / .48); --s-up-2: inset 0 0 0 1.5px rgb(var(--n-t) / .6), 0 0 14px rgb(var(--n-t) / .14);
  --s-up-3: inset 0 0 0 1.5px rgb(var(--n-t) / .6), 0 0 18px rgb(var(--n-g) / .16); --s-up-4: inset 0 0 0 1.5px rgb(var(--n-t) / .65), 0 0 24px rgb(var(--n-g) / .18);
  --s-in-1: inset 0 0 0 1px rgb(var(--n-t) / .34); --s-in-2: inset 0 0 0 1px rgb(var(--n-t) / .34), inset 0 0 18px rgb(0 0 0 / .45); --s-in-3: var(--s-in-2);
  --s-edge: 0 0 #0000; --s-knob: inset 0 0 0 1.5px rgb(var(--n-t) / .8); --s-r-xl: 16px; --s-r-l: 14px; --s-r-m: 10px; --s-r-s: 7px;
}}
{N} {{ color-scheme: dark; background: #070d12; }}
{N} body {{ background: linear-gradient(rgb(var(--n-t) / .06) 1px, transparent 1px) 0 0 / 48px 48px, linear-gradient(90deg, rgb(var(--n-t) / .06) 1px, transparent 1px) 0 0 / 48px 48px, radial-gradient(1100px 700px at 74% 330px, #0d2a30, transparent) no-repeat, #070d12; }}
{N} h1 {{ text-shadow: 0 0 22px rgb(var(--n-t) / .45); }}
{N} main h2 {{ color: {G}; font-family: var(--n-mono); letter-spacing: -.05em; }}
{N} main :is(h2) a {{ color: inherit; }}
{N} .s-btn, {N} .s-seg:not(.s-switch), {N} .s-seg:not(.s-switch) > *, {N} .s-pill, {N} .s-field, {N} a.s-chip, {N} button.s-chip {{ border-radius: 8px; }}
{N} .s-btn-main, {N} .s-btn-main:hover, {N} .main-action {{ box-shadow: 0 0 20px rgb(var(--n-g) / .45) !important; }}
{N} .s-window::after {{ box-shadow: inset 0 0 0 1px rgb(var(--n-t) / .5); }}
{N} .s-dial-arc circle {{ filter: drop-shadow(0 0 5px rgb(var(--n-g) / .8)); }}

/* tiles: a frame with cut corners */
{N} .s-card {{ position: relative; isolation: isolate; background: none; box-shadow: none; }}
{N} dialog.s-card {{ position: fixed; }}
{N} .s-card::before {{ content: ""; position: absolute; inset: 0; z-index: -1; display: block; width: auto; height: auto; margin: 0; border: 34px solid transparent; border-image: {frame('.92')} 44 fill / 34px; background: none; box-shadow: none; border-radius: 0; opacity: 1; pointer-events: none; }}
{N} .s-card-xl::before {{ border-width: 44px; border-image-width: 44px; }}

/* home page */
{N} .h-hero {{ filter: none; }}
{N} .h-card::after {{ content: "STATUS: ONLINE // BUILT WITH AI"; position: absolute; top: 0; left: 50%; transform: translateX(-50%); padding: 8px 34px 9px; font: 500 12.5px/1 var(--n-mono); color: {T}; background: #12383c; clip-path: polygon(0 0, 100% 0, calc(100% - 18px) 100%, 18px 100%); white-space: nowrap; }}
{N} .h-who h1 {{ color: {T}; }}
{N} .h-who p {{ display: inline-block; margin-top: 6px; padding: 4px 10px; font: 500 14px/1.45 var(--n-mono); letter-spacing: -.03em; color: {T}; background: rgb(var(--n-t) / .12); box-shadow: inset 0 0 0 1px rgb(var(--n-t) / .42); border-radius: 4px; }}
{N} .h-claim {{ text-shadow: 0 0 22px rgb(var(--n-t) / .42); }}
{N} .h-portrait {{ box-shadow: none; background: none; overflow: visible; }}
{N} .h-portrait .s-dial-arc {{ display: none; }}
{N} .h-portrait .s-dial-disc {{ width: 84%; height: 84%; box-shadow: 0 0 0 4px {G}, 0 0 26px rgb(var(--n-g) / .5); }}
{N} .h-portrait::before {{ content: ""; position: absolute; inset: -37%; background: {ring} center / contain no-repeat; pointer-events: none; }}
{N} .h-facts .s-well {{ position: relative; isolation: isolate; background: none; box-shadow: none; }}
{N} .h-facts .s-well::before {{ content: ""; position: absolute; inset: 0; z-index: -1; border: 24px solid transparent; border-image: {frame('.75')} 44 fill / 24px; pointer-events: none; }}
{N} .h-facts .s-well::after {{ content: ""; position: absolute; z-index: -1; right: 14px; bottom: 12px; width: 60px; height: 60px; background: {chip} center / contain no-repeat; opacity: .5; }}
{N} .h-facts .s-well:nth-child(2)::after {{ background-image: {aim}; }}
{N} .h-facts .s-well:nth-child(3)::after {{ background-image: {clock}; }}
{N} .h-head h2::before {{ content: "// "; color: {T}; opacity: .75; }}
{N} .h-actions .s-btn-main::before {{ content: ">_"; font-family: var(--n-mono); margin-right: -3px; }}
{N} .lead-status {{ font-family: var(--n-mono); letter-spacing: -.03em; color: {T}; }}

/* World of Coins: the map and the ring round a coin */
{N} {{ --map-land: #14252b; --map-1: #1d4547; --map-2: #2a7070; --map-3: #3fa39f; }}
{N} .coin-arc {{ background: conic-gradient({G} var(--turn), transparent 0); }}

/* top bar of the main pages; the one of the small sites is in frame.js */
{N} .desktop-nav .s-seg {{ background: none; box-shadow: none; }}
{N} .desktop-nav .s-seg > a {{ padding-inline: 9px; font-family: var(--n-mono); letter-spacing: -.04em; }}
{N} .desktop-nav .s-seg > a::before {{ content: "["; }} {N} .desktop-nav .s-seg > a::after {{ content: "]"; }}
{N} .desktop-nav .s-pill {{ display: none; }}
{N} .desktop-nav .s-seg > a[aria-current] {{ color: {G}; }}
@media (min-width: 701px) {{ {N} .s-trail > .s-btn:first-child .s-name::before {{ content: ">_ "; font-family: var(--n-mono); color: {G}; letter-spacing: -.1em; }} }}

@media (max-width: 700px) {{
  {N} .s-card::before, {N} .s-card-xl::before {{ border-width: 26px; border-image-width: 26px; }}
  {N} .h-card::after {{ display: none; }}
  {N} .h-head h2::before {{ content: none; }}
  {N} main h2 {{ letter-spacing: -.07em; }}
  {N} .h-who p {{ padding: 3px 8px; font-size: 13px; }}
  {N} .h-portrait::before {{ inset: -9%; background-image: {small}; }}
  {N} .h-portrait .s-dial-disc {{ width: 86%; height: 86%; box-shadow: 0 0 0 2px {G}, 0 0 14px rgb(var(--n-g) / .5); }}
  {N} .h-facts .s-well::after {{ width: 42px; height: 42px; opacity: .4; }}
  {N} .h-actions .s-btn {{ padding-inline: 15px; }}
}}
/* switched on by hand: the lights come on, two soft dips, once */
@media (prefers-reduced-motion: no-preference) {{ html.neon-on body {{ animation: neon-on .55s ease-out 1; }} }}
@keyframes neon-on {{ 0% {{ opacity: .35; }} 25% {{ opacity: 1; }} 45% {{ opacity: .6; }} 100% {{ opacity: 1; }} }}
}}
'''
p = Path(__file__).resolve().parents[1] / 'assets' / 'neon.css'; p.write_text(css, encoding='utf-8', newline='\n'); print('written', p.name, len(css) // 1024, 'KB')
