from pathlib import Path
import json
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

LOADER = '<div class="loader" id="loader" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><circle class="coin-ring" cx="50" cy="50" r="44" pathLength="1"/><text class="coin-letter" x="50" y="53" text-anchor="middle" dominant-baseline="central">S</text></svg></div><script>try{if(sessionStorage.getItem(\'sIntro\'))document.getElementById(\'loader\').remove();else sessionStorage.setItem(\'sIntro\',\'1\')}catch(e){}</script>'

ORIGIN = 'https://samsm.vercel.app/'
GTM_ID = 'GTM-PLPQ33M5'
GTM_HEAD = ("<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});"
            "var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;"
            "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);"
            f"}})(window,document,'script','dataLayer','{GTM_ID}');</script>")
GTM_BODY = f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'
PAGES = []

# SEO audit 6 Dec 2026: page titles for project pages (h1 stays p['title'])
SEO_TITLES = {'my-money': 'My Money: a passbook that explains itself', 'cercit': 'cercit: AI loan-review demo for car loans', 'coins': 'World of Coins: interactive coin catalogue', 'hiremate': 'HireMate: mock-interview concept for banking jobs', 'pagefit': 'pagefit: PDF page-fit tool', 'pm-portfolio': 'PM Portfolio: course deliverables', 'samsmind': 'Ask Sameer: a chatbot that answers about my work', 'upi-recovery': 'Wrong UPI payment recovery project', 'wpl': 'WPL data and analytics on Kaggle'}
def short_desc(p):
    s = p['summary']
    if len(s) <= 160:
        return s
    first = s.split('. ')[0].rstrip('.') + '.'
    return first if len(first) <= 160 else s[:157].rsplit(' ', 1)[0] + '...'

# Sub-site pages listed in sitemap.xml (canonical addresses; noindexed pages left out)
SUBSITE_URLS = [
    'IITR/', 'IITR/roadmap.html', 'IITR/projects.html',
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

def page(title, desc, body, active='', prefix='', base='', path=None):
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
        person = {'@context': 'https://schema.org', '@type': 'Person', '@id': ORIGIN + '#person', 'name': 'Sameer Shreenivas Mittimani', 'url': ORIGIN, 'image': ORIGIN + 'assets/images/sameer.jpg', 'alternateName': 'Sameer Mittimani', 'jobTitle': 'Deputy Manager, Auto, National Retail Team', 'worksFor': {'@type': 'Organization', 'name': 'Sundaram Finance'}, 'email': 'mailto:samsm@outlook.in', 'homeLocation': {'@type': 'Place', 'name': 'Chennai, India'}, 'sameAs': ['https://www.linkedin.com/in/sameersm', 'https://github.com/cercit', 'https://www.kaggle.com/cercit']}
        schema = '<script type="application/ld+json">'+json.dumps(person,ensure_ascii=False)+'</script>'
    return f'''<!doctype html>
<html lang="en" data-theme="dark">
<head>{GTM_HEAD}<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{base_tag}
<title>{e(full_title)}</title><meta name="description" content="{e(desc)}">
<meta name="author" content="Sameer Shreenivas Mittimani">
<meta name="theme-color" content="#0a0a0f"><meta property="og:title" content="{e(full_title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website">
{canon}<meta property="og:image" content="{ORIGIN}assets/images/sameer.jpg"><meta property="og:image:width" content="900"><meta property="og:image:height" content="900"><meta property="og:image:alt" content="Sameer Shreenivas Mittimani"><meta name="twitter:card" content="summary_large_image">{schema}
<script>try{{var t=localStorage.getItem('sameer-portfolio-theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}}catch(e){{}}</script><link rel="icon" type="image/svg+xml" href="{prefix}assets/favicon.svg"><link rel="stylesheet" href="{prefix}assets/fonts.css"><link rel="stylesheet" href="{prefix}assets/style.css?v=39">{'<link rel="stylesheet" href="assets/home.css?v=39">' if active == 'home' else ''}<script defer src="{prefix}assets/app.js?v=39"></script><script defer src="{prefix}assets/ask.js?v=39"></script></head>
<body>{GTM_BODY}{LOADER if active == 'home' else ''}<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header wrap"><a class="brand" href="{prefix or './'}" aria-label="Sameer Mittimani, home"><span class="monogram" aria-hidden="true"><span>S</span>ameer</span></a><nav class="desktop-nav" aria-label="Main navigation">{navlinks()}<a class="resume-link" href="{prefix}assets/Resume_Sameer_Mittimani_PM.pdf">Resume {ARROW}<span class="sr-only"> (PDF)</span></a></nav><div class="header-tools"><button class="icon-button theme-button" data-theme-toggle aria-label="Switch to light theme"><svg class="moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/></svg><svg class="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></button><button id="menuToggle" class="menu-toggle" aria-controls="menuDialog" aria-expanded="false">Menu <span aria-hidden="true">☰</span></button></div></header>
<dialog id="menuDialog" aria-label="Navigation"><div class="dialog-top"><span class="eyebrow">Navigation</span><button id="menuClose" class="icon-button" aria-label="Close menu">×</button></div><nav aria-label="Mobile navigation">{navlinks()}<a href="{prefix}assets/Resume_Sameer_Mittimani_PM.pdf">Resume (PDF) {ARROW}</a></nav><p>Chennai, India</p></dialog>
<main id="main">{body}</main>
<footer id="contact" class="contact-footer"><div class="wrap"><div class="contact-top"><div class="contact-main"><h2>Let's talk product.</h2><p>I'm working toward a product role and would like to hear from people building in finance, auto or data. Happy to walk through a project or compare notes.</p><div class="email-group"><a class="button email-button" href="mailto:samsm@outlook.in">Email me {ARROW}</a><span class="email-plain">samsm@outlook.in</span></div></div><nav class="contact-links" aria-label="Elsewhere"><span class="contact-links-label">Elsewhere</span><a href="https://www.linkedin.com/in/sameersm">LinkedIn</a><a href="https://github.com/cercit">GitHub</a><a href="https://www.kaggle.com/cercit">Kaggle</a><a href="{prefix}assets/Resume_Sameer_Mittimani_PM.pdf">Resume (PDF)</a></nav></div><div class="footer-fine"><span>Sameer Shreenivas Mittimani</span><a href="{prefix}about.html">More about me</a><span>Chennai, India, 2026</span></div></div></footer></body></html>'''

def visual(p, prefix='', mode=''):
    slug = p['slug']
    if p.get('image'):
        if slug == 'upi-recovery':
            return f'<div class="project-visual visual-upi {mode}"><span class="visual-label">Report a wrong UPI payment</span><img src="{prefix}assets/images/{p["image"]}" alt="{e(p["alt"])}" loading="lazy" width="572" height="1600"><span class="visual-foot">Independent product concept</span></div>'
        labels = {'cercit': ('cercit / credit review', 'Working demo · synthetic customer data'), 'hiremate': ('hiremate / role-specific practice', 'Strategy and clickable prototype'), 'coins': ('world of coins / collection catalogue', 'The public collection catalogue'), 'samsmind': ('samsm.vercel.app / chat', 'Live chatbot · a real answer'), 'finstack': ('dealerfinance / loan journey', 'Cohort project · invented test values'), 'iitr': ('masai classes / course tracker', 'Live site · updated as the course runs'), 'ownly-together': ('ownly together / group ordering', 'Live prototype · concept, not an official Rapido product'), 'gtavi': ('9 rockstar products / gta vi countdown', 'Live series · independent, not a Rockstar site')}
        bar, caption = labels.get(slug, (p['title'], p['status']))
        width, height = {'cercit': (1265, 712), 'hiremate': (1920, 1140), 'coins': (1265, 712), 'samsmind': (1265, 712), 'finstack': (1265, 712), 'iitr': (1265, 712), 'ownly-together': (1265, 712), 'gtavi': (1265, 712)}.get(slug, (1600, 950))
        dark = f'<img class="img-dark" src="{prefix}assets/images/{p["image_dark"]}" alt="{e(p["alt"])}" loading="lazy" width="{width}" height="{height}">' if p.get('image_dark') else ''
        loading = 'loading="eager" fetchpriority="high"' if mode == 'hero-preview' else 'loading="lazy"'
        return f'<div class="project-visual visual-{slug} {mode}"><div class="browser-frame"><div class="browser-bar"><span aria-hidden="true">● ● ●</span><span>{e(bar)}</span><span aria-hidden="true">↗</span></div><img{' class="img-light"' if p.get('image_dark') else ''} src="{prefix}assets/images/{p["image"]}" alt="{e(p["alt"])}" {loading} width="{width}" height="{height}">{dark}</div><span class="visual-foot">{e(caption)}</span></div>'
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
    return f'''<article class="project-card{' feature-card' if feature else ''}" data-project-card data-category="{p['category']}" data-search="{e(p['title']+' '+p['category']+' '+p['kicker']+' '+p['summary']+' '+p['status'])}"><a class="visual-link" tabindex="-1" aria-hidden="true" href="{href}">{visual(p)}</a><div class="card-copy"><div class="project-meta"><span>{number or p['category']}</span><span class="status{' status-wip' if p['status'] == 'In progress' else ''}">{p['status']}</span></div><h3><a href="{href}">{e(p['title'])} <span aria-hidden="true">↗</span></a></h3><p class="card-kicker">{e(p['kicker'])}</p><p>{e(p['summary'])}</p><a class="text-link" href="{href}">Read the case study <span aria-hidden="true">→</span></a>{(' <a class="text-link card-code" href="'+e(p['repo'])+'">Code on GitHub</a>') if p.get('repo') else ''}</div></article>'''

# ---- Home, Hallmark redesign (Dec 2026): work first, the career told once, no eyebrows or emoji. Styles in assets/home.css ----
def h_tile(p, art):
    h = p.get('home_tile', {})  # home card can differ from the project page
    href = p.get('external') or f"projects/{p['slug']}.html{h.get('anchor', '')}"
    return f'''<article class="tile"><a class="tile-link" href="{href}"><div class="tile-art"><img src="assets/tiles/tile-{art}.jpg" alt="" loading="lazy" width="900" height="900"></div><h3>{e(h.get('title') or p.get('tile_title') or p['title'])}</h3><p class="tile-text">{e(h.get('text') or p.get('tile_text') or p['summary'])}</p><p class="tile-meta">{e(h.get('status') or p['status'])}</p></a></article>'''
ROLES = [
    ('2024', 'April 2024 to now', 'Chennai', 'Deputy Manager, Auto National Retail Team', 'I work on enquiry lifecycles and Vahan market analysis, and helped build Power BI and Excel reports. The work connects what happens in branches with the national retail business.'),
    ('2022', 'April 2022 to March 2024', 'Bellary', 'Deputy Manager, Working Capital Finance', 'I worked on lending-product rollout, including Bulk Diesel Finance, and coordinated with branches and channel partners.'),
    ('2015', 'August 2015 to March 2022', 'Bijapur', 'Cashier, then Branch Accountant', 'Branch accounts and loan operations put me close to the everyday work of documentation, repayments and customer follow-up. I became Branch Accountant in 2017.'),
    ('2014', 'August 2014 to August 2015', 'Shahpur', 'Customer Support Executive', 'My first role covered loan processing, credit assessments and compliance work. This was where I learned how a loan file moves through a branch.'),
]
ROLE_LIS = ''.join(f'<li><p class="h-when"><time datetime="{y}">{e(d)}</time>, {e(pl)}</p><h3>{e(t)}</h3><p>{e(x)}</p></li>' for y,d,pl,t,x in ROLES)
AI = '<section class="h-ai wrap" id="ai-utilities"><div class="h-head"><h2>My AI skills, agents and prompts.</h2><p>The AI tools I use every day, cleaned of personal and company details so anyone can copy them.</p><a class="h-link" href="https://github.com/cercit/AI-Skills">All on GitHub</a></div><div class="h-ai-grid"><article><p class="h-count">14 skills</p><h3>Skills</h3><p>Instructions AI loads when a task matches: a résumé tailor, a LinkedIn hook writer, a writing-voice filter, a fact-checked web research agent and a private money app that explains every payment.</p><a class="h-link" href="https://github.com/cercit/AI-Skills#readme">Browse the skills</a></article><article><p class="h-count">8 agents</p><h3>Agents</h3><p>Helpers for Claude Code, Codex and Cursor that each take one kind of job: meeting notes, PRDs, market research, spreadsheets and PDFs with no half-empty pages.</p><a class="h-link" href="https://github.com/cercit/AI-Skills/tree/main/agents">Browse the agents</a></article><article><p class="h-count">8 prompts</p><h3>Prompts</h3><p>Paste-in prompts for ChatGPT, Gemini or Claude. Each one asks you questions one at a time, plays back its plan and waits for your go.</p><a class="h-link" href="https://github.com/cercit/AI-Skills/tree/main/prompts">Browse the prompts</a></article></div></section>'
home = '''<section class="h-hero wrap"><div class="h-hero-copy"><h1>Sameer Shreenivas Mittimani.</h1><p class="h-hero-line">Twelve years in vehicle finance.<br>Now building toward product management.</p><div class="h-actions"><a class="button" href="#selected-work">See my work</a><a class="h-link" href="assets/Resume_Sameer_Mittimani_PM.pdf">Resume (PDF)</a></div></div><figure class="h-portrait"><img src="assets/images/sameer.jpg" alt="Sameer Mittimani" width="900" height="900" loading="eager" fetchpriority="high"><figcaption>Originally from Dharwad. Now in Chennai.</figcaption></figure></section>
<section class="h-work wrap" id="selected-work"><div class="h-head"><h2>What I've been building.</h2><p>My own money app, two lending builds, a chatbot that answers from my notes, a live group-ordering prototype and a GTA VI product series. Open one to see the decisions behind it.</p><a class="h-link" href="work.html">All @@N@@ projects</a></div>''' + '<div class="tile-grid">'+''.join(h_tile(P[s], a) for s, a in [('my-money', 'mymoney'), ('cercit', 'cercit'), ('samsmind', 'asksameer'), ('finstack', 'dealerfinance'), ('ownly-together', 'ownly'), ('gtavi', 'gtavi')])+'</div></section>' + '''
<section class="h-story wrap" id="journey"><div class="h-story-intro"><h2>From a branch counter to product.</h2><p>I'm a Deputy Manager at Sundaram Finance. I started in 2014 in customer support at a branch, processing loans, and now work in national auto retail analytics.</p><p>Those roles made me interested in how the process itself is designed: what information someone needs, where a file gets stuck, and what would help them take the next step.</p><p>I'm studying Product Management with Applied AI through Masai and iHUB DivyaSampark, IIT Roorkee. The projects here are how I'm putting that experience into product work.</p><div class="h-links"><a class="h-link" href="about.html">More about me</a><a class="h-link" href="resume.html">Read my resume</a></div></div><ol class="h-roles" id="career" aria-label="Roles at Sundaram Finance">''' + ROLE_LIS + '</ol></section>' + AI
home = home.replace('@@N@@', str(len(PROJECTS)))
(SITE / 'index.html').write_text(page('Sameer Mittimani | Vehicle finance to product management portfolio',"Sameer Shreenivas Mittimani: Deputy Manager at Sundaram Finance, building toward product management. Career, working demos and product case studies.",home,'home',path=''),encoding='utf-8')

filters = '<div class="work-controls" data-filters hidden><div class="filter-buttons" role="group" aria-label="Filter projects">'+''.join(f'<button data-filter="{value}" aria-pressed="{str(value == "all").lower()}">{label}</button>' for value,label in [('all','All work'),('product','Product'),('tools','Tools'),('analytics','Analytics'),('personal','Personal')])+'</div><label class="search-label"><span class="sr-only">Search projects</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input id="workSearch" type="search" placeholder="Search projects" autocomplete="off"></label></div>'
work = '<section class="page-intro wrap"><p class="eyebrow">Products, tools and side projects</p><h1>My work.</h1><p>Some of these projects run today. Others are concepts or builds in progress. Each one explains the problem, what I did and where the work stands.</p></section><section class="work-index wrap" aria-label="All projects">'+filters+'<div class="work-count"><span id="projectCount" role="status" aria-live="polite">'+str(len(PROJECTS))+' projects</span></div><div class="work-grid">'+''.join(card(p) for p in PROJECTS)+'</div><div id="noResults" class="empty-state" hidden><h2>No projects match that search.</h2><p>Try another word or clear the filters.</p><button id="clearFilters" class="button">Clear filters</button></div></section>'

(SITE / 'work.html').write_text(page('Product projects and case studies', 'Product projects, tools and analytics by Sameer Mittimani. Read the decisions, evidence and honest limitations behind each project.',work,'work',path='work.html'),encoding='utf-8')

about = '''<section class="about-hero wrap"><div><p class="eyebrow">About me</p><h1>I'm Sameer.</h1><p class="lede">I work in vehicle finance and I'm making the move toward product management.</p><p>I joined Sundaram Finance in 2014. Since then, I've worked in customer support, branch accounts, working capital finance and national retail analytics. Today I'm a Deputy Manager on the Auto National Retail Team in Chennai.</p><p>Loan operations gave me plenty of questions about how products are designed. I'm now working through some of those questions by building my own, alongside studying Product Management with Applied AI.</p><a class="button" href="assets/Resume_Sameer_Mittimani_PM.pdf">Read my resume (PDF) <span aria-hidden="true">↗</span></a></div><figure class="portrait"><img src="assets/images/sameer.jpg" alt="Sameer Shreenivas Mittimani" width="900" height="900"><figcaption>Sameer Shreenivas Mittimani<br><span>Chennai, India · Originally from Dharwad</span></figcaption></figure></section>
<section class="about-section wrap"><div><p class="eyebrow">What I bring to product work</p><h2>I've worked with the people using the process.</h2></div><div class="career-list"><article><div><h3>Customer and branch experience</h3><p>In Shahpur and Bijapur, I worked on documentation, loan processing and customer follow-up. I know how much depends on having the right information at the right step.</p></div></article><article><div><h3>Experience rolling out a lending product</h3><p>In working capital finance, I worked with branches and channel partners on product rollout. That meant working through how the product would be explained and used in the field.</p></div></article><article><div><h3>A view across the retail business</h3><p>Since April 2024, my work has included enquiry analytics and market analysis, and I helped build Power BI and Excel reports for the national team. I use data to connect individual branch activity with a wider business picture.</p></div></article><a class="text-link" href="./#career">See my career timeline <span aria-hidden="true">→</span></a></div></section>
<section class="approach-section"><div class="wrap approach-grid"><div><p class="eyebrow">How I work</p><h2>Define the problem.<br>Build something to test.</h2></div><div><p>For cercit, I chose salaried car loans, wrote the requirements and credit rules, and checked the build against them. For UPI recovery, I worked through what a sender should be able to do after a wrong payment. Different problems need different kinds of evidence.</p><p>I use AI for research, prototypes and implementation. I make the product decisions and review the output. Each case study describes my contribution, including where AI helped with the code.</p><p>I'm also clear about what's unfinished. cercit runs with synthetic data. HireMate and UPI recovery are concepts.</p></div></div></section>
<section class="about-section wrap"><div><p class="eyebrow">Education</p><h2>What I'm learning.</h2></div><div class="education"><h3>Product Management with Applied AI</h3><p>Masai and iHUB DivyaSampark, IIT Roorkee</p><p>I'm applying the coursework through research, product strategy, requirements and prototypes.</p><a class="text-link" href="https://samsm.vercel.app/IITR/">Follow the course, class by class <span aria-hidden="true">↗</span></a><div class="education-history"><p><strong>MBA, Finance</strong><br>KLE's IMSR, Hubli · 2012–2014</p><p><strong>B.Com.</strong><br>Karnataka Arts & Commerce College, Dharwad · 2009–2012</p></div></div></section>
<section class="offscreen wrap"><p class="eyebrow">Outside work</p><h2>I collect world coins.</h2><p>I catalogue my collection on Numista and built World of Coins to browse it by country, issuer and series. Collecting gives me another reason to build useful software, and plenty of details to get lost in.</p><p>When I'm not cataloguing coins, I'm usually gaming.</p><a class="text-link" href="projects/coins.html">See World of Coins <span aria-hidden="true">↗</span></a></section>'''

(SITE / 'about.html').write_text(page('About Sameer Mittimani | Twelve years in vehicle finance', 'Sameer Shreenivas Mittimani: twelve years in vehicle finance, now building toward product management. Background, approach and learning.',about,'about',path='about.html'),encoding='utf-8')

LOCAL = [x for x in PROJECTS if not x.get('external')]
def section_video(s):
    v = s.get('video')
    return f'<figure class="supplemental-image"><video src="../assets/video/{v["src"]}" poster="../assets/video/{v["poster"]}" aria-label="{e(v["label"])}" controls playsinline preload="none" width="1920" height="1080" style="display:block;width:100%;height:auto"></video><figcaption>{e(v["caption"])}</figcaption></figure>' if v else ''
for n,p in enumerate(LOCAL):
    facts = ''.join(f'<div><dt>{e(f["label"])}</dt><dd>{e(f["value"])}</dd></div>' for f in p['facts'])
    links = actions(p['links'],'button button-secondary')
    source_note = ''
    toc = ''.join(f'<a href="#{s.get('id') or f'section-{i}'}"><span>{i:02}</span>{e(s["title"])}</a>' for i,s in enumerate(p['sections'],1))
    sections = ''.join(f'<section id="{s.get('id') or f'section-{i}'}" class="case-section"><span class="section-number">{i:02}</span><h2>{e(s["title"])}</h2>'+''.join(f'<p>{e(text)}</p>' for text in s['paragraphs'])+section_video(s)+'</section>' for i,s in enumerate(p['sections'],1))
    nextp = LOCAL[(n+1)%len(LOCAL)]
    if p.get('try'):
        steps = ''.join(f'<p class="try-label">{e(t["label"])}</p><pre class="try-code"><code>{e(t["code"])}</code></pre>' for t in p['try'])
        gh = f'<p><a class="text-link" href="{e(p["repo"])}">See the code on GitHub</a></p>' if p.get('repo') else ''
        sections += f'<section id="try-it" class="case-section try-it"><span class="section-number">{len(p["sections"])+1:02}</span><h2>Try it yourself</h2>{steps}{gh}</section>'
        toc += f'<a href="#try-it"><span>{len(p["sections"])+1:02}</span>Try it yourself</a>'
    supplemental = ''
    if p['slug'] == 'hiremate':
        supplemental = '<figure class="supplemental-image"><img src="../assets/images/hiremate-prototype.png" alt="HireMate interview practice prototype" loading="lazy" width="1092" height="1259"><figcaption>The clickable practice prototype. This is a concept, with demand and pricing still to validate.</figcaption></figure>'
    body = f'''<section class="case-hero wrap"><a class="back-link" href="../work.html"><span aria-hidden="true">←</span> All work</a><div class="project-meta"><span>{p['category']} / case study</span><span class="status{' status-wip' if p['status']=='In progress' else ''}">{p['status']}</span></div><h1>{e(p['title'])}</h1><p class="case-deck">{e(p['kicker'])}</p><p class="case-summary">{e(p['summary'])}</p>{source_note}<div class="case-actions">{links}</div></section><div class="case-cover wrap">{visual(p,'../','case-visual')}</div><section class="case-facts wrap" aria-label="Project facts"><dl>{facts}</dl></section><div class="case-layout wrap"><aside class="case-sidebar"><p class="eyebrow">Inside the project</p><nav aria-label="On this page">{toc}</nav><a class="text-link" href="../work.html">All projects <span aria-hidden="true">↗</span></a></aside><article class="case-story"><p class="case-intro">{e(p['intro'])}</p><div class="contribution"><h2>My contribution</h2><p>{e(p['role'])}</p></div>{sections}{supplemental}</article></div><section class="next-project wrap"><div><p class="eyebrow">Up next</p><h2><a href="{nextp['slug']}.html">{e(nextp['title'])} <span aria-hidden="true">↗</span></a></h2><p>{e(nextp['kicker'])}</p></div><a class="text-link" href="../work.html">Back to all work <span aria-hidden="true">→</span></a></section>'''
    (SITE / 'projects' / f'{p["slug"]}.html').write_text(page(SEO_TITLES.get(p['slug'], p['title']),short_desc(p),body,'work','../',path=f"projects/{p['slug']}.html"),encoding='utf-8')

error = '<section class="not-found wrap"><p class="eyebrow">404</p><h1>Page not found.</h1><p>Check the address, or head back to the projects.</p><div class="hero-actions"><a class="button" href="./">Go home <span aria-hidden="true">→</span></a><a class="text-link" href="work.html">Browse all work <span aria-hidden="true">↗</span></a></div></section>'
# ---- Resume page, built from tools/resume-content.json (the same file builds the PDF) ----
R = json.loads((TOOLS / 'resume-content.json').read_text(encoding='utf-8'))
def _ul(items): return '<ul>'+''.join(f'<li>{e(b)}</li>' for b in items)+'</ul>' if items else ''
def _contact(c): return f'<a href="{e(c["url"])}">{e(c["label"])}</a>' if c.get('url') else e(c['label'])
RESUME_CSS = '<style>.resume{max-width:860px;padding-block:56px 80px}.resume h1{font-size:clamp(38px,6vw,64px);line-height:1.05;margin:8px 0 10px}.resume .r-sub{font-size:20px;margin:0 0 6px}.resume .r-contact{display:flex;flex-wrap:wrap;gap:6px 22px;margin:14px 0 0;font-size:16px}.resume h2{font-size:15px;letter-spacing:.14em;text-transform:uppercase;margin:46px 0 14px;padding-top:22px;border-top:1px solid var(--line)}.resume h3{font-size:21px;margin:26px 0 2px}.resume .r-meta{margin:0 0 8px;font-size:15px;opacity:.75}.resume ul{margin:8px 0 0;padding-left:20px}.resume li{margin:7px 0}.resume dl{margin:0}.resume dt{font-weight:600;margin-top:12px}.resume dd{margin:2px 0 0}.resume .r-actions{margin-top:22px}.resume .r-contact a,.resume .r-meta a{text-decoration:underline;text-underline-offset:3px}</style>'
rb = f'<article class="wrap resume">{RESUME_CSS}<p class="eyebrow">Resume</p><h1>{e(R["name"])}</h1><p class="r-sub">{e(R["title"])}</p>'+(f'<p class="r-sub">{e(R["tagline"])}</p>' if R['tagline'] else '')+f'<p class="r-contact">'+''.join(_contact(c) for c in R['contact_web'])+'</p>'
rb += f'<p class="r-actions"><a class="text-link" href="assets/Resume_Sameer_Mittimani_PM.pdf">Download as PDF {ARROW}</a></p>'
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
rb += f'<h2>Certifications</h2><p>{e(R["certifications"])}</p><h2>Languages</h2><p>{e(R["languages"])}</p><h2>Hobbies</h2><p>{e(R["hobbies"])}</p></article>'
(SITE / 'resume.html').write_text(page('Resume | Sameer Mittimani, Deputy Manager, Auto National Retail', 'Resume of Sameer Shreenivas Mittimani: twelve years at Sundaram Finance, now moving into product ownership.', rb, 'resume', path='resume.html'), encoding='utf-8')

(SITE / '404.html').write_text(page('Page not found','Find your way back to the portfolio of Sameer Mittimani.',error,base='https://samsm.vercel.app/'),encoding='utf-8')
(SITE / 'assets' / 'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0a0a0f"/><text x="8" y="44" font-family="Arial,sans-serif" font-size="36" fill="#f59e0b">sm</text><circle cx="55" cy="45" r="3" fill="#f59e0b"/></svg>',encoding='utf-8')
print(f'Built {len(PROJECTS)+4} pages in {SITE}')

# sitemap and robots: every page built with a path above
(SITE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{ORIGIN}{u}</loc></url>\n' for u in PAGES + SUBSITE_URLS) + '</urlset>\n', encoding='utf-8')
(SITE / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}sitemap.xml\n', encoding='utf-8')
