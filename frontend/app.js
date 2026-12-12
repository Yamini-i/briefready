const $ = id => document.getElementById(id);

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
  {icon: '\u{1F35E}', title: 'Bakery website', hint: 'Menu and ordering',
   text: "Build a modern website quickly for my bakery. It should have our menu and let people order."},
  {icon: '\u{1F4AA}', title: 'Fitness app', hint: 'Mobile workouts',
   text: "We need a simple mobile app for our gym members to book classes and track workouts. It should be user-friendly and fast. Launch before the new year."},
  {icon: '\u{1F4F7}', title: 'Portfolio page', hint: 'Photographer',
   text: "I am a photographer and want a clean portfolio site with a gallery and a contact form. I will send my photos. Budget is around 20000 rupees."},
  {icon: '\u{1F56F}', title: 'Online store', hint: 'Shopify shop',
   text: "Set up a nice Shopify store for my handmade candles with online payments. Easy checkout is important. I need it within 3 weeks."},
  {icon: '\u{1F3EB}', title: 'School dashboard', hint: 'Very vague',
   text: "Our school wants a flexible dashboard for teachers. Make it professional and easy to use. We will decide the details later."}
];

const gallery = $('gallery');
SAMPLES.forEach(s => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'card'; b.setAttribute('role', 'listitem');
  const i = document.createElement('span'); i.className = 'ico'; i.textContent = s.icon;
  const t = document.createElement('strong'); t.textContent = s.title;
  const h = document.createElement('span'); h.className = 'h'; h.textContent = s.hint;
  b.append(i, t, h);
  b.onclick = () => {
    $('input').value = s.text; $('msg').textContent = '';
    document.querySelectorAll('.card').forEach(c => c.classList.remove('picked'));
    b.classList.add('picked');
    updateCounter(); $('input').focus();
  };
  gallery.append(b);
});

// ---------- Character counter ----------
function updateCounter() { $('counter').textContent = $('input').value.length + ' / 3000'; }
$('input').addEventListener('input', updateCounter);
updateCounter();

// ---------- Analyse ----------
function setLoading(on) {
  $('go').disabled = on;
  $('go').classList.toggle('loading', on);
  $('gotext').textContent = on ? 'Analysing...' : 'Analyse request';
}

$('go').onclick = async () => {
  const text = $('input').value.trim();
  $('msg').textContent = '';
  if (!text) { $('msg').textContent = 'Paste a client request first.'; return; }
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
  try {
    await navigator.clipboard.writeText($(b.dataset.copy).value);
    b.textContent = 'Copied \u2713'; toast('Copied to clipboard');
  } catch (e) { b.textContent = 'Press Ctrl+C'; $(b.dataset.copy).select(); }
  setTimeout(() => b.textContent = 'Copy', 1500);
});

$('download').onclick = () => {
  const md = $('brief').value + '\n\n## Deliverables checklist\n' + $('checklist').value
    + '\n\n## Questions for the client\n' + $('questions').value + '\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([md], {type: 'text/markdown'}));
  a.download = 'brief.md'; a.click();
  toast('Downloaded brief.md');
};

$('print').onclick = () => window.print();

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
  b.textContent = t === 'dark' ? '\u2600\uFE0F' : '\u{1F319}';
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