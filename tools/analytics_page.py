"""The page /analytics/ (Site analytics). The fixed words are here; assets/analytics.js brings the live numbers. Used by build-site.py.
The questions, one main number and "who acts if it's bad" follow the class notes 16, 26, 37 and 38; the decisions are in docs/product/6-site-analytics.md."""
import html, io, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); FACTS = json.load(io.open(os.path.join(HERE, 'site-facts.json'), encoding='utf-8'))
LIVE, DAILY, BUILD, HAND = '<span class="an-f live">Up to yesterday</span>', '<span class="an-f">Once a day</span>', '<span class="an-f">With each update</span>', '<span class="an-f">A test, not live</span>'
def card(title, sub, inner, fresh=LIVE, cls='needs'): return f'<div class="s-card an-card {cls}"><div class="an-ch"><h2>{title}</h2>{fresh}</div>' + (f'<p class="an-sub">{sub}</p>' if sub else '') + inner + '</div>'
def slot(i, see=True): return f'<div id="an-{i}"></div>' + (f'<p class="an-see" id="an-{i}-see"></p>' if see else '')
def table(heads, rows, cls=''): return f'<div class="an-scroll"><table class="an-t {cls}"><thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in heads) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td data-h="{html.escape(heads[i])}">{c}</td>' for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>'
def soon(*questions): return '<div class="s-card an-card an-empty"><h2>What will stand here</h2><p class="an-sub">Counting has only just begun. From 10 people on, this part answers:</p><ul class="an-list">' + ''.join(f'<li>{q}</li>' for q in questions) + '</ul></div>'
GOOGLE = '<span class="an-f">One to two days late</span>'
# the measures of the PRD: what, where the number of today goes, what is good enough, who does what if not
MEASURES = [('Serious steps', 'the main number', 'serious', '5 of 100 people or more', 'change the first screen'), ('Stayed', 'over 10 seconds, a second page, or an action', 'stayed', 'half of the people or more', 'look at the first screen on a phone'), ('Opened a project', 'one of my case studies', 'projects', 'not less than before', 'move the projects up'),
    ('Page opens in', '3 of 4 page loads', 'lcp', '2.5 seconds', 'repair it the same week'), ('Page errors', 'in visitors&rsquo; browsers', 'errors', 'none', 'repair them the same day'), ('GitHub views', 'all public projects', 'github', 'some every week', 'rewrite the first lines of the README'), ('AI chat answers right', 'fixed test questions, first try', 'chat', 'all of them', 'correct the answer, then test all again')]
# the AI chat is a RAG: search first, answer after (class notes 36, 37, 40 and the workshop of 29 November). Measured by SamsMind/tools/rag_metrics.py, reasons in docs/product/7-ai-chat.md
FIND = [('Recall', 'questions whose right note came', 'found', '9 of 10 or more', 'write that note clearer'), ('Precision', 'pieces that helped, of all pieces found', 'useful', 'half or more', 'bring fewer pieces')]
SAY = [('Right answers', 'what must be in it is in it, at the first try', 'right', 'all of them', 'correct the note, test again'), ('Faithful, by code', 'every number and link stands in my notes', 'faith', '95 of 100 or more', 'make the rules stricter'), ('Faithful, by reading', 'each answer read against my notes, by Claude', 'read', '95 of 100 or more', 'correct the note it mixed up'),
    ('Admits a gap', 'no note on it: says so and invents nothing', 'traps', 'all of them', 'make the rules stricter'), ('Silent without need', 'the note was there, the answer wasn&rsquo;t', 'quiet', 'under 2 of 100', 'repair the rule that stopped it')]
RUN = [('Answer time', 'half of the answers, and 19 of 20', 'time', '6 and 15 seconds', 'change the order of the AI models'), ('No answer', 'all free models busy or down', 'failed', 'under 2 of 100', 'add a spare model'), ('Cost of an answer', 'free AI models only', 'cost', '₹0', 'stay with free models')]
REAL = [('Not in my notes', 'answered with &ldquo;I haven&rsquo;t written about that&rdquo;', 'missing', 'under 2 of 10', 'write the missing note'), ('No answer', 'the chat failed', 'broke', 'under 2 of 100', 'find the reason the same day'), ('Thumbs up', 'of all marks given in the chat', 'thumbs', '8 of 10 or more', 'read the answers marked down')]
TEST = '<span class="an-f test">Tested every Sunday</span>'
def measures(L=MEASURES, name='n'): return '<div class="an-scroll"><table class="an-t an-m"><thead><tr><th scope="col">Metric</th><th scope="col">Now</th><th scope="col">Good enough</th><th scope="col">If not</th></tr></thead><tbody>' + ''.join(f'<tr><td data-h="Metric"><b>{a}</b><small>{b}</small></td><td data-h="Now" class="an-now" id="an-{name}-{i}">not yet</td><td data-h="Good enough">{good}</td><td data-h="If not">{todo}</td></tr>' for a, b, i, good, todo in L) + '</tbody></table></div>'
EVENTS = [('Visit', 'once, when somebody arrives', 'the kind of place they came from, such as Search or LinkedIn', 'Where should I post next?'), ('Page', 'when a page opens', 'the page', 'What do people read?'), ('Go', 'click to another page of this site', 'the page', 'Do they find their way?'), ('Outside', 'click to another site', 'LinkedIn, GitHub, Kaggle, Demo or Other', 'Do they look for more about me?'),
    ('See how', 'click on the proof under a result', 'nothing more', 'Do they want proof?'), ('Resume, download', 'a file is opened', 'the name of the file', 'Does the site do its job?'), ('Email, phone', 'used or copied', 'nothing more', 'Does the site do its job?'), ('Chat', 'opened, asked, answered, failed', 'seconds, never the words', 'Does the AI help?'),
    ('Read', 'when a page is left or hidden', 'seconds', 'Is it worth reading?'), ('Speed, jump, tap', 'once per page', 'milliseconds', 'Is it fast on a phone?'), ('Error', 'when a script fails', 'the kind of error', 'What do I repair today?')]
def body(prefix='../', V=51):
    f = FACTS; n = lambda x: f'{x:,}'
    facts = [(n(f['pages']), 'pages'), (str(f['sites']), 'small sites in one'), (f"{f['classes']} + {f['workshops']}", 'classes and workshops with notes'), (n(round(f['words'], -3)), 'words, about'), (str(f['countries']), 'countries in the coin collection'), (str(f['github']), 'public projects on GitHub')]
    return f'''<link rel="stylesheet" href="{prefix}assets/analytics.css?v={V}-4">
<div class="an wrap an-wait" id="an"><div class="an-head"><div><h1>Site analytics</h1><p class="an-lead">What happens on this site, counted without names. I look at it once a week and change what doesn't work.</p></div>
<span class="s-seg an-days" data-seg id="an-days" role="group" aria-label="Period">{''.join(f'<button type="button" data-d="{d}" aria-label="{t}" aria-pressed="{str(d == 30).lower()}">{t if not d else str(d) + chr(60) + "i> days" + chr(60) + "/i>"}</button>' for d, t in ((7, '7 days'), (14, '14 days'), (30, '30 days'), (90, '90 days'), (0, 'All time')))}</span></div>
<nav class="s-seg an-tabs" data-seg id="an-tabs" aria-label="Parts of this page"><a href="#overview" aria-current="true">Overview</a><a href="#visitors">Visitors</a><a href="#google" aria-label="Google Analytics">Google<i> Analytics</i></a><a href="#github">GitHub</a><a href="#linkedin">LinkedIn</a><a href="#ai-chat">AI chat</a><a href="#quality">Quality</a><a href="#about">About</a><a href="#private" hidden>Private</a></nav>
<p class="an-when" id="an-when"><noscript>The numbers need JavaScript.</noscript></p><p class="sr-only" role="status" id="an-live"></p>

<section class="an-tab" id="overview" aria-label="Overview">
<div class="s-card s-card-xl an-main"><div class="s-dial an-dial" aria-hidden="true"><div class="s-dial-disc"><b id="an-dial">–</b></div><svg class="s-dial-arc" viewBox="0 0 100 100"><circle id="an-ring" cx="50" cy="50" r="41.5" pathLength="100"></circle></svg></div>
<div><div class="an-ch"><p class="an-label">The one main number</p>{LIVE}</div><h2 id="an-main">People who take a serious step</h2><p>A serious step is opening my resume, taking my contact, or reading a project for a minute. That's what this site is for.</p><p class="an-goal" id="an-goal">Goal: 5 of 100, my first guess.</p></div></div>
<div class="an-tiles needs" id="an-tiles"></div>
{card('My metrics', 'I look at them once a week. A number nobody acts on doesn&rsquo;t belong here, so each one has a next step. My own counter began on 24 December: a number appears one day later, from 10 people on.', measures(), LIVE, '')}
{card('What Google Analytics counted', 'The same site, counted a second time by Google. It counts robots and my own visits too, so I compare with it and don&rsquo;t steer by it. <a class="an-go" href="#google">All of Google&rsquo;s numbers</a>', slot('ga-now'), GOOGLE, '')}
{card('Do people come?', '<span id="an-weeks-sub">People per week, Monday to Sunday.</span>', slot('weeks'))}
{card('Where do they leave?', 'Of all people, how many get to each step.', slot('funnel'))}
{card('The site in numbers', 'Only for information. I don&rsquo;t steer by these.', '<dl class="an-facts">' + ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in facts) + '</dl>', BUILD, 'an-factcard')}
</section>

<section class="an-tab" id="visitors" aria-label="Visitors">
{card('Where do they come from?', 'People by kind of source, and how many of them stayed.', slot('sources'))}
{card('What do they read?', 'People per part of the site, and the typical time they spend there. One person can read several parts.', slot('areas'))}
{card('What do they try?', 'People who went one step further.', slot('tried', False))}
<div class="an-two needs">{card('Phone or computer?', 'It decides what I test first.', slot('devices'))}{card('From which country?', '', slot('countries', False))}</div>
<div class="an-two needs">{card('Do they come back?', 'People of this period, seen on two days or more in the last 90 days.', slot('back'))}{card('Does the AI chat help?', 'Counts only, never the questions. <a class="an-go" href="#ai-chat">How good are its answers?</a>', slot('chat', False))}</div>
{soon('Where do people come from: LinkedIn, Search, GitHub, a mail?', 'What do they read, and for how long?', 'Do they click the proof, open a demo or ask the AI?', 'Phone or computer, and from which country?', 'Do they come back?')}
</section>

<section class="an-tab" id="google" aria-label="Google Analytics">
<div class="an-tiles an-auto" id="an-ga-tiles"></div>
{card('How many pages were opened?', 'Page views per day, counted by Google Analytics.', slot('ga-days'), GOOGLE, '')}
<div class="an-two">{card('Where do they come from?', 'Visits by source.', slot('ga-from'), GOOGLE, '')}{card('Phone or computer?', 'People. One person can use both.', slot('ga-devices'), GOOGLE, '')}</div>
<div class="an-two">{card('From which country?', 'People, and how many of their visits stayed: over 10 seconds, or a second page.', slot('ga-lands'), GOOGLE, '')}{card('What do they open?', 'Page views by part of the site.', slot('ga-areas'), GOOGLE, '')}</div>
{card('Why are these numbers different from mine?', '', '<ul class="an-list"><li><b>Google began earlier.</b> It has counted since 5 December, so the site before the new design is in here too. My own counter began on 24 December.</li><li><b>Google counts robots and me.</b> My counter leaves both out.</li><li><b>Google needs a cookie.</b> Who blocks it isn&rsquo;t in Google&rsquo;s numbers.</li><li><b>24 December is missing here.</b> That day I tested the new site, and Google counted my tests.</li></ul><p class="an-see">So the two are never added up. If they move in different directions, I look for the reason.</p>', '', '')}
</section>

<section class="an-tab" id="github" aria-label="GitHub">
<div class="an-tiles an-auto" id="an-gh-tiles"></div>
{card('Do people look at my GitHub?', 'Page views per day, all public projects.', slot('gh-days'), DAILY, '')}
{card('Which projects?', '', slot('gh-repos', False), DAILY, '')}
{card('How do they find it?', 'Page views by kind of site, last 14 days.', slot('gh-from', False), DAILY, '')}
</section>

<section class="an-tab" id="linkedin" aria-label="LinkedIn">
<div class="an-tiles an-auto" id="an-li-tiles"></div>
{card('Are my posts seen?', 'How often my posts were shown, per day.', slot('li-days'), '<span class="an-f">About once a week</span>', '')}
{card('Which posts?', '', slot('li-posts', False), '<span class="an-f">About once a week</span>', '')}
{card('Do they come here?', 'People on this site who came from LinkedIn.', slot('li-here'), LIVE, '')}
<div class="s-card an-card own-only"><div class="an-ch"><h2>How the numbers get here</h2><span class="an-f">Only you see this</span></div><ol class="an-list"><li>Open LinkedIn on the laptop, then Analytics, then Post impressions.</li><li>Press Export at the top right. The file goes to Downloads. The Export of a single post works too.</li><li>The laptop reads it the next morning. Once a week is enough: every day is in the file.</li></ol><p class="an-see">Two numbers are not in the file. Type them here, only you see them:</p><form class="an-off" id="an-li"><label class="s-field"><small>Profile views</small><input inputmode="numeric" name="views" autocomplete="off"></label><label class="s-field"><small>Search appearances</small><input inputmode="numeric" name="searches" autocomplete="off"></label><button class="s-btn">Save</button><span role="status" id="an-li-say"></span></form></div>
</section>

<section class="an-tab" id="ai-chat" aria-label="AI chat">
{card('Does it find the right note?', 'The chat on every page is a RAG: it searches my notes, hands what it finds to an AI model, and the model writes the answer. If the right note doesn&rsquo;t come, the best model can&rsquo;t answer well. So I check the search first.', measures(FIND, 'r') + '<p class="an-see" id="an-r-missed"></p>', TEST, '')}
{card('Is the answer right?', 'Code checks words, numbers and links. It can&rsquo;t see when two true facts are mixed up. For that somebody has to read the answers.', measures(SAY, 'r'), TEST, '')}
{card('Is it quick, and what does it cost?', 'Measured one question at a time, like a visitor asks.', measures(RUN, 'r'), TEST, '')}
{card('What do real visitors get?', 'Totals from the chat&rsquo;s own log, without the automatic tests. Nobody&rsquo;s question is shown here.', measures(REAL, 'r') + '<p class="an-see" id="an-r-asked"></p>', LIVE, '')}
{card('Where do these metrics come from?', 'From my own class notes.', '<ul class="an-list"><li><b>Search first, answer after.</b> Recall, precision and faithfulness are in <a href="https://samsm.vercel.app/IITR/classes/class-37-ai-metrics-and-ai-assisted-analytics/">class 37</a>.</li><li><b>A golden set.</b> Fixed questions with words the answer must have and must not have: <a href="https://samsm.vercel.app/IITR/classes/class-36-ai-app-qa-and-evaluations/">class 36</a> and the <a href="https://samsm.vercel.app/IITR/classes/workshop-2026-11-29-ai-evaluations-and-golden-sets/">workshop of 29 November</a>.</li><li><b>Admits a gap.</b> A RAG makes up less, but it doesn&rsquo;t stop: <a href="https://samsm.vercel.app/IITR/classes/class-40-spotify-and-netflix-ai-engines/">class 40</a>.</li><li><b>The same questions every Sunday.</b> If the answers get worse although nobody changed anything, that is drift. One or two questions can be luck, so I look at the direction over weeks.</li><li><b>Left out:</b> BLEU, ROUGE and perplexity. They compare words and don&rsquo;t say if an answer is true.</li></ul>', '', '')}
</section>

<section class="an-tab" id="quality" aria-label="Quality">
{card('Is it fast for real people?', 'Three of four page loads are at least this good. The line marks Google&rsquo;s limit for &ldquo;good&rdquo;. Jumps: how much the page moves while it loads, 0 is best.', slot('speed'))}
<div class="an-two">{card('Does something break?', 'Errors in visitors&rsquo; browsers.', slot('errors'), LIVE, '')}{card('How heavy is it?', '', f'<p class="an-big">{f["home_kb"]} KB</p><p class="an-see">The home page on its first visit, without Google Analytics. A typical home page weighs about 2,500 KB (HTTP Archive, 2025).</p>', BUILD, '')}</div>
{card('Google&rsquo;s test', 'Lighthouse, mean of six pages, out of 100. Run on my laptop on 24 December 2026.', table(['', 'Phone', 'Computer'], [['Speed', '99.5', '100'], ['Easy to read and use', '99.8', '99.8'], ['Easy to find in search', '100', '100']], 'fit'), HAND, '')}
</section>

<section class="an-tab" id="about" aria-label="About these numbers">
{card('Live or late?', 'This site, Google Analytics, GitHub and LinkedIn are counted separately and never added up. They meet in one place: people who came here from LinkedIn or GitHub.', table(['Numbers', 'Where from', 'How fresh'], [['People, steps, reading, speed, errors, chat', 'My own small counter on every page', '<b>Live for me</b>, about a minute old. <b>For everybody up to yesterday</b> and rounded down to fives, so that nobody can pick out a single visitor'], ['GitHub', 'My laptop reads it every morning', '<b>Once a day.</b> The last full day is yesterday'], ['LinkedIn', 'The file LinkedIn gives me when I press Export', '<b>About once a week</b>, with every day in it. Profile views and searches are only for me'], ['AI chat', 'Test questions my laptop asks, and totals from the chat&rsquo;s own log', '<b>Tests every Sunday.</b> Real questions up to yesterday'], ['Size of the site', 'Counted from its files', '<b>With each update</b> of the site'], ['Google&rsquo;s test', 'Lighthouse', '<b>When I run it</b>'], ['Google Analytics', 'Google', '<b>One to two days late.</b> My laptop reads it every morning. A second count of the same site, in its own part']]), '', '')}
{card('Why these numbers?', 'They follow the product plan of this site: <a href="../product/">This site as a product</a>, with user stories, PRD, sprints and tests.', '', '', '')}
{card('What can&rsquo;t I measure?', '', '<ul class="an-list"><li><b>Why somebody leaves.</b> The numbers show what happened. For the reason I have to ask people.</li><li><b>Who somebody is.</b> The counter doesn&rsquo;t know, and shouldn&rsquo;t.</li><li><b>One person on two devices.</b> They count as two. Somebody who switches counting off isn&rsquo;t counted at all.</li><li><b>If a count is real.</b> Robots are filtered out, but a person who wants to can still fake visits.</li><li><b>Who looks at my GitHub profile.</b> GitHub tells nobody.</li><li><b>If every answer of the AI chat is right.</b> I test it with fixed questions every week. Nobody can test every question.</li></ul>', '', '')}
<div class="s-card an-card" id="privacy"><div class="an-ch"><h2>What this site counts, and what it doesn&rsquo;t</h2></div>
<p><b>My own counter</b> keeps the page, clicks, seconds, phone or computer, country, the kind of site you came from, and two random numbers: one for your visit, one for your browser, which changes after 90 days. It keeps no name, no IP address and nothing you type. All of it is deleted after 13 months. Groups of under 10 visitors aren&rsquo;t shown.</p>
<p><b>Google Analytics</b> runs here too and sets cookies. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this data</a>.</p>
<p><b>The AI chat</b> is separate. It keeps your question and the answer, and an AI service (OpenRouter) writes the answer. Please don&rsquo;t type anything private.</p>
<p>If your browser asks not to be tracked, my own counter stays off. The button stops my counter and Google in this browser.</p>
<p class="an-off"><button type="button" class="s-btn" id="an-off">Don&rsquo;t count me</button><span id="an-off-say" role="status"></span></p><p class="an-sub">Questions about this? <a href="mailto:samsm@outlook.in">samsm@outlook.in</a></p></div>
<details class="s-card an-card an-fold"><summary><h2>Every event I count</h2></summary>{table(['Event', 'When', 'What is kept', 'The question it answers'], [[f'<b>{a}</b>', b, c, d] for a, b, c, d in EVENTS])}</details>
<details class="s-card an-card an-fold" id="an-owner"><summary><h2>For the owner</h2></summary><p>With my key I also see the exact and the small numbers, resume, contacts and LinkedIn profile views.</p><form id="an-key" class="an-off"><label class="s-field"><span class="sr-only">Key</span><input type="password" id="an-key-in" autocomplete="off" placeholder="Key"></label><button class="s-btn">Open</button><span id="an-key-say" role="status"></span></form></details>
</section>

<section class="an-tab" id="private" aria-label="Private" hidden>
<div class="an-tiles" id="an-m-tiles"></div>
<div class="an-two">{card('What did they open?', 'People per file.', slot('m-files', False), LIVE, '')}{card('Where did they go next?', 'People who clicked to another site.', slot('m-out', False), LIVE, '')}</div>
{card('Old or new?', 'Share of people who took a serious step. Only while an A/B test runs.', slot('m-ab', False), LIVE, '')}
{card('Behind the scenes', 'Is the counter itself healthy?', slot('m-box', False), LIVE, '')}
</section>
</div><script defer src="{prefix}assets/analytics.js?v={V}-4"></script>'''
