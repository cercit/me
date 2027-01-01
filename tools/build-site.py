from pathlib import Path
import base64, json, sys
import re
from html import escape as e

TOOLS = Path(__file__).resolve().parent
SITE = TOOLS.parent
SITE.mkdir(exist_ok=True)
(SITE / 'projects').mkdir(exist_ok=True)
PROJECTS = json.loads((TOOLS / 'project-content.json').read_text(encoding='utf-8-sig'))
P = {p['slug']: p for p in PROJECTS}

ARROW = ''  # Hallmark 63: no arrows glued to link text

def actions(items, cls='text-link'):
    return ''.join(f'<a class="{cls}" href="{e(x["url"])}">{e(x["label"])} {ARROW}</a>' for x in items)

LOADER_PIC = base64.b64encode((TOOLS / 'loader.webp').read_bytes()).decode()   # his drawing with the cat, inside the page: no extra request, never an empty circle
LOADER = '<div class="loader" id="loader" aria-hidden="true"><div class="s-dial"><div class="s-dial-disc"><img src="data:image/webp;base64,' + LOADER_PIC + '" alt="" width="212" height="212"></div><svg class="s-dial-arc" viewBox="0 0 160 160" focusable="false"><circle cx="80" cy="80" r="69" pathLength="100"/></svg></div></div><script>try{if(sessionStorage.getItem(\'sIntro\'))document.getElementById(\'loader\').remove();else sessionStorage.setItem(\'sIntro\',\'1\')}catch(e){}</script>'

ORIGIN = 'https://samsm.vercel.app/'
V = 58
# ---- pieces of the soft design (assets/soft.css) ----
ARC = '<svg class="s-dial-arc" viewBox="0 0 160 160" aria-hidden="true" focusable="false"><circle cx="80" cy="80" r="69" pathLength="100"/></svg>'
GO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>'
BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>'
# light and dark follow the browser until somebody chooses; neon only by hand, and only for this visit (assets/app.js)
SWITCH = '<div class="s-switch" role="group" aria-label="Theme"><span class="sky" aria-hidden="true"><svg viewBox="0 0 104 44" preserveAspectRatio="xMinYMid slice"><g class="k-star" fill="#fff"><circle cx="13" cy="13" r="1"/><circle cx="22" cy="23" r=".7"/><circle cx="24" cy="8" r=".8"/><circle cx="53" cy="9" r=".9"/><circle cx="56" cy="22" r=".7"/><circle cx="70" cy="7" r=".7"/><circle cx="90" cy="9" r=".8"/></g><g class="k-sun" fill="#ffd257"><circle cx="24" cy="19" r="13.5" opacity=".3"/><circle cx="24" cy="19" r="8.5"/></g><path class="k-moon" fill="#ffe7c4" d="M45 22.5A9.6 9.6 0 1 1 35.6 8.8 7.7 7.7 0 0 0 45 22.5Z"/><g class="k-cloud" fill="#fff"><ellipse cx="47" cy="16" rx="8.5" ry="3.6"/><ellipse cx="50" cy="13.4" rx="5" ry="3.8"/></g><path class="k-hill" d="M0 46V35Q14 26 28 33T56 31T104 34V46Z"/><g class="k-city"><path fill="#0b2229" stroke="#4fd8d0" d="M4.5 47V28h8v19M12.5 47V17h9v30M21.5 47V31h8v16M29.5 47V12h10v35M39.5 47V24h9v23M48.5 47V32h14v15M62.5 47V22h12v25M74.5 47V29h26v18"/><path fill="#55f0a0" d="M15 21h2v2h-2zM18 26h2v2h-2zM15 32h2v2h-2zM32 16h2v2h-2zM35.5 21h2v2h-2zM32 27h2v2h-2zM43 28h2v2h-2zM7 32h2v2H7zM24 35h2v2h-2zM52 36h2v2h-2z"/></g></svg></span><button type="button" class="k-tap" data-sky data-pick="dark" aria-label="Change to dark theme"></button><button type="button" data-pick="neon" class="s-bolt" aria-pressed="false" aria-label="Neon theme" title="Neon"><i><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 2.8 5 13.6h6.2l-.9 7.6L19 10.2h-6.4z"/></svg></i></button></div>'
def dots(i, n): return '<span class="s-dots" aria-hidden="true">' + ''.join(f'<i class="{"on" if k == i else "done" if k < i else ""}"></i>' for k in range(n)) + '</span>'
def dial(inner, cls=''): return f'<div class="s-dial {cls}" aria-hidden="true"><div class="s-dial-disc">{inner}</div>{ARC}</div>'
GTM_ID = 'GTM-PLPQ33M5'
GTM_HEAD = ("<script>(function(w,d,s,l,i){try{if(localStorage.getItem('sm-off')||localStorage.getItem('sm-owner'))return}catch(e){}w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});"
            "var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;"
            "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);"
            f"}})(window,document,'script','dataLayer','{GTM_ID}');</script>")
GTM_BODY = f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'
PAGES = []

# SEO audit 6 Dec 2026: page titles for project pages (h1 stays p['title'])
SEO_TITLES = {'bulk-diesel': 'Bulk Diesel Finance: a lending product launch', 'my-money': 'My Money: a passbook that explains itself', 'cercit': 'cercit: AI loan-review demo for car loans', 'coins': 'World of Coins: interactive coin catalogue', 'hiremate': 'HireMate: mock-interview concept for bank jobs', 'pagefit': 'pagefit: PDF page-fit tool', 'pm-portfolio': 'PM Portfolio: course deliverables', 'samsmind': 'Ask Sameer: a chatbot about my work', 'upi-recovery': 'Wrong UPI payment recovery project', 'wpl': 'WPL data and analytics on Kaggle'}
# Descriptions for search, 70 to 165 letters, where the first sentence of the summary is too short. Only facts that are on the page.
SEO_DESC = {'coins': 'I organised my coin collection into an interactive catalogue. A map and flag grid lead to each country, then its issuers and coins.',
            'my-money': "My own money app. Every morning it reads my bank emails, gives each payment a reason and checks my passbook against the bank's own figure.",
            'pagefit': 'I worked on a PDF tool that checks the pages after rendering. It keeps a tighter layout only if the page count or the page fill improves.',
            'upi-recovery': 'After a wrong UPI payment, the sender needs a clear way to act. I designed a recovery request on the receipt and a way for the recipient to respond.'}
def short_desc(p):
    if p['slug'] in SEO_DESC: return SEO_DESC[p['slug']]
    s = p['summary']
    if len(s) <= 160:
        return s
    first = s.split('. ')[0].rstrip('.') + '.'
    return first if len(first) <= 160 else s[:157].rsplit(' ', 1)[0] + '...'

# Sub-site pages listed in sitemap.xml (canonical addresses; noindexed pages left out)
SUBSITE_URLS = [
    'IITR/', 'IITR/roadmap.html', 'IITR/projects.html', 'IITR/tasks.html', 'IITR/learning.html',
    'GTAVI/'] + [f'GTAVI/day-{i:02}.html' for i in range(1, 10)] + [
    'finstack/', 'finstack/about/', 'finstack/selection/', 'finstack/launch/',
    'finstack/built/', 'finstack/built/idea-and-market.html', 'finstack/built/prd.html', 'finstack/built/sprint-plan.html', 'finstack/built/wireframe.html', 'finstack/built/decisions-log.html',
    'finstack/learned/', 'finstack/learned/day-1.html', 'finstack/learned/day-2.html', 'finstack/learned/days-3-to-5.html', 'finstack/learned/fintech-apis.html', 'finstack/learned/no-code-platform.html', 'finstack/learned/consent-and-rules.html', 'finstack/learned/learned-to-used.html',
    'finstack/tested/', 'finstack/tested/failures-and-fixes.html', 'finstack/tested/live-demo-lessons.html',
    'coins/', 'coins/india.html', 'coins/china.html', 'coins/timeline.html',
    'resume-rag/', 'upi-wrong-payment-recovery/',
    'ownly.food/', 'ownly-together/', 'hiremate-survey/',
]
# Static pages built on the sub-sites (Pack C: IITR class notes, coins countries), one path per line
_extra = Path(__file__).with_name('subsite-urls.txt')
if _extra.exists():
    SUBSITE_URLS += [u.strip() for u in _extra.read_text(encoding='utf-8').splitlines() if u.strip() and u.strip() not in SUBSITE_URLS]

# Contact band icons. LinkedIn, GitHub and Kaggle are the brands' own logos (paths from Simple Icons, CC0); the rest are plain line icons.
def _icon(inner, line=False):
    look = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' if line else 'fill="currentColor"'
    return f'<svg width="20" height="20" viewBox="0 0 24 24" {look} aria-hidden="true">{inner}</svg>'
ICONS = {
    'email': _icon('<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6.5l9 6.5 9-6.5"/>', True),
    'copy': _icon('<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>', True),
    'resume': _icon('<path d="M5 2.5h9l5 5v14H5z"/><path d="M14 2.5v5h5M8.5 13h7M8.5 17h5"/>', True),
    'linkedin': _icon('<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'),
    'github': _icon('<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>'),
    'kaggle': _icon('<path d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.285.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358"/>'),
}
# the shared bar and contact band for the sub-sites (assets/frame.js) use the same icons
_frame = Path(__file__).resolve().parents[1] / 'assets' / 'frame.js'
_frame.write_text(re.sub(r'/\*ICONS\*/.*?/\*END\*/', lambda m: '/*ICONS*/' + json.dumps(ICONS) + '/*END*/', _frame.read_text(encoding='utf-8'), flags=re.S), encoding='utf-8', newline='\n')

def contact_icons(prefix):
    links = (('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/sameersm'), ('github', 'GitHub', 'https://github.com/cercit'), ('kaggle', 'Kaggle', 'https://www.kaggle.com/cercit'), ('resume', 'Resume (PDF)', prefix + 'assets/Resume_Sameer_Mittimani_PM.pdf'))
    return ''.join(f'<a class="s-disc" href="{url}" aria-label="{name}" title="{name}">{ICONS[key]}</a>' for key, name, url in links)

def keep_figures_whole(html):
    # only in the text between tags, never inside an attribute
    return re.sub(r'>[^<]+<', lambda m: re.sub(r'INR 10–11 crore|60–70%', r'<span class="nb">\g<0></span>', m.group(0)), html)

CHEV = '<svg class="s-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'
SHORT = {'bulk-diesel': 'Bulk Diesel', 'cercit': 'cercit', 'coins': 'World of Coins', 'hiremate': 'HireMate', 'my-money': 'My Money', 'pagefit': 'pagefit',
         'pm-portfolio': 'PM Portfolio', 'samsmind': 'Ask Sameer', 'upi-recovery': 'UPI Recover', 'wpl': 'WPL analytics'}

def trail(active, prefix, path, title):
    """Top left, at most three buttons: Sameer > section > this page. Raised = go there, pressed in = you are here. assets/frame.js draws the same one on the sub-sites."""
    if active == 'home': steps = []
    elif path and path.startswith('projects/'):
        slug = path[9:-5]; steps = [('Work', prefix + 'work.html'), (SHORT.get(slug, title.split(':')[0]), slug + '.html')]
    else: steps = [({'work': 'Work', 'about': 'About', 'resume': 'Resume', 'analytics': 'Site analytics', 'product': 'Site as a product'}.get(active, 'Page not found'), prefix + path if path else path)]
    rest = ''
    for i, (label, url) in enumerate(steps):
        tag, now = ('a', f' href="{url}"') if url else ('span', ''), ' aria-current="page"' if i == len(steps) - 1 else ''
        rest += f'{CHEV}<{tag[0]} class="s-btn"{tag[1]}{now}>{e(label)}</{tag[0]}>'
    return (f'<nav class="s-trail" aria-label="Where you are"><a class="s-btn s-root" href="{prefix or "./"}" aria-label="Sameer Mittimani, home"><span class="s-name" aria-hidden="true"><span>S</span>ameer</span></a>'
            + (f'<span class="s-rest">{rest}</span>' if rest else '') + '</nav>')

NEW_PICTURES = 'ask-sameer|coins|gtavi|hiremate|iitr|ownly-together|hiremate-prototype|upi-receipt'  # retaken under their old names
def fresh(html):
    # the number makes browsers fetch the new picture instead of the one they kept
    return re.sub(rf'((?:src|srcset|href)="(?:\.\./)?assets/images/(?:{NEW_PICTURES})(?:-dark)?\.(?:jpg|png))"', rf'\1?v={V}"', html)

def page(title, desc, body, active='', prefix='', base='', path=None, share=None):
    body = fresh(keep_figures_whole(body))
    canon = ''
    if path is not None:
        PAGES.append(path)
        canon = f'<link rel="canonical" href="{ORIGIN}{path}"><meta property="og:url" content="{ORIGIN}{path}">'
    def navlinks():
        items = [('work', ('#selected-work' if active == 'home' else prefix+'work.html'), 'Work'), ('journey', ('#journey' if active == 'home' else (prefix or './')+'#journey'), 'Story'), ('contact', '#contact', 'Contact')]
        return ''.join(f'<a href="{url}"'+(' aria-current="page"' if active == name else '')+f'>{label}</a>' for name,url,label in items)
    full_title = title if 'Sameer Mittimani' in title else f'{title} | Sameer Mittimani'
    schema = ''
    base_tag =f'<base href="{base}">' if base else ''
    if active in ('about', 'home'):
        person = {'@context': 'https://schema.org', '@type': 'Person', '@id': ORIGIN + '#person', 'name': 'Sameer Shreenivas Mittimani', 'url': ORIGIN, 'image': ORIGIN + 'assets/images/sameer.jpg?v=2', 'alternateName': 'Sameer Mittimani', 'jobTitle': 'Deputy Manager, Auto, National Retail Team', 'worksFor': {'@type': 'Organization', 'name': 'Sundaram Finance'}, 'email': 'mailto:samsm@outlook.in', 'homeLocation': {'@type': 'Place', 'name': 'Chennai, India'}, 'sameAs': ['https://www.linkedin.com/in/sameersm', 'https://github.com/cercit', 'https://www.kaggle.com/cercit']}
        schema = '<script type="application/ld+json">'+json.dumps(person,ensure_ascii=False)+'</script>'
    return f'''<!doctype html>
<html lang="en" data-theme="dark">
<head>{GTM_HEAD}<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{base_tag}
<title>{e(full_title)}</title><meta name="description" content="{e(desc)}">
<meta name="author" content="Sameer Shreenivas Mittimani"><meta name="copyright" content="© 2026-2027 Sameer Shreenivas Mittimani. All rights reserved. Photos, logos, quotes and work by other people belong to them."><script defer src="{prefix}assets/credit.js"></script>
<meta name="theme-color" content="#1b1c21"><meta property="og:title" content="{e(full_title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website">
{canon}<meta property="og:image" content="{ORIGIN}{share[0] if share else 'assets/images/sameer.jpg?v=2'}"><meta property="og:image:width" content="900"><meta property="og:image:height" content="900"><meta property="og:image:alt" content="{e(share[1]) if share else 'Sameer Shreenivas Mittimani'}"><meta name="twitter:card" content="summary_large_image">{schema}
<script>document.documentElement.classList.add('enhanced');try{{var t=localStorage.getItem('sameer-portfolio-theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}}catch(e){{}}</script><script>try{{if(sessionStorage.getItem('sameer-neon')){{document.documentElement.dataset.theme='dark';document.documentElement.dataset.look='neon';document.write('<link rel="stylesheet" id="neon-css" href="{prefix}assets/neon.css">')}}}}catch(e){{}}</script><link rel="icon" type="image/svg+xml" href="{prefix}assets/favicon.svg?v={V}"><link rel="stylesheet" href="{prefix}assets/fonts.css"><link rel="stylesheet" href="{prefix}assets/soft.css"><link rel="stylesheet" href="{prefix}assets/style.css?v={V}-2"><script defer src="{prefix}assets/soft.js"></script><script defer src="{prefix}assets/app.js?v={V}" onerror="document.documentElement.classList.remove('enhanced')"></script><script defer src="{prefix}assets/ask.js"></script><script defer src="{prefix}assets/count.js"></script></head>
<body>{GTM_BODY}{LOADER if active == 'home' else ''}<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="bar wrap{'' if active == 'home' else ' deep'}">{trail(active, prefix, path, title)}<nav class="desktop-nav" aria-label="Main navigation"><span class="s-seg" data-seg="hover"{' data-spy' if active == 'home' else ''}>{navlinks()}</span><a class="s-btn resume-link" href="{prefix}resume.html"{' aria-current="page"' if active == 'resume' else ''}>Resume</a></nav><div class="header-tools">{SWITCH}<button id="menuToggle" class="s-btn menu-toggle" aria-controls="menuDialog" aria-expanded="false">Menu <span aria-hidden="true">☰</span></button></div></div></header>
<dialog id="menuDialog" aria-label="Navigation"><div class="dialog-top"><span class="eyebrow">Navigation</span><button id="menuClose" class="s-disc" aria-label="Close menu">×</button></div><nav aria-label="Mobile navigation">{navlinks()}<a href="{prefix}resume.html"{' aria-current="page"' if active == 'resume' else ''}>Resume</a></nav><p>Chennai, India</p></dialog>
<main id="main">{body}</main>
<footer id="contact" class="contact-footer"><div class="wrap"><div class="ct s-card s-card-xl"><div class="ct-main"><h2>Let's talk product.</h2><p>Open to Product Owner and Product Manager roles in lending and fintech.</p></div><div class="ct-row"><div class="ct-pill s-field"><a href="mailto:samsm@outlook.in">{ICONS["email"]}samsm@outlook.in</a><button type="button" class="s-disc" data-copy-email aria-label="Copy email address" title="Copy email address">{ICONS["copy"]}</button><span data-copy-status role="status"></span></div><nav class="ct-icons" aria-label="Profiles and resume">{contact_icons(prefix)}</nav></div></div></div><div class="ct-end"><p class="wrap footer-fine"><span>Sameer Shreenivas Mittimani, Chennai</span><a href="{prefix}about.html">More about me</a><a href="{prefix}analytics/">Site analytics</a><a href="{prefix}product/">Site as a product</a><a href="{prefix}analytics/#privacy">Privacy</a></p></div></footer></body></html>'''

def visual(p, prefix='', mode=''):
    slug = p['slug']
    if p.get('art'):
        w, h = p['art_size']
        return f'<div class="project-visual art-visual {mode}"><img src="{prefix}assets/images/{p["art"]}" alt="{e(p["alt"])}" width="{w}" height="{h}"></div>'
    if p.get('image'):
        if slug == 'upi-recovery':
            return f'<div class="project-visual visual-upi {mode}"><span class="visual-label">Report a wrong UPI payment</span><img src="{prefix}assets/images/{p["image"]}" alt="{e(p["alt"])}" loading="lazy" width="572" height="1600"><span class="visual-foot">Independent product concept</span></div>'
        labels = {'cercit': ('cercit / credit review', 'Working demo · synthetic customer data'), 'hiremate': ('hiremate / role-specific practice', 'Strategy and clickable prototype'), 'coins': ('world of coins / collection catalogue', 'The public collection catalogue'), 'samsmind': ('samsm.vercel.app / chat', 'Live chatbot · a real answer'), 'finstack': ('dealerfinance / loan journey', 'Cohort project · invented test values'), 'iitr': ('masai classes / course tracker', 'Live site · updated as the course runs'), 'ownly-together': ('ownly together / group ordering', 'Live prototype · concept, not an official Rapido product'), 'gtavi': ('9 rockstar products / gta vi countdown', 'Live series · independent, not a Rockstar site')}
        bar, caption = labels.get(slug, (p['title'], p['status']))
        width, height = {'cercit': (1265, 712), 'hiremate': (1920, 1140), 'coins': (1265, 712), 'samsmind': (1265, 712), 'finstack': (1265, 712), 'iitr': (1265, 712), 'ownly-together': (1265, 712), 'gtavi': (1265, 712)}.get(slug, (1600, 950))
        dark = f'<img class="img-dark" src="{prefix}assets/images/{p["image_dark"]}" alt="{e(p["alt"])}" loading="lazy" width="{width}" height="{height}">' if p.get('image_dark') else ''
        loading = 'loading="eager" fetchpriority="high"' if mode == 'hero-preview' else 'loading="lazy"'
        return f'<div class="project-visual visual-{slug} {mode}"><div class="browser-frame"><div class="browser-bar"><span class="bb-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>{e(bar)}</span><span class="bb-dots" aria-hidden="true"></span></div><img{' class="img-light"' if p.get('image_dark') else ''} src="{prefix}assets/images/{p["image"]}" alt="{e(p["alt"])}" {loading} width="{width}" height="{height}">{dark}</div><span class="visual-foot">{e(caption)}</span></div>'
    if slug == 'pagefit':
        inner = '<div class="paper-pair"><div class="paper paper-before"><span>Before</span><b>Study notes</b><i></i><i></i><i></i><i></i><em>Stranded heading</em></div><span class="paper-arrow" aria-hidden="true">→</span><div class="paper paper-after"><span>After</span><b>Study notes</b><i></i><i></i><i></i><i></i><b>Next section</b><i></i><i></i><i></i></div></div>'
    elif slug == 'pm-portfolio':
        inner = '<span class="diagram-kicker">Five course sessions, five deliverables.</span><div class="flow"><span>Learn<br><small>Session notes</small></span><b aria-hidden="true">→</b><span>Apply<br><small>A real product</small></span><b aria-hidden="true">→</b><span>Publish<br><small>One piece each</small></span></div><div class="local-label">Course deliverables · Masai x iHUB DivyaSampark IIT Roorkee</div>'
    elif slug == 'coins':
        inner = '<div class="coin-illustration" aria-hidden="true"><div class="coin">1<span>COLLECTION</span></div><div class="coin coin-small">½<span>STORIES IN METAL</span></div></div><div class="collection-path">Country <span>›</span> Issuer <span>›</span> Ruling authority</div>'
    else:
        inner = '<span class="diagram-kicker">Connect WPL players, matches and squads.</span><div class="data-join"><span>Match<br><small>match_id</small></span><b aria-hidden="true">↔</b><span>Player<br><small>player_id</small></span><b aria-hidden="true">↔</b><span>Squad<br><small>season + team</small></span></div><div class="local-label">Performance + season membership + acquisition</div>'
    return f'<div class="project-visual illustration visual-{slug} {mode}" role="img" aria-label="Illustrative diagram for {e(p["title"])}">{inner}<span class="visual-foot">Illustration of the approach</span></div>'

def tile(p, art):
    href = p.get('external') or f"projects/{p['slug']}.html"
    return f'''<article class="tile"><a class="tile-link" href="{href}"><div class="tile-art"><img src="assets/tiles/tile-{art}.jpg" alt="" loading="lazy" width="900" height="900"></div><p class="tile-meta">{e(p['status'])}</p><h3>{e(p.get('tile_title') or p['title'])} <span aria-hidden="true">↗</span></h3><p class="tile-text">{e(p.get('tile_text') or p['summary'])}</p></a></article>'''

def card(p, number='', feature=False):
    href = p.get('external') or f"projects/{p['slug']}.html"
    return f'''<article class="project-card{' feature-card' if feature else ''}" data-project-card data-category="{p['category']}" data-search="{e(p['title']+' '+p['category']+' '+p['kicker']+' '+p['summary']+' '+p['status'])}"><a class="visual-link" tabindex="-1" aria-hidden="true" href="{href}">{visual(p)}</a><div class="card-copy"><div class="project-meta"><span>{number or p['category']}</span><span class="status{' status-wip' if p['status'] == 'In progress' else ''}">{p['status']}</span></div><h3><a href="{href}">{e(p['title'])}</a></h3><p class="card-kicker">{e(p['kicker'])}</p><p>{e(p['summary'])}</p><a class="text-link" href="{href}">Read the case study</a>{(' <a class="text-link card-code" href="'+e(p['repo'])+'">Code on GitHub</a>') if p.get('repo') else ''}</div></article>'''

# ---- Visitor-first redesign (Dec 2026): three facts, three lending projects, then everything else. Plan: Vault/Website/Redesign-Plan-2026-12-23.md ----
TILE = {'bulk-diesel': 'bulkdiesel', 'cercit': 'cercit', 'finstack': 'dealerfinance', 'ownly-together': 'ownly', 'my-money': 'mymoney', 'samsmind': 'asksameer', 'upi-recovery': 'upi', 'hiremate': 'hiremate', 'gtavi': 'gtavi', 'iitr': 'course', 'pagefit': 'pagefit', 'wpl': 'wpl', 'coins': 'coins', 'site-as-a-product': 'siteproduct'}
LISTED = [p for p in PROJECTS if not p.get('unlisted')]
assert all(p['slug'] in TILE for p in LISTED), 'every listed project needs a tile'
def href_of(p): return p.get('external') or f"projects/{p['slug']}.html"
def art(p, size=900): return f'<img src="assets/tiles/tile-{TILE[p["slug"]]}.jpg" alt="" loading="lazy" width="{size}" height="{size}"' + (' style="object-position:50% 39%"' if p['slug'] == 'finstack' else '') + '>'
def name_of(p): return (p.get('home_tile') or {}).get('title') or p.get('tile_title') or p['title']
def text_of(p): return (p.get('home_tile') or {}).get('text') or p.get('tile_text') or p['summary']

LEADS = [
    ('bulk-diesel', 'Bulk Diesel Finance', 'Launched at work, 2022 to 2024',
     'Fleet operators were a segment my region had never sold to, and branch staff did not know who the product was for.',
     'Worked on the branches as well as the customers: training, joint sales visits and a pipeline check every week.',
     'Budget beaten every quarter for two years. B2B lending grew to INR 10–11 crore a month.',
     [('Read how it was launched', 'projects/bulk-diesel.html')]),
    ('cercit', 'cercit, loan review for car loans', 'Working demo, made-up customers',
     'A credit officer reviews 25 to 40 files a day and needs reasons, not a black box.',
     'Chose the risk model that ranked slightly lower but gave more accurate probabilities, because a lending decision depends on them.',
     'Customer and staff sides both work. Every release is checked by 40 policy cases and 28 browser tests.',
     [('Read the case study', 'projects/cercit.html'), ('Try the demo', 'https://cercit.github.io/CERCIT_autoloan/')]),
    ('finstack', 'DealerFinance, car loans at the showroom', 'FinStack cohort, October 2026',
     'A car buyer at a showroom needs a lender who is likely to say yes.',
     'Put the cheap checks first and the costly ones later, and treated "no credit history" as a normal answer, not an error.',
     'Shown live to the FinStack team. Two dead ends turned up in the demo, and I fixed both.',
     [('Read the case study', 'https://samsm.vercel.app/finstack/')]),
]
def lead(i, slug, title, status, problem, call, result, links):
    p = P[slug]
    a = ''.join(f'<a class="s-btn" href="{u}">{e(t)}<span class="sr-only">: {e(title)}</span></a>' for t, u in links)
    return f'<article class="lead s-card s-card-xl"><a class="lead-art s-window" href="{links[0][1]}" tabindex="-1" aria-hidden="true">{art(p)}</a><div class="lead-copy"><p class="lead-status">{e(status)}{dots(i, len(LEADS))}</p><h3><a href="{links[0][1]}">{e(title)}</a></h3><dl><div><dt>Problem</dt><dd>{e(problem)}</dd></div><div><dt>My call</dt><dd>{e(call)}</dd></div><div><dt>Result</dt><dd>{e(result)}</dd></div></dl><div class="lead-links">{a}</div></div></article>'
def mini(slug, go=''):   # go: the words on the button, then the tile is as wide as the whole row
    p = P[slug]
    return f'<article class="mini{" mini-wide" if go else ""}"><a class="s-card" href="{href_of(p)}"><div class="mini-art s-window">{art(p)}</div><div class="mini-copy"><h3>{e(name_of(p))}</h3><p>{e(text_of(p))}</p><p class="mini-status">{e((p.get("home_tile") or {}).get("status") or p["status"])}</p></div>' + (f'<span class="mini-go s-btn">{e(go)}</span>' if go else '') + '</a></article>'
def row(slug):
    p = P[slug]
    return f'<li><a class="s-card" href="{href_of(p)}"><span class="row-art s-window">{art(p)}</span><span class="row-copy"><strong>{e(p["title"])}</strong><span>{e(p["kicker"])}</span></span><span class="row-status">{e(p["status"])}</span></a></li>'

# Keep each line under about 52 letters, so it is never more than two lines on any screen.
FACTS = [('INR 10–11 crore', 'a month in B2B lending after launching Bulk Diesel'),
         ('60–70%', 'of Bijapur borrowers paying digitally, up from 20%'),
         ('Days to hours', 'for national market-share reports, rebuilt with AI')]
# Two lines each, facts from tools/resume-content.json. Analysis and suggestions, never "owned" or "led".
ROLES = [('2024 to now', 'Chennai', 'Deputy Manager, Auto National Retail Team', 'Vahan market-share analysis across 36 states and union territories, with suggestions to leadership.'),
         ('2022 to 2024', 'Bellary', 'Deputy Manager, Working Capital Finance', 'Launched Bulk Diesel Finance for fleet operators, and beat budget every quarter for two years.'),
         ('2015 to 2022', 'Bijapur', 'Cashier, then Branch Accountant', 'Branch accounts, loan tracking and recovery. Moved borrowers from cash to digital repayment.'),
         ('2014 to 2015', 'Shahpur', 'Customer Support Executive', 'Credit assessment and loan processing, from the application to the money reaching the customer.')]
FACT_ICONS = ['<path d="M7 5h10M7 9.500h10M7 5c6.500 0 6.500 9 0 9l7 6"/>', '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>']
PROOF = [('projects/bulk-diesel.html', 'Bulk Diesel was launched'), ('about.html', 'I worked in Bijapur'), ('resume.html', 'the reports changed, in my resume')]  # every number leads to the page that explains it
def fact(i, v, t): return f'<div class="s-well">{_icon(FACT_ICONS[i], True)}<dt>{e(v)}</dt><dd>{e(t)}</dd><dd class="h-proof"><a href="{PROOF[i][0]}">See how<span class="sr-only"> {PROOF[i][1]}</span></a></dd></div>'
home = f'<section class="h-hero wrap"><div class="h-card s-card s-card-xl"><div class="h-top"><div class="h-who"><h1>Sameer Shreenivas Mittimani</h1><p>Deputy Manager, Auto, National Retail</p></div><figure class="h-portrait s-dial"><div class="s-dial-disc"><img src="assets/images/sameer.jpg?v=2" alt="Sameer Mittimani" width="900" height="900" loading="eager" fetchpriority="high"></div>{ARC}</figure><div class="h-hero-copy"><p class="h-claim"><span>I\'ve launched a lending product.</span> <span>Now I build new ones with AI.</span></p><p class="h-hero-line">Twelve years at Sundaram Finance, from a branch counter to head office in Chennai.</p><p class="h-open">Open to Product Owner and Product Manager roles in lending and fintech.</p><div class="h-actions"><a class="s-btn s-btn-main" href="#selected-work">See my work</a><a class="s-btn" href="assets/Resume_Sameer_Mittimani_PM.pdf">Resume (PDF)</a></div></div></div><section class="h-facts" aria-label="Three facts"><dl>' + ''.join(fact(i, v, t) for i, (v, t) in enumerate(FACTS)) + '</dl></section></div></section>'
home += '<section class="h-work wrap" id="selected-work"><div class="h-head"><h2>Three lending projects.</h2><p>One launched at work and two built as working prototypes.</p></div>' + ''.join(lead(i, *x) for i, x in enumerate(LEADS)) + '</section>'
home += f'<section class="h-more wrap"><div class="h-head"><h2>Also built.</h2><a class="s-btn" href="work.html">All {len(LISTED)} projects</a></div><div class="mini-grid">' + ''.join(mini(x) for x in ('ownly-together', 'my-money', 'samsmind')) + '</div></section>'
home += '<section class="h-story wrap" id="journey"><div class="h-story-intro"><h2>From a branch counter to product.</h2><p>I started in customer support at a branch, processing loans. Then came seven years of branch accounts, two years in working capital finance, and now national retail analytics. The branch years showed me where a loan file gets stuck.</p><p>I\'m studying Product Management with Applied AI through IIT Roorkee\'s iHUB DivyaSampark and Masai.</p><div class="h-links"><a class="s-btn" href="about.html">More about me</a><a class="s-btn" href="resume.html">Read my resume</a></div></div><ol class="h-roles s-card s-card-xl" id="career" aria-label="Roles at Sundaram Finance">' + ''.join(f'<li><p class="h-when"><span>{e(d)}</span><span class="h-place">{e(pl)}</span></p><div class="h-role"><h3>{e(t)}</h3><p>{e(x)}</p></div></li>' for d, pl, t, x in ROLES) + '</ol></section>'
# Counts come from github.com/cercit/AI-Skills: its README table, agents/, prompts/ and automations/. Change them only when that repo changes.
AI_REPO = 'https://github.com/cercit/AI-Skills'
KIT = [
    ('skills', 14, 'Skills', 'Resume tailor, hook writer', '#readme',
     '<path d="M24 6l5.2 10.9 12 1.6-8.8 8.3 2.2 11.9L24 32.9l-10.6 5.8 2.2-11.9-8.8-8.3 12-1.6z"/>'),
    ('agents', 9, 'Agents', 'PRD writer, meeting notes', '/tree/main/agents',
     '<rect x="8" y="16" width="32" height="24" rx="8"/><path d="M24 16V8M17 33h14M4 25v7M44 25v7"/><circle cx="24" cy="6.5" r="2.5"/><circle cx="17.5" cy="26" r="2" fill="currentColor"/><circle cx="30.5" cy="26" r="2" fill="currentColor"/>'),
    ('prompts', 8, 'Prompts', 'GTA teardown, and more', '/tree/main/prompts',
     '<path d="M8 9h32a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H23l-10 8v-8H8a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z"/><path d="M14 18l5 4.5-5 4.5M24 27h9"/>'),
    ('automations', 4, 'Automations', 'RAG tools, Vahan scripts', '/tree/main/automations',
     '<path d="M40 24a16 16 0 1 1-4.7-11.3"/><path d="M41 6v9h-9"/><path d="M24 16v8l6 4"/>'),
]
# A plain line drawing behind each number, one idea per card: nested stars, a small network, chat bubbles, gears.
KIT_BG = {'skills': '<path d="M100 18l25 52.7 58 7.7-42.5 40.1 10.7 57.5L100 148l-51.2 28 10.7-57.5L17 78.4l58-7.7z" transform="translate(100 102) scale(1.12) translate(-100 -100)" stroke-width="1.79"/><path d="M100 18l25 52.7 58 7.7-42.5 40.1 10.7 57.5L100 148l-51.2 28 10.7-57.5L17 78.4l58-7.7z" transform="translate(100 102) scale(0.8) translate(-100 -100)" stroke-width="2.50"/><path d="M100 18l25 52.7 58 7.7-42.5 40.1 10.7 57.5L100 148l-51.2 28 10.7-57.5L17 78.4l58-7.7z" transform="translate(100 102) scale(0.5) translate(-100 -100)" stroke-width="4.00"/>', 'agents': '<path d="M38 52L104 30L166 74L118 118L58 128L38 52L118 118M104 30L118 118M166 74L176 152L118 118M58 128L96 178L176 152M96 178L118 118" stroke-width="2"/><circle cx="38" cy="52" r="7" class="kit-dot"/><circle cx="104" cy="30" r="9" class="kit-dot"/><circle cx="166" cy="74" r="7" class="kit-dot"/><circle cx="118" cy="118" r="12" class="kit-dot"/><circle cx="58" cy="128" r="7" class="kit-dot"/><circle cx="176" cy="152" r="8" class="kit-dot"/><circle cx="96" cy="178" r="6" class="kit-dot"/>', 'prompts': '<g stroke-width="2"><rect x="66" y="20" width="150" height="34" rx="17"/><rect x="24" y="67" width="128" height="34" rx="17"/><rect x="92" y="114" width="124" height="34" rx="17"/><rect x="48" y="161" width="96" height="34" rx="17"/></g>', 'automations': '<g stroke-width="2"><path d="M175.0 78.8L188.0 82.1L186.2 95.5L172.8 95.3L168.2 106.5L177.8 115.8L169.6 126.5L158.1 119.7L148.5 127.0L152.2 139.9L139.7 145.1L133.2 133.4L121.2 135.0L117.9 148.0L104.5 146.2L104.7 132.8L93.5 128.2L84.2 137.8L73.5 129.6L80.3 118.1L73.0 108.5L60.1 112.2L54.9 99.7L66.6 93.2L65.0 81.2L52.0 77.9L53.8 64.5L67.2 64.7L71.8 53.5L62.2 44.2L70.4 33.5L81.9 40.3L91.5 33.0L87.8 20.1L100.3 14.9L106.8 26.6L118.8 25.0L122.1 12.0L135.5 13.8L135.3 27.2L146.5 31.8L155.8 22.2L166.5 30.4L159.7 41.9L167.0 51.5L179.9 47.8L185.1 60.3L173.4 66.8Z"/><circle cx="120" cy="80" r="26"/><circle cx="120" cy="80" r="15"/><path d="M71.0 158.9L79.9 161.5L78.0 171.1L68.8 170.0L64.5 176.9L69.7 184.6L62.0 190.7L55.7 184.0L47.9 186.6L47.0 195.8L37.2 195.5L36.7 186.3L29.1 183.3L22.4 189.7L15.1 183.2L20.6 175.8L16.7 168.6L7.5 169.3L6.0 159.6L15.0 157.5L16.7 149.5L9.2 144.0L14.3 135.7L22.5 139.9L28.9 134.8L26.7 125.8L36.0 122.7L39.6 131.2L47.8 131.4L51.9 123.1L61.0 126.7L58.3 135.5L64.4 140.9L72.9 137.2L77.6 145.8L69.8 150.8Z"/><circle cx="43" cy="159" r="12"/></g>'}
def kit(key, n, label, what, path, icon):
    return f'<a class="kit kit-{key} s-card" href="{AI_REPO}{path}"><svg class="kit-bg" viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true">{KIT_BG[key]}</svg><span class="s-dial kit-dial"><span class="s-dial-disc"><svg viewBox="0 0 48 48" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{icon}</svg></span></span><strong>{n}</strong><span class="kit-name">{label}</span><span class="kit-what">{what}</span></a>'
home += f'<section class="h-free wrap" id="ai-utilities"><div class="h-head"><h2>My AI toolkit, free to copy.</h2><p>Tools I built for my own work, cleaned of personal and company details.</p></div><div class="kit-grid">' + ''.join(kit(*k) for k in KIT) + '</div><a class="notes-pane s-card" href="https://samsm.vercel.app/IITR/roadmap.html"><span class="notes-art s-window"><img src="assets/tiles/tile-course.jpg" alt="" loading="lazy" width="900" height="900"></span><span class="notes-copy"><strong>PM class notes</strong><span>Short notes with drawings from 43 classes and 6 workshops of my product management course, with PDFs.</span></span><span class="notes-go s-btn">Open the class notes</span></a></section>'
(SITE / 'index.html').write_text(page('Sameer Mittimani | Vehicle finance to product management',"Sameer Shreenivas Mittimani launched a lending product at Sundaram Finance and now designs and builds new ones with AI. Case studies, working demos and resume.",home,'home',path=''),encoding='utf-8')

GROUPS = (('bulk-diesel', 'cercit', 'finstack'), ('ownly-together', 'my-money', 'samsmind', 'upi-recovery'), ('hiremate', 'gtavi', 'iitr', 'pagefit', 'wpl', 'coins'))
WIDE = 'site-as-a-product'   # one wide tile below the row of four
assert sorted(sum(GROUPS, ()) + (WIDE,)) == sorted(p['slug'] for p in LISTED), 'All work must list every project once'
# His sign, made from his own drawing: hair, round glasses, moustache. One flat picture that works in light and dark and at any size.
LOGO = ('<svg class="logo" viewBox="0 0 100 100"><g transform="translate(50 50.5) scale(.93) translate(-50.5 -47)" fill="#17191c"><path d="M21 51C16 27 31 11 53 11c22 0 34 16 28 40-3-3-5-8-6-13-4-1-7-3-9-6-8 8-23 11-37 10-3 3-5 5-8 9z"/>'
        '<g stroke="#17191c" stroke-width="4.4" stroke-linecap="round" fill="#fdf6e8"><circle cx="37.500" cy="57" r="12"/><circle cx="63.500" cy="57" r="12"/><path d="M49.500 55.500c.6-.7 1.400-.7 2 0M25.500 55l-4-2M75.500 55l4-2" fill="none"/></g><path d="M34.500 79c4-7 11-8 16-5 5-3 12-2 16 5-5 3-12 2-16-1-4 3-11 4-16 1z"/></g></svg>')
work = f'<section class="page-intro wrap">{dial(LOGO, "intro-dial")}<h1>My work.</h1><p>{len(LISTED)} projects. Some run today, others are concepts, and each page says which. Start with the lending work.</p></section>'
work += '<section class="w-group wrap"><h2>Lending, the job I know.</h2><div class="mini-grid">' + ''.join(mini(x) for x in GROUPS[0]) + '</div></section>'
work += '<section class="w-group wrap"><h2>Everyday problems, my answers.</h2><div class="mini-grid mini-grid-4">' + ''.join(mini(x) for x in GROUPS[1]) + mini(WIDE, 'Read the case study') + '</div></section>'
work += '<section class="w-group wrap"><h2>Built to learn, and for fun.</h2><ul class="row-list">' + ''.join(row(x) for x in GROUPS[2]) + '</ul></section>'

(SITE / 'work.html').write_text(page('Product projects and case studies', 'Product projects, tools and analytics by Sameer Mittimani. Read the decisions, evidence and honest limitations behind each project.',work,'work',path='work.html'),encoding='utf-8')

about = '''<section class="about-hero wrap"><div><p class="eyebrow">About me</p><h1>I'm Sameer.</h1><p class="lede">I work in vehicle finance and I'm making the move toward product management.</p><p>I joined Sundaram Finance in 2014. Since then, I've worked in customer support, branch accounts, working capital finance and national retail analytics. Today I'm a Deputy Manager on the Auto National Retail Team in Chennai.</p><p>Loan operations gave me plenty of questions about how products are designed. I'm now working through some of those questions by building my own, alongside studying Product Management with Applied AI.</p><a class="s-btn s-btn-main" href="assets/Resume_Sameer_Mittimani_PM.pdf">Read my resume (PDF)</a></div><figure class="portrait"><div class="s-dial"><div class="s-dial-disc"><img src="assets/images/sameer.jpg?v=2" alt="Sameer Shreenivas Mittimani" width="900" height="900"></div>''' + ARC + '''</div><figcaption>Sameer Shreenivas Mittimani<br><span>Chennai, India · Originally from Dharwad</span></figcaption></figure></section>
<section class="about-section wrap"><div><p class="eyebrow">What I bring to product work</p><h2>I've worked with the people using the process.</h2></div><div class="career-list s-card s-card-xl"><article><div><h3>Customer and branch experience</h3><p>In Shahpur and Bijapur, I worked on documentation, loan processing and customer follow-up. In Bijapur I also moved cash-paying borrowers to digital repayment through customer education camps, from 20% to 60–70%.</p></div></article><article><div><h3>Launching a lending product</h3><p>In working capital finance, I launched Bulk Diesel Finance for fleet operators in North Karnataka and trained the branches to sell it.</p><a class="text-link" href="projects/bulk-diesel.html">Read how it was launched</a></div></article><article><div><h3>A view across the retail business</h3><p>Since April 2024, my work has included enquiry analytics and market analysis, and I helped build Power BI and Excel reports for the national team. I use data to connect individual branch activity with a wider business picture.</p></div></article><a class="text-link" href="./#career">See my career timeline</a></div></section>
<section class="approach-section wrap"><div class="s-card s-card-xl approach-grid"><div><p class="eyebrow">How I work</p><h2>Define the problem.<br>Build something to test.</h2></div><div><p>For cercit, I chose salaried car loans, wrote the requirements and credit rules, and checked the build against them. For UPI recovery, I worked through what a sender should be able to do after a wrong payment. Different problems need different kinds of evidence.</p><p>I use AI for research, prototypes and implementation. I make the product decisions and review the output. Each case study describes my contribution, including where AI helped with the code.</p><p>I'm also clear about what's unfinished. cercit runs with synthetic data. HireMate and UPI recovery are concepts.</p></div></div></section>
<section class="about-section wrap"><div><p class="eyebrow">Education</p><h2>What I'm learning.</h2></div><div class="education s-card s-card-xl"><h3>Product Management with Applied AI</h3><p>IIT Roorkee's iHUB DivyaSampark and Masai</p><p>I'm applying the coursework through research, product strategy, requirements and prototypes.</p><a class="text-link" href="https://samsm.vercel.app/IITR/">Follow the course, class by class</a><div class="education-history"><p><strong>MBA, Finance and Marketing</strong> (dual specialisation)<br>KLE's IMSR, Hubli · 2012–2014</p><p><strong>B.Com.</strong><br>Karnataka Arts & Commerce College, Dharwad · 2009–2012</p></div></div></section>
<section class="offscreen wrap"><p class="eyebrow">Outside work</p><h2>I collect world coins.</h2><p>I catalogue my collection on Numista and built World of Coins to browse it by country, issuer and series. Collecting gives me another reason to build useful software, and plenty of details to get lost in.</p><p>When I'm not cataloguing coins, I'm usually gaming.</p><a class="text-link" href="projects/coins.html">See World of Coins</a></section>'''

# Site analytics: fixed words in analytics_page.py, live numbers from assets/analytics.js
sys.path.insert(0, str(Path(__file__).resolve().parent)); import analytics_page
(SITE / 'analytics').mkdir(exist_ok=True)
(SITE / 'analytics' / 'index.html').write_text(page('Site analytics', 'Live numbers of this site: who comes, what they read, and what I fix next. Counted without names.', analytics_page.body('../', V), 'analytics', '../', path='analytics/'), encoding='utf-8')
# This site as a product: the body comes from docs/product/make_public.py, a copy lies here so that this folder can be built alone
(SITE / 'product').mkdir(exist_ok=True)
(SITE / 'product' / 'index.html').write_text(page('This site as a product', 'How this site was planned and tested: user stories, PRD, sprints, old against new, and the numbers it is judged by.', f'<link rel="stylesheet" href="../assets/product.css?v={V}"><div class="pd wrap">' + (SITE / 'tools' / 'product-body.txt').read_text(encoding='utf-8') + '</div><script>if(innerWidth<760)document.querySelectorAll(".pd details.card").forEach(function(d){d.open=false})</script>', 'product', '../', path='product/'), encoding='utf-8')
(SITE / 'about.html').write_text(page('About Sameer Mittimani | Twelve years in vehicle finance', 'Sameer Shreenivas Mittimani: twelve years in vehicle finance, now building toward product management. Background, approach and learning.',about,'about',path='about.html'),encoding='utf-8')

LOCAL = [x for x in PROJECTS if not x.get('external')]
INSHORT = (('problem', 'Problem'), ('who', "Who it's for"), ('call', 'My call'), ('result', 'Result'))
def section_video(s):
    v = s.get('video')
    return f'<figure class="supplemental-image"><div class="s-window"><video src="../assets/video/{v["src"]}" poster="../assets/video/{v["poster"]}" aria-label="{e(v["label"])}" controls playsinline preload="none" width="1920" height="1080" style="display:block;width:100%;height:auto"></video></div><figcaption>{e(v["caption"])}</figcaption></figure>' if v else ''
for n,p in enumerate(LOCAL):
    facts = ''.join(f'<div><dt>{e(f["label"])}</dt><dd>{e(f["value"])}</dd></div>' for f in p['facts'])
    links = actions(p['links'][:1],'s-btn s-btn-main') + actions(p['links'][1:],'s-btn')  # the first link is the one we want clicked
    source_note = ''
    toc = ''.join(f'<a href="#{s.get('id') or f'section-{i}'}"><span>{i:02}</span>{e(s["title"])}</a>' for i,s in enumerate(p['sections'],1))
    sections = ''.join(f'<section id="{s.get('id') or f'section-{i}'}" class="case-section"><span class="section-number">{i:02}</span><h2>{e(s["title"])}</h2>'+''.join(f'<p>{e(text)}</p>' for text in s['paragraphs'])+section_video(s)+'</section>' for i,s in enumerate(p['sections'],1))
    ring = LISTED if p in LISTED else LOCAL
    nextp = ring[(ring.index(p)+1)%len(ring)]
    next_href = nextp.get('external') or f"{nextp['slug']}.html"
    if p.get('try'):
        steps = ''.join(f'<p class="try-label">{e(t["label"])}</p><pre class="try-code s-well"><code>{e(t["code"])}</code></pre>' for t in p['try'])
        gh = f'<p><a class="text-link" href="{e(p["repo"])}">See the code on GitHub</a></p>' if p.get('repo') else ''
        sections += f'<section id="try-it" class="case-section try-it"><details class="s-card"><summary>Run it on your own computer</summary>{steps}{gh}</details></section>'
    supplemental = ''
    if p['slug'] == 'hiremate':
        supplemental = '<figure class="supplemental-image"><div class="s-window"><img src="../assets/images/hiremate-prototype.png" alt="HireMate interview practice prototype" loading="lazy" width="1092" height="1259"></div><figcaption>The clickable practice prototype. This is a concept, with demand and pricing still to validate.</figcaption></figure>'
    short = p.get('in_short')
    inshort = '<section class="in-short wrap" aria-label="In short"><h2>In short</h2><dl>' + ''.join(f'<div class="s-well"><dt>{lab}</dt><dd>{e(short[k])}</dd></div>' for k, lab in INSHORT) + '</dl></section>' if short else ''
    summary = '' if short else f'<p class="case-summary">{e(p["summary"])}</p>'
    factrow = '' if short else f'<section class="case-facts wrap" aria-label="Project facts"><dl>{facts}</dl></section>'
    body = f'''<section class="case-hero wrap">{dial(f'<img src="../assets/tiles/tile-{TILE.get(p["slug"], "course")}.jpg" alt="" width="900" height="900">', "intro-dial")}<a class="back-link" href="../work.html"><span class="s-disc">{BACK}</span> All work</a><div class="project-meta"><span>Case study</span><span class="status{' status-wip' if p['status']=='In progress' else ''}">{p['status']}</span></div><h1>{e(p['title'])}</h1><p class="case-deck">{e(p['kicker'])}</p>{summary}{source_note}<div class="case-actions">{links}</div></section>{inshort}<div class="case-cover wrap">{visual(p,'../','case-visual')}</div>{factrow}<div class="case-layout wrap"><aside class="case-sidebar"><p class="eyebrow">Inside the project</p><nav aria-label="On this page" class="s-seg toc" data-spy>{toc}</nav><a class="text-link" href="../work.html">All projects</a></aside><article class="case-story"><p class="case-intro">{e(p['intro'])}</p><div class="contribution s-well"><h2>My contribution</h2><p>{e(p['role'])}</p></div>{sections}{supplemental}</article></div><section class="next-project wrap"><a class="s-card s-card-xl next-card" href="{next_href}"><div><p class="eyebrow">Up next</p><h2>{e(nextp['title'])}</h2><p>{e(nextp['kicker'])}</p></div><span class="s-disc" aria-hidden="true">{GO}</span></a><a class="text-link" href="../work.html">Back to all work</a></section>'''
    (SITE / 'projects' / f'{p["slug"]}.html').write_text(page(SEO_TITLES.get(p['slug'], p['title']),short_desc(p),body,'work','../',path=f"projects/{p['slug']}.html",share=(f"assets/tiles/tile-{TILE[p['slug']]}.jpg", p['title']) if p['slug'] in TILE else None),encoding='utf-8')

error = '<section class="not-found wrap">' + dial("<b>?</b>", "intro-dial") + '<p class="eyebrow">404</p><h1>Page not found.</h1><p>Check the address, or head back to the projects.</p><div class="hero-actions"><a class="s-btn s-btn-main" href="./">Go home</a><a class="s-btn" href="work.html">Browse all work</a></div></section>'
# ---- Resume page, built from tools/resume-content.json (the same file builds the PDF) ----
R = json.loads((TOOLS / 'resume-content.json').read_text(encoding='utf-8'))
def _ul(items): return '<ul>'+''.join(f'<li>{e(b)}</li>' for b in items)+'</ul>' if items else ''
def _contact(c): return f'<a href="{e(c["url"])}">{e(c["label"])}</a>' if c.get('url') else e(c['label'])
rb = f'<article class="wrap resume"><div class="s-card s-card-xl paper-sheet"><p class="eyebrow">Resume</p><h1>{e(R["name"])}</h1><p class="r-sub">{e(R["title"])}</p>'+(f'<p class="r-sub">{e(R["tagline"])}</p>' if R['tagline'] else '')+f'<p class="r-contact">'+''.join(_contact(c) for c in R['contact_web'])+'</p>'
rb += f'<p class="r-actions"><a class="s-btn s-btn-main" href="assets/Resume_Sameer_Mittimani_PM.pdf">Download as PDF</a></p>'
rb += '<h2>Summary</h2>'+''.join(f'<p>{e(x)}</p>' for x in R['summary'])
rb += '<h2>Skills</h2><dl>'+''.join(f'<dt>{e(x["label"])}</dt><dd>{e(x["text"])}</dd>' for x in R['skills'])+'</dl>'
rb += f'<h2>Tools</h2><p>{e(R["tools"])}</p>'
rb += f'<h2>Experience</h2><p class="r-meta">{e(R["experience_company"])}</p>'
for x in R['experience']:
    rb += f'<h3>{e(x["role"])}</h3><p class="r-meta">{e(x["dates"])} · {e(x["place"])}</p>'+(f'<p>{e(x["intro"])}</p>' if x.get('intro') else '')+_ul(x['bullets'])
rb += '<h2>Education</h2>'+''.join(f'<h3>{e(x["what"])}</h3><p class="r-meta">{e(x["where"])} · {e(x["when"])}</p>' for x in R['education'])
rb += '<h2>Portfolio</h2>'
for x in R['portfolio']:
    rb += f'<h3>{e(x["name"])}</h3><p class="r-meta">{e(x["meta"])} · <a href="{e(x["url"])}">{e(x["url"].replace("https://",""))}</a></p>'+_ul(x['bullets'])
rb += f'<h2>Certifications</h2><p>{e(R["certifications"])}</p><h2>Languages</h2><p>{e(R["languages"])}</p><h2>Hobbies</h2><p>{e(R["hobbies"])}</p></div></article>'
(SITE / 'resume.html').write_text(page('Resume | Sameer Mittimani, Deputy Manager, Auto National Retail', 'Resume of Sameer Shreenivas Mittimani: twelve years at Sundaram Finance, now moving into product ownership.', rb, 'resume', path='resume.html'), encoding='utf-8')

(SITE / '404.html').write_text(page('Page not found','Find your way back to the portfolio of Sameer Mittimani.',error,base='https://samsm.vercel.app/'),encoding='utf-8')
(SITE / 'assets' / 'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1b1c21"/><text x="8" y="44" font-family="Arial,sans-serif" font-weight="700" font-size="34" fill="#ecebe6">sm</text><circle cx="56" cy="43" r="3.500" fill="#ff5a36"/></svg>',encoding='utf-8')
print(f'Built {len(LOCAL)+7} pages in {SITE}')

# sitemap and robots: every page built with a path above
(SITE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{ORIGIN}{u}</loc></url>\n' for u in PAGES + SUBSITE_URLS) + '</urlset>\n', encoding='utf-8')
(SITE / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}sitemap.xml\n', encoding='utf-8')
