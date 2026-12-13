const $ = id => document.getElementById(id);

// ---------- Icons (from the sprite in index.html) ----------
const SVGNS = 'http://www.w3.org/2000/svg';
function icon(id) {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
  const u = document.createElementNS(SVGNS, 'use');
  u.setAttribute('href', '#i-' + id);
  s.append(u);
  return s;
}

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

// ---------- Sample gallery ----------
const SAMPLES = [
  {icon: 'globe', title: 'Bakery website', hint: 'Menu and ordering',
   text: "Build a modern website quickly for my bakery. It should have our menu and let people order."},
  {icon: 'phone', title: 'Fitness app', hint: 'Mobile workouts',
   text: "We need a simple mobile app for our gym members to book classes and track workouts. It should be user-friendly and fast. Launch before the new year."},
  {icon: 'camera', title: 'Portfolio page', hint: 'Photographer',
   text: "I am a photographer and want a clean portfolio site with a gallery and a contact form. I will send my photos. Budget is around 20000 rupees."},
  {icon: 'cart', title: 'Online store', hint: 'Shopify shop',
   text: "Set up a nice Shopify store for my handmade candles with online payments. Easy checkout is important. I need it within 3 weeks."},
  {icon: 'dash', title: 'School dashboard', hint: 'Very vague',
   text: "Our school wants a flexible dashboard for teachers. Make it professional and easy to use. We will decide the details later."}
];

const gallery = $('gallery');
SAMPLES.forEach(s => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'card'; b.setAttribute('role', 'listitem');
  const ic = document.createElement('span'); ic.className = 'ico'; ic.append(icon(s.icon));
  const tx = document.createElement('span'); tx.className = 't';
  const t = document.createElement('strong'); t.textContent = s.title;
  const h = document.createElement('span'); h.className = 'h'; h.textContent = s.hint;
  tx.append(t, h);
  b.append(ic, tx);
  b.onclick = () => {
    $('input').value = s.text; $('msg').textContent = '';
    document.querySelectorAll('.card').forEach(c => c.classList.remove('picked'));
    b.classList.add('picked');
    updateCounter(); $('input').focus();
  };
  gallery.append(b);
});

// ---------- Before and after: one-click example ----------
$('tryExample').onclick = () => {
  const s = SAMPLES.find(x => x.title === 'Portfolio page');
  $('input').value = s.text; updateCounter();
  document.querySelectorAll('.card').forEach(c => c.classList.toggle('picked', c.textContent.includes(s.title)));
  $('go').click();
};

// ---------- Character counter and Ctrl+Enter ----------
function updateCounter() { $('counter').textContent = $('input').value.length + ' / 3000'; }
$('input').addEventListener('input', updateCounter);
$('input').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('go').click(); }
});
updateCounter();

// ---------- Analyse with progress messages ----------
const PROGRESS = [
  'Reading the request...',
  "Finding the client's exact words...",
  'Checking every quote...',
  'Building your brief...'
];
let progressTimer = null;

function setLoading(on) {
  $('go').disabled = on;
  $('go').classList.toggle('loading', on);
  clearInterval(progressTimer);
  if (!on) { $('gotext').textContent = 'Analyse request'; return; }
  let n = 0;
  $('gotext').textContent = PROGRESS[0];
  progressTimer = setInterval(() => {
    n = Math.min(n + 1, PROGRESS.length - 1);   // stay on the last message until done
    $('gotext').textContent = PROGRESS[n];
  }, 1400);
}

$('go').onclick = async () => {
  const text = $('input').value.trim();
  $('msg').textContent = '';
  if (!text) { $('msg').textContent = 'Paste a client request first.'; $('input').focus(); return; }
  setLoading(true);
  try {
    const r = await fetch('/api/analyze', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text})
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Something went wrong. Try again.');
    render(text, d);
  } catch (e) { $('msg').textContent = e.message; }
  setLoading(false);
};

// ---------- Count-up animation ----------
function countUp(el, to) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || to === 0) { el.textContent = to; return; }
  const start = performance.now(), dur = 700;
  const step = now => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(to * p);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- Render ----------
function render(text, d) {
  $('results').hidden = false;
  $('ba').hidden = true;

  // Highlight quotes in the original text (textContent only, so nothing runs as HTML)
  const orig = $('orig'); orig.textContent = '';
  const marks = d.items.filter(i => i.start !== null).map(i => ({s: i.start, e: i.end, cls: i.label, id: i.id}))
    .concat(d.vague_terms.map(v => ({s: v.start, e: v.end, cls: 'vague'})))
    .sort((a, b) => a.s - b.s);
  const els = {}; let pos = 0;
  marks.forEach(m => {
    if (m.s < pos) return;
    orig.append(text.slice(pos, m.s));
    const el = document.createElement('mark'); el.className = m.cls; el.textContent = text.slice(m.s, m.e);
    orig.append(el); if (m.id) els[m.id] = el; pos = m.e;
  });
  orig.append(text.slice(pos));

  // Status summary with count-up
  const counts = {confirmed: 0, unclear: 0, missing: 0};
  d.items.forEach(i => { if (counts[i.label] !== undefined) counts[i.label]++; });
  const sum = $('summary'); sum.textContent = '';
  ['confirmed', 'unclear', 'missing'].forEach(k => {
    const box = document.createElement('div'); box.className = 'count ' + k;
    const n = document.createElement('b'); n.textContent = '0';
    box.append(n, k[0].toUpperCase() + k.slice(1));
    sum.append(box);
    countUp(n, counts[k]);
  });

  // Clarity score = confirmed share of all findings
  const total = counts.confirmed + counts.unclear + counts.missing;
  const score = total ? Math.round(counts.confirmed / total * 100) : 0;
  $('scoretext').textContent = score + '%';
  $('scorefill').style.width = '0';
  setTimeout(() => { $('scorefill').style.width = score + '%'; }, 60);
  document.querySelector('.bar').setAttribute('aria-valuenow', score);
  $('scorehint').textContent = score >= 70
    ? 'Clear request. Only a few things left to confirm.'
    : score >= 40
      ? 'Partly clear. Ask the questions below before you start.'
      : 'Very vague. Ask the questions below first.';
  lastReport = {text, d, counts, score, hint: $('scorehint').textContent};

  // Findings list
  const list = $('items'); list.textContent = '';
  d.items.forEach((i, n) => {
    const li = document.createElement('li');
    li.dataset.label = i.label;
    li.style.animationDelay = (n * 60) + 'ms';
    const b = document.createElement('span'); b.className = 'badge ' + i.label;
    b.textContent = i.label[0].toUpperCase() + i.label.slice(1);
    const t = document.createElement('span');
    t.textContent = i.title + (i.quote ? ' (quote: "' + i.quote + '")' : ' (not stated)')
      + (i.note && i.label !== 'missing' ? ' - ' + i.note : '');
    li.append(b, t);
    if (els[i.id]) {
      li.tabIndex = 0;
      const show = () => {
        els[i.id].scrollIntoView({block: 'center', behavior: 'smooth'});
        els[i.id].classList.add('flash');
        setTimeout(() => els[i.id].classList.remove('flash'), 1500);
      };
      li.onclick = show;
      li.onkeydown = e => { if (e.key === 'Enter') show(); };
    }
    list.append(li);
  });
  setFilter('all');

  // Warnings
  $('warn').textContent = '';
  d.warnings.forEach(w => {
    const p = document.createElement('p'); p.className = 'note'; p.textContent = w; $('warn').append(p);
  });

  $('questions').value = d.questions.map((q, n) => (n + 1) + '. ' + q).join('\n');
  $('brief').value = d.brief_text;
  $('checklist').value = d.checklist_text;
  replayReveal();
  $('results').scrollIntoView({behavior: 'smooth'});
}

// ---------- Filters ----------
function setFilter(f) {
  document.querySelectorAll('.filters button').forEach(b =>
    b.classList.toggle('active', b.dataset.filter === f));
  let shown = 0;
  document.querySelectorAll('#items li[data-label]').forEach(li => {
    const show = f === 'all' || li.dataset.label === f;
    li.hidden = !show;
    if (show) shown++;
  });
  const old = document.querySelector('#items li.empty');
  if (old) old.remove();
  if (shown === 0) {
    const li = document.createElement('li'); li.className = 'empty';
    li.textContent = 'No findings in this group.';
    $('items').append(li);
  }
}
document.querySelectorAll('.filters button').forEach(b => b.onclick = () => setFilter(b.dataset.filter));

// ---------- Copy, download, print ----------
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  const label = b.querySelector('span');
  try {
    await navigator.clipboard.writeText($(b.dataset.copy).value);
    label.textContent = 'Copied'; toast('Copied to clipboard');
  } catch (e) { label.textContent = 'Press Ctrl+C'; $(b.dataset.copy).select(); }
  setTimeout(() => label.textContent = 'Copy', 1500);
});

$('download').onclick = () => {
  const md = $('brief').value + '\n\n## Deliverables checklist\n' + $('checklist').value
    + '\n\n## Questions for the client\n' + $('questions').value + '\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([md], {type: 'text/markdown'}));
  a.download = 'brief.md'; a.click();
  toast('Downloaded brief.md');
};

// ---------- Polished export (one branded, self-contained document) ----------
let lastReport = null;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// Tiny markdown-to-HTML for the brief, checklist and questions (everything is escaped first)
function mdToHtml(md, skipTitle) {
  const out = []; let list = null;
  const close = () => { if (list) { out.push('</' + list + '>'); list = null; } };
  const open = t => { if (list !== t) { close(); out.push('<' + t + '>'); list = t; } };
  md.split('\n').forEach((raw, n) => {
    const line = raw.trim(); let m;
    if (!line) { close(); return; }
    if ((m = line.match(/^#{1,6}\s+(.*)$/))) {
      if (skipTitle && n === 0 && line.startsWith('# ')) return;
      close(); out.push('<h3>' + inline(m[1]) + '</h3>');
    } else if ((m = line.match(/^[-*]\s+\[( |x|X)\]\s+(.*)$/))) {
      open('ul class="todo"');
      out.push('<li><span class="box' + (m[1] === ' ' ? '' : ' on') + '"></span>' + inline(m[2]) + '</li>');
    } else if ((m = line.match(/^[-*]\s+(.*)$/))) {
      open('ul'); out.push('<li>' + inline(m[1]) + '</li>');
    } else if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
      open('ol'); out.push('<li>' + inline(m[1]) + '</li>');
    } else { close(); out.push('<p>' + inline(line) + '</p>'); }
  });
  close();
  return out.join('\n');
}

const REPORT_CSS = `
*{box-sizing:border-box}
@page{size:A4;margin:14mm}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#eef1fb;color:#1b2340;font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.top{background:radial-gradient(60% 140% at 100% 0%,rgba(255,79,163,.45),transparent 60%),linear-gradient(135deg,#0b1030,#1e1b4b 45%,#5b3bd0);color:#fff;padding:22px 0 26px;border-bottom:4px solid #ff4fa3}
.wrap{max-width:820px;margin:0 auto;padding:0 20px}
.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font:800 1.5rem Georgia,serif}
.logo{width:34px;height:34px;border-radius:9px;border:2px solid #ff6fb8;display:grid;place-items:center}
.logo svg{width:18px;height:18px;fill:none;stroke:#ff9fd0;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.meta{font-size:.9rem;color:#dfe3ff}
.sheet{background:#fff;max-width:820px;margin:-14px auto 24px;border-radius:14px;padding:28px 30px 22px;box-shadow:0 10px 36px rgba(30,27,75,.14)}
h1{font:800 2rem/1.1 Georgia,serif;margin:0 0 4px}
.sub{margin:0 0 18px;color:#4a5573}
h2{font:700 1.2rem Georgia,serif;margin:26px 0 10px;padding-left:12px;border-left:4px solid #ff4fa3;break-after:avoid}
h3{font:700 1rem system-ui,sans-serif;margin:14px 0 4px;color:#33279a;break-after:avoid}
p{margin:6px 0}
ul,ol{margin:6px 0;padding-left:22px}
li{margin:3px 0;break-inside:avoid}
ul.todo{list-style:none;padding-left:0}
ul.todo li{display:flex;gap:10px;align-items:center}
.box{flex:none;width:15px;height:15px;border:2px solid #4f46e5;border-radius:4px;display:inline-block}
.box.on{background:#4f46e5}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 4px}
.k{border:2px solid;border-radius:12px;padding:10px;text-align:center}
.k b{display:block;font-size:1.9rem;line-height:1.1}
.k.confirmed{background:#d6efe3;border-color:#1b7a52;color:#1b7a52}
.k.unclear{background:#fdeaa8;border-color:#8a6400;color:#8a6400}
.k.missing{background:#fbd9de;border-color:#b3233b;color:#b3233b}
.k.score{background:#eef0ff;border-color:#4f46e5;color:#33279a}
.bar{height:12px;border-radius:999px;background:#e6eaf6;margin:12px 0 4px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#4f46e5,#ff2e93)}
.hint{color:#4a5573;font-size:.9rem;margin:2px 0 0}
table{width:100%;border-collapse:collapse;font-size:.9rem}
th{text-align:left;background:#1e1b4b;color:#fff;padding:7px 10px}
td{padding:7px 10px;border-bottom:1px solid #d5dbe9;vertical-align:top}
tr{break-inside:avoid}
.b{display:inline-block;font-size:.78rem;font-weight:700;padding:1px 9px;border-radius:10px}
.b.confirmed{background:#d6efe3;color:#1b7a52}
.b.unclear{background:#fdeaa8;color:#8a6400}
.b.missing{background:#fbd9de;color:#b3233b}
.nt{color:#4a5573;font-size:.85rem}
.orig{background:#f6f7ff;border:1px solid #d5dbe9;border-radius:10px;padding:12px 14px;white-space:pre-wrap}
mark{padding:0 3px;border-radius:4px;color:inherit}
mark.confirmed{background:#d6efe3;border-bottom:2px solid #1b7a52}
mark.unclear,mark.vague{background:#fdeaa8;border-bottom:2px dashed #8a6400}
.foot{max-width:820px;margin:0 auto 30px;padding:0 20px;text-align:center;color:#4a5573;font-size:.85rem}
@media(max-width:640px){.kpis{grid-template-columns:repeat(2,1fr)}.sheet{padding:20px 16px}}
@media print{
  body{background:#fff}
  .sheet{box-shadow:none;margin:0 auto;padding:18px 0 0;border-radius:0}
  .top{padding:14px 0 16px}
}`;

function buildReport() {
  const r = lastReport, c = r.counts;
  const date = new Date().toLocaleDateString('en-IN', {day: 'numeric', month: 'long', year: 'numeric'});
  const orig = $('orig').cloneNode(true);
  orig.querySelectorAll('mark').forEach(m => m.classList.remove('flash'));
  const rows = r.d.items.map(i => {
    const lab = i.label[0].toUpperCase() + i.label.slice(1);
    const quote = i.quote ? '&ldquo;' + esc(i.quote) + '&rdquo;' : '<em>Not stated by the client</em>';
    const note = i.note && i.label !== 'missing' ? '<div class="nt">' + esc(i.note) + '</div>' : '';
    return '<tr><td><span class="b ' + esc(i.label) + '">' + esc(lab) + '</span></td><td>' + esc(i.title)
      + '</td><td>' + quote + note + '</td></tr>';
  }).join('');
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>Project brief - BriefReady</title><style>' + REPORT_CSS + '</style></head><body>'
    + '<header class="top"><div class="wrap"><div class="brand"><span class="logo"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span>BriefReady</div>'
    + '<div class="meta">Project brief &middot; ' + esc(date) + '</div></div></header>'
    + '<main class="sheet">'
    + '<h1>Project brief</h1><p class="sub">Prepared from the client\'s own words. This is a draft: check it before you share it.</p>'
    + '<div class="kpis">'
    + '<div class="k confirmed"><b>' + c.confirmed + '</b>Confirmed</div>'
    + '<div class="k unclear"><b>' + c.unclear + '</b>Unclear</div>'
    + '<div class="k missing"><b>' + c.missing + '</b>Missing</div>'
    + '<div class="k score"><b>' + r.score + '%</b>Clarity</div></div>'
    + '<div class="bar"><i style="width:' + r.score + '%"></i></div><p class="hint">' + esc(r.hint) + '</p>'
    + '<h2>Brief</h2>' + mdToHtml($('brief').value, true)
    + '<h2>Deliverables checklist</h2>' + mdToHtml($('checklist').value)
    + '<h2>Questions for the client</h2>' + mdToHtml($('questions').value)
    + '<h2>Evidence</h2><table><thead><tr><th>Status</th><th>Finding</th><th>Client\'s words</th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<h2>The client\'s original request</h2><div class="orig">' + orig.innerHTML + '</div>'
    + '</main>'
    + '<div class="foot">Made with BriefReady. Every finding is checked against the client\'s exact words, and nothing is guessed.</div>'
    + '</body></html>';
}

$('exportHtml').onclick = () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buildReport()], {type: 'text/html'}));
  a.download = 'BriefReady-brief-' + new Date().toISOString().slice(0, 10) + '.html';
  a.click();
  toast('Downloaded your polished brief');
};

// Save as PDF: print the branded document from a hidden frame (no pop-up, so it is never blocked)
$('print').onclick = () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload = () => {
    f.contentWindow.focus();
    f.contentWindow.print();
    setTimeout(() => f.remove(), 60000);
  };
  f.srcdoc = buildReport();
  document.body.append(f);
  toast('Choose "Save as PDF" in the print window');
};

// ---------- Scroll-in animations ----------
const REVEAL_SELECTOR = '#results > h2, #results > h3, #results > .field, #results > .cols, #results > .score';
let revealObserver = null;
if ('IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
}
function replayReveal() {
  document.querySelectorAll(REVEAL_SELECTOR).forEach(el => {
    el.classList.add('reveal');
    el.classList.remove('in');
    if (revealObserver) revealObserver.observe(el); else el.classList.add('in');
  });
}

// ---------- Dark mode ----------
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const b = $('theme');
  b.replaceChildren(icon(t === 'dark' ? 'sun' : 'moon'));
  b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  try { localStorage.setItem('theme', t); } catch (e) {}
}
$('theme').onclick = () => {
  const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(now === 'dark' ? 'light' : 'dark');
  toast(now === 'dark' ? 'Light mode' : 'Dark mode');
};
// Match the button icon to the theme chosen in the page head
applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');