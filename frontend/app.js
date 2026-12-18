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
   text: "Our school wants a flexible dashboard for teachers. Make it professional and easy to use. We will decide the details later."},
  {icon: 'globe', title: 'बेकरी वेबसाइट', hint: 'Hindi',
   text: "मुझे अपनी बेकरी के लिए एक अच्छी वेबसाइट चाहिए। उसमें हमारा मेन्यू हो और लोग ऑर्डर कर सकें। जल्दी बना दीजिए।"},
  {icon: 'phone', title: 'Gym app', hint: 'Hinglish',
   text: "Mujhe apne gym ke liye ek simple app chahiye jisme members class book kar sakein. App fast aur user-friendly honi chahiye. Naye saal se pehle launch karna hai."},
  {icon: 'mail', title: 'Wedding site', hint: 'Hinglish',
   text: "Meri shaadi ke liye ek sundar wedding invitation website banani hai, photos aur RSVP form ke saath. Budget 15000 tak hai, 10 January tak chahiye."}
];

// Mark text that contains Devanagari so the browser picks the right font, line height and line breaks
const hasDevanagari = s => /[\u0900-\u097F]/.test(s || '');
function markScript(el, text) {
  if (hasDevanagari(text)) el.setAttribute('lang', 'hi'); else el.removeAttribute('lang');
}

const gallery = $('gallery');
SAMPLES.forEach(s => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'card'; b.setAttribute('aria-pressed', 'false');
  const ic = document.createElement('span'); ic.className = 'ico'; ic.append(icon(s.icon));
  const tx = document.createElement('span'); tx.className = 't';
  const t = document.createElement('strong'); t.textContent = s.title;
  const h = document.createElement('span'); h.className = 'h'; h.textContent = s.hint;
  tx.append(t, h);
  b.append(ic, tx);
  b.onclick = () => {
    $('input').value = s.text; $('msg').textContent = ''; markScript($('input'), s.text);
    document.querySelectorAll('.card').forEach(c => { c.classList.toggle('picked', c === b); c.setAttribute('aria-pressed', String(c === b)); });
    updateCounter(); $('input').focus();
  };
  gallery.append(b);
});

// ---------- Before and after: one-click example ----------
$('tryExample').onclick = () => {
  const s = SAMPLES.find(x => x.title === 'Portfolio page');
  $('input').value = s.text; updateCounter();
  document.querySelectorAll('.card').forEach(c => { const on = c.textContent.includes(s.title); c.classList.toggle('picked', on); c.setAttribute('aria-pressed', String(on)); });
  $('go').click();
};

// ---------- Character counter and Ctrl+Enter ----------
function updateCounter() {
  const n = $('input').value.length, max = $('input').maxLength;
  $('counter').textContent = n + ' / ' + max;
  $('counter').classList.toggle('near', n >= max * 0.9);
}
$('input').addEventListener('input', () => {
  updateCounter();
  if ($('input').getAttribute('aria-invalid')) clearMsg();   // the request was empty, now it is not
});
$('input').addEventListener('paste', e => {
  const ta = $('input');
  const pasted = (e.clipboardData && e.clipboardData.getData('text')) || '';
  const room = ta.maxLength - (ta.value.length - (ta.selectionEnd - ta.selectionStart));
  if (pasted.length > room) {
    showNotice('Your text was shortened', 'The limit is ' + ta.maxLength + ' characters, so only the first part was kept. Split a very long request into parts.');
  }
});
$('input').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('go').click(); }
});
updateCounter();

$('input').addEventListener('input', () => markScript($('input'), $('input').value));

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

// ---------- Small helpers: alerts, announcements, motion ----------
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

// Tell screen readers something once, without moving focus
function announce(msg) {
  const live = $('srstatus');
  live.textContent = '';
  setTimeout(() => { live.textContent = msg; }, 60);
}

// One alert component for errors, warnings and notes (all text is set with textContent)
function showAlert(host, kind, title, detail, opts = {}) {
  const box = document.createElement('div');
  box.className = 'alert ' + kind;
  box.append(icon(kind === 'info' ? 'info' : 'alert'));
  const body = document.createElement('div'); body.className = 'alert-body';
  const t = document.createElement('strong'); t.textContent = title; body.append(t);
  if (detail) { const p = document.createElement('p'); p.textContent = detail; body.append(p); }
  if (opts.list && opts.list.length) {
    const ul = document.createElement('ul');
    opts.list.forEach(x => { const li = document.createElement('li'); li.textContent = x; ul.append(li); });
    body.append(ul);
  }
  if (opts.actions && opts.actions.length) {
    const row = document.createElement('div'); row.className = 'alert-actions';
    opts.actions.forEach(a => {
      const b = document.createElement('button'); b.type = 'button';
      b.append(icon(a.icon), document.createTextNode(a.label));
      b.onclick = a.run; row.append(b);
    });
    body.append(row);
  }
  box.append(body);
  if (opts.dismiss) {
    const x = document.createElement('button'); x.type = 'button'; x.className = 'alert-x';
    x.setAttribute('aria-label', 'Dismiss this message'); x.append(icon('x')); x.onclick = opts.dismiss;
    box.append(x);
  }
  host.append(box);
  return box;
}

// ---------- Friendly errors ----------
class UiError extends Error {
  constructor(title, detail, opts = {}) {
    super(title);
    this.title = title; this.detail = detail;
    this.retry = opts.retry !== false;
    this.focusInput = !!opts.focusInput;
  }
}

function clearMsg() { $('msg').textContent = ''; $('input').removeAttribute('aria-invalid'); }

function showError(err) {
  const host = $('msg'); host.textContent = '';
  const actions = err.retry ? [{label: 'Try again', icon: 'refresh', run: () => { clearMsg(); $('go').click(); }}] : [];
  showAlert(host, 'error', err.title, err.detail, {actions, dismiss: clearMsg});
  if (err.focusInput) { $('input').setAttribute('aria-invalid', 'true'); $('input').focus(); }
}

function showNotice(title, detail) {
  const host = $('msg'); host.textContent = '';
  showAlert(host, 'warn', title, detail, {dismiss: clearMsg});
}

// Turn an HTTP status into a plain-language message
function explainFailure(status, body) {
  const serverMsg = body && typeof body.error === 'string' ? body.error : '';
  if (status === 400) return new UiError('Check your request', serverMsg || 'The server could not use that text. Edit it and try again.', {retry: false, focusInput: true});
  if (status === 429) return new UiError('Too many requests', 'You can analyse up to 10 requests a minute. Wait a minute, then try again.');
  if (status >= 500) return new UiError('The server had a problem', 'This is on our side, not yours. Wait a moment and try again, or pick a sample request.');
  return new UiError('Something went wrong', serverMsg || 'The server sent an unexpected answer (' + status + '). Try again.');
}

async function requestAnalysis(text) {
  if (navigator.onLine === false) throw new UiError("You're offline", 'Check your internet connection, then try again.');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  let r;
  try {
    r = await fetch('/api/analyze', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text}),
      signal: ctrl.signal
    });
  } catch (e) {
    if (e.name === 'AbortError') throw new UiError('This is taking too long', 'The server may be waking up after being idle. Wait a few seconds and try again.');
    throw new UiError("Can't reach the server", 'Check your internet connection. If the site was idle, it can take up to a minute to wake up.');
  } finally { clearTimeout(timer); }
  let body = null;
  try { body = JSON.parse(await r.text()); } catch (e) { /* not JSON, for example an error page */ }
  if (!r.ok) throw explainFailure(r.status, body);
  if (!body || !Array.isArray(body.items) || !Array.isArray(body.vague_terms)) {
    throw new UiError('Unexpected answer from the server', 'Reload the page and try again.');
  }
  body.warnings = Array.isArray(body.warnings) ? body.warnings : [];
  body.questions = Array.isArray(body.questions) ? body.questions : [];
  body.brief_text = body.brief_text || '';
  body.checklist_text = body.checklist_text || '';
  return body;
}

window.addEventListener('offline', () => toast("You're offline"));
window.addEventListener('online', () => toast('Back online'));

let busy = false;
$('go').onclick = async () => {
  if (busy) return;
  const text = $('input').value.trim();
  clearMsg();
  if (!text) {
    showError(new UiError('Paste a client request first', 'Type or paste what the client wrote, or pick a sample above.', {retry: false, focusInput: true}));
    return;
  }
  if (anyEdited() && !window.confirm('You edited the questions, brief or checklist. Analysing again will replace your edits. Continue?')) return;
  busy = true; setLoading(true);
  try {
    const d = await requestAnalysis(text);
    render(text, d);
    startLoop(text, d);
  } catch (e) {
    if (!(e instanceof UiError)) console.error(e);
    showError(e instanceof UiError ? e : new UiError('Something went wrong', 'Try again. If it keeps happening, reload the page.'));
  }
  busy = false; setLoading(false);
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
const cap = s => s[0].toUpperCase() + s.slice(1);
const srText = t => { const s = document.createElement('span'); s.className = 'sr-only'; s.textContent = ' (' + t + ')'; return s; };
let currentFilter = 'all';

// Highlights: one mark per finding, vague words nested inside it (or marked on their own)
function renderOriginal(text, d) {
  const orig = $('orig'); orig.textContent = '';
  const located = d.items
    .filter(i => Number.isInteger(i.start) && Number.isInteger(i.end) && i.end > i.start)
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const placed = []; let pos = 0;
  located.forEach(i => { if (i.start >= pos) { placed.push(i); pos = i.end; } });

  const vague = d.vague_terms.filter(v => Number.isInteger(v.start) && v.end > v.start);
  const touchesPlaced = v => placed.some(i => v.start < i.end && v.end > i.start);
  const events = placed.map(i => ({s: i.start, e: i.end, item: i}))
    .concat(vague.filter(v => !touchesPlaced(v)).map(v => ({s: v.start, e: v.end, vague: v})))
    .sort((a, b) => a.s - b.s);

  const els = {}; let at = 0;
  events.forEach(ev => {
    if (ev.s < at) return;
    orig.append(text.slice(at, ev.s));
    const m = document.createElement('mark');
    if (ev.item) {
      const i = ev.item;
      const tip = cap(i.label) + ': ' + i.title + (i.note && i.label !== 'missing' ? '. ' + i.note : '');
      m.className = i.label; m.dataset.kind = i.label; m.dataset.tip = tip; m.dataset.id = i.id;
      let p = i.start;
      vague.filter(v => v.start >= i.start && v.end <= i.end).sort((a, b) => a.start - b.start).forEach(v => {
        if (v.start < p) return;
        m.append(text.slice(p, v.start));
        const vg = document.createElement('span');
        vg.className = 'vg'; vg.dataset.tip = 'Vague word: ' + v.why;
        vg.append(text.slice(v.start, v.end), srText('vague word: ' + v.why));
        m.append(vg); p = v.end;
      });
      m.append(text.slice(p, i.end), srText(tip));
      m.onclick = () => revealFinding(i.id);
      els[i.id] = m;
    } else {
      const v = ev.vague;
      m.className = 'vague'; m.dataset.kind = 'unclear'; m.dataset.tip = 'Vague word: ' + v.why;
      m.append(text.slice(v.start, v.end), srText('vague word: ' + v.why));
    }
    orig.append(m); at = ev.e;
  });
  orig.append(text.slice(at));

  // A finding whose quote overlaps another finding's quote points at that highlight
  located.forEach(i => {
    if (els[i.id]) return;
    const host = placed.find(p => i.start < p.end && i.end > p.start);
    if (host) els[i.id] = els[host.id];
  });
  return els;
}

function flashMark(el) {
  el.scrollIntoView({block: 'center', behavior: smooth()});
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1500);
}

// Click a highlight: find its row in the review list
function revealFinding(id) {
  if (currentFilter !== 'all') setFilter('all');
  const li = document.querySelector('#items li[data-id="' + id + '"]');
  if (!li) return;
  li.scrollIntoView({block: 'nearest', behavior: smooth()});
  li.classList.add('ping');
  setTimeout(() => li.classList.remove('ping'), 1400);
}

function renderFindings(d, els) {
  const list = $('items'); list.textContent = '';
  d.items.forEach((i, n) => {
    const li = document.createElement('li');
    li.dataset.label = i.label; li.dataset.id = i.id;
    li.style.animationDelay = Math.min(n, 12) * 60 + 'ms';
    const target = els[i.id] ? document.createElement('button') : document.createElement('div');
    target.className = 'finding';
    if (els[i.id]) {
      target.type = 'button';
      target.title = 'Show this quote in the original text';
      target.onclick = () => flashMark(els[i.id]);
    }
    const badge = document.createElement('span'); badge.className = 'badge ' + i.label; badge.textContent = cap(i.label);
    const main = document.createElement('span'); main.className = 'f-main'; main.textContent = i.title;
    target.append(badge, main);
    const q = document.createElement('span'); q.className = 'f-quote';
    q.textContent = i.quote ? '“' + i.quote + '”' : 'Never mentioned by the client';
    target.append(q);
    if (i.note && i.label !== 'missing') {
      const nt = document.createElement('span'); nt.className = 'f-note'; nt.textContent = i.note; target.append(nt);
    }
    li.append(target); list.append(li);
  });
}

// Warnings from the server, explained in plain words
function renderWarnings(list) {
  const host = $('warn'); host.textContent = '';
  const removed = [], other = []; let aiDown = false;
  list.forEach(w => {
    let m;
    if (/^AI analysis is unavailable/i.test(w)) aiDown = true;
    else if ((m = w.match(/^Removed "(.*)": its quote was not found/))) removed.push(m[1]);
    else other.push(w);
  });
  if (aiDown) {
    showAlert(host, 'warn', 'AI analysis is unavailable',
      'Only the rule-based checks ran: vague words and decisions the client never mentioned. Features and constraints are not listed. Try again in a minute.',
      {actions: [{label: 'Run again', icon: 'refresh', run: () => $('go').click()}]});
  }
  if (removed.length) {
    showAlert(host, 'info', removed.length + (removed.length === 1 ? ' AI finding was removed' : ' AI findings were removed'),
      "Every finding must quote the client's exact words. These quotes were not found in the text, so they were left out:",
      {list: removed});
  }
  other.forEach(w => showAlert(host, 'warn', 'Heads up', w));
}

function render(text, d) {
  $('results').hidden = false;
  $('ba').hidden = true;
  const els = renderOriginal(text, d);

  // Status summary with count-up
  const counts = {confirmed: 0, unclear: 0, missing: 0};
  d.items.forEach(i => { if (counts[i.label] !== undefined) counts[i.label]++; });
  const sum = $('summary'); sum.textContent = '';
  ['confirmed', 'unclear', 'missing'].forEach(k => {
    const box = document.createElement('div'); box.className = 'count ' + k;
    const n = document.createElement('b'); n.textContent = '0';
    box.append(n, cap(k));
    sum.append(box);
    countUp(n, counts[k]);
    $('n-' + k).textContent = '(' + counts[k] + ')';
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
  renderSignoff();
  renderQList(d.questions || []);
  markScript($('orig'), text);
  ['questions', 'brief', 'checklist'].forEach(f => markScript($(f), (d.questions || []).join(' ') + d.brief_text + d.checklist_text));
  markScript($('so'), text);
  markScript($('loop-orig'), text);

  renderFindings(d, els);
  setFilter('all');
  renderWarnings(d.warnings);

  setField('questions', d.questions.map((q, n) => (n + 1) + '. ' + q).join('\n'));
  setField('brief', d.brief_text);
  setField('checklist', d.checklist_text);

  announce('Analysis complete. ' + counts.confirmed + ' confirmed, ' + counts.unclear + ' unclear, '
    + counts.missing + ' missing. Clarity score ' + score + ' percent.');
  replayReveal();
  $('results-h').focus({preventScroll: true});
  $('results').scrollIntoView({behavior: smooth()});
}

// ---------- Filters (the legend chips and the filter buttons share this) ----------
function setFilter(f) {
  currentFilter = f;
  document.querySelectorAll('[data-filter]').forEach(b => {
    const on = b.dataset.filter === f;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  $('orig').dataset.filter = f;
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
  $('filterhint').textContent = f === 'missing'
    ? "These were never mentioned, so nothing is highlighted in the client's text." : '';
}
// Pressing the active filter again goes back to All
document.querySelectorAll('[data-filter]').forEach(b => b.onclick = () =>
  setFilter(b.dataset.filter !== 'all' && b.dataset.filter === currentFilter ? 'all' : b.dataset.filter));

// ---------- Editable fields: questions, brief, checklist ----------
const FIELDS = ['questions', 'brief', 'checklist'];
const originals = {};

function autosize(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.min(Math.max(ta.scrollHeight + 4, 150), 420) + 'px';
}
const isEdited = id => id in originals && $(id).value !== originals[id];
const anyEdited = () => FIELDS.some(isEdited);

function syncField(id) {
  const on = isEdited(id);
  document.querySelector('[data-edited="' + id + '"]').hidden = !on;
  document.querySelector('[data-reset="' + id + '"]').hidden = !on;
}
function setField(id, value) {
  originals[id] = value;
  $(id).value = value;
  autosize($(id)); syncField(id);
}
FIELDS.forEach(id => $(id).addEventListener('input', () => { autosize($(id)); syncField(id); }));
document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => {
  const id = b.dataset.reset;
  $(id).value = originals[id];
  autosize($(id)); syncField(id);
  toast('Restored the original');
  $(id).focus();
});
window.addEventListener('resize', () => { if (!$('results').hidden) FIELDS.forEach(id => autosize($(id))); });

// ---------- Copy, download, print ----------
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  const label = b.querySelector('span'), ta = $(b.dataset.copy);
  const reset = () => setTimeout(() => { label.textContent = 'Copy'; }, 1500);
  try {
    await navigator.clipboard.writeText(ta.value);
  } catch (e) {
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
    if (!ok) { label.textContent = 'Press Ctrl+C'; reset(); return; }
  }
  label.textContent = 'Copied'; toast('Copied to clipboard'); reset();
});

// ---------- Download ----------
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

const DEV_FONT_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap">';
const REPORT_CSS = `
*{box-sizing:border-box}
@page{size:A4;margin:14mm}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#e9edf1;color:#14171c;font:15px/1.6 system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari","Nirmala UI",Mangal,sans-serif}
:lang(hi){line-height:1.85}
.top{background:radial-gradient(60% 140% at 100% 0%,rgba(232,103,42,.40),transparent 60%),linear-gradient(160deg,#0a0c10,#14171c 50%,#232831);color:#fff;padding:22px 0 26px;border-bottom:4px solid #e8672a}
.wrap{max-width:820px;margin:0 auto;padding:0 20px}
.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font:800 1.5rem Georgia,serif}
.logo{width:34px;height:34px;border-radius:9px;border:2px solid #e8672a;display:grid;place-items:center}
.logo svg{width:18px;height:18px;fill:none;stroke:#ff9a63;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.meta{font-size:.9rem;color:#cfd6df}
.sheet{background:#fff;max-width:820px;margin:-14px auto 24px;border-radius:14px;padding:28px 30px 22px;box-shadow:0 10px 36px rgba(30,27,75,.14)}
h1{font:800 2rem/1.1 Georgia,serif;margin:0 0 4px}
.sub{margin:0 0 18px;color:#4b5563}
h2{font:700 1.2rem Georgia,serif;margin:26px 0 10px;padding-left:12px;border-left:4px solid #e8672a;break-after:avoid}
h3{font:700 1rem system-ui,sans-serif;margin:14px 0 4px;color:#0b3d91;break-after:avoid}
p{margin:6px 0}
ul,ol{margin:6px 0;padding-left:22px}
li{margin:3px 0;break-inside:avoid}
ul.todo{list-style:none;padding-left:0}
ul.todo li{display:flex;gap:10px;align-items:center}
.box{flex:none;width:15px;height:15px;border:2px solid #0b3d91;border-radius:4px;display:inline-block}
.box.on{background:#0b3d91}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 4px}
.k{border:2px solid;border-radius:12px;padding:10px;text-align:center}
.k b{display:block;font-size:1.9rem;line-height:1.1}
.k.confirmed{background:#d6efe3;border-color:#176b49;color:#176b49}
.k.unclear{background:#fff1b3;border-color:#7a5200;color:#7a5200}
.k.missing{background:#fbd9de;border-color:#b3233b;color:#b3233b}
.k.score{background:#eef1f4;border-color:#0b3d91;color:#0b3d91}
.bar{height:12px;border-radius:999px;background:#dfe4ec;margin:12px 0 4px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#0b3d91,#e8672a)}
.hint{color:#4b5563;font-size:.9rem;margin:2px 0 0}
table{width:100%;border-collapse:collapse;font-size:.9rem}
th{text-align:left;background:#14171c;color:#fff;padding:7px 10px}
td{padding:7px 10px;border-bottom:1px solid #d7dce3;vertical-align:top}
tr{break-inside:avoid}
.b{display:inline-block;font-size:.78rem;font-weight:700;padding:1px 9px;border-radius:10px}
.b.confirmed{background:#d6efe3;color:#176b49}
.b.unclear{background:#fff1b3;color:#7a5200}
.b.missing{background:#fbd9de;color:#b3233b}
.nt{color:#4b5563;font-size:.85rem}
.orig{background:#f4f6f8;border:1px solid #d7dce3;border-radius:10px;padding:12px 14px;white-space:pre-wrap}
mark{padding:0 3px;border-radius:4px;color:inherit}
mark.confirmed{background:#d6efe3;border-bottom:2px solid #176b49}
mark.unclear,mark.vague{background:#fff1b3;border-bottom:2px dashed #7a5200}
.vg{text-decoration:underline wavy #7a5200;text-underline-offset:3px;font-weight:600}
.foot{max-width:820px;margin:0 auto 30px;padding:0 20px;text-align:center;color:#4b5563;font-size:.85rem}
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
  orig.querySelectorAll('.sr-only').forEach(n => n.remove());
  orig.querySelectorAll('[data-tip],[data-id],[data-kind]').forEach(n => { n.removeAttribute('data-tip'); n.removeAttribute('data-id'); n.removeAttribute('data-kind'); });
  const rows = r.d.items.map(i => {
    const lab = i.label[0].toUpperCase() + i.label.slice(1);
    const quote = i.quote ? '&ldquo;' + esc(i.quote) + '&rdquo;' : '<em>Not stated by the client</em>';
    const note = i.note && i.label !== 'missing' ? '<div class="nt">' + esc(i.note) + '</div>' : '';
    return '<tr><td><span class="b ' + esc(i.label) + '">' + esc(lab) + '</span></td><td>' + esc(i.title)
      + '</td><td>' + quote + note + '</td></tr>';
  }).join('');
  return '<!DOCTYPE html><html lang="' + (hasDevanagari(r.text) ? 'hi' : 'en') + '"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">' + DEV_FONT_LINK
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

// Print a finished HTML document from a hidden frame (no pop-up, so it is never blocked)
function printDoc(html) {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  f.onload = () => {
    const w = f.contentWindow;
    const ready = w.document.fonts && w.document.fonts.ready ? w.document.fonts.ready : Promise.resolve();
    // wait for fonts (Hindi text needs them), but never longer than 3 seconds
    Promise.race([ready, new Promise(r => setTimeout(r, 3000))]).then(() => { w.focus(); w.print(); });
    setTimeout(() => f.remove(), 60000);
  };
  f.srcdoc = html;
  document.body.append(f);
  toast('Choose "Save as PDF" in the print window');
}
$('print').onclick = () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  printDoc(buildReport());
};

// ---------- Scope sign-off pack (built only from confirmed items that have a verified quote) ----------
function signoffData() {
  const items = lastReport ? lastReport.d.items : [];
  const isScope = i => i.label === 'confirmed' && i.quote;
  return {scope: items.filter(isScope), open: items.filter(i => !isScope(i))};
}
const soDate = () => new Date().toLocaleDateString('en-IN', {day: 'numeric', month: 'long', year: 'numeric'});

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function renderSignoff() {
  const {scope, open} = signoffData();
  const box = $('so'); box.replaceChildren();
  const head = mk('div', 'so-head');
  head.append(mk('b', '', 'Scope sign-off'), mk('span', '', soDate()));
  box.append(head);
  const ready = scope.length > 0 && open.length === 0;
  box.append(mk('span', 'pill ' + (ready ? 'ready' : 'draft'),
    ready ? 'Ready for sign-off' : 'Draft: ' + open.length + ' open item' + (open.length === 1 ? '' : 's')));

  box.append(mk('h4', '', 'Confirmed scope'));
  if (!scope.length) {
    box.append(mk('p', 'empty', 'Nothing is confirmed in the client\'s words yet. Ask the questions above, then analyse the answer.'));
  } else {
    const ol = mk('ol');
    scope.forEach(i => {
      const li = mk('li'); li.append(mk('b', '', i.title), mk('q', '', i.quote)); ol.append(li);
    });
    box.append(ol);
  }

  box.append(mk('h4', '', 'Open items (not yet agreed)'));
  if (!open.length) {
    box.append(mk('p', 'empty', 'None. Every point is confirmed.'));
  } else {
    const ul = mk('ul');
    open.forEach(i => {
      const li = mk('li', '', i.title);
      li.append(mk('span', 'tag ' + i.label, cap(i.label)));
      ul.append(li);
    });
    box.append(ul);
  }

  const sign = mk('div', 'sign');
  ['Approved by (name)', 'Signature', 'Date'].forEach(t => sign.append(mk('div', '', t)));
  box.append(sign);

  $('so-status').textContent = scope.length
    ? scope.length + ' confirmed, ' + open.length + ' open. Share it with the client when the open list is short.'
    : 'Not available yet: no confirmed items.';
  ['soCopy', 'soPrint', 'soDownload'].forEach(id => { $(id).disabled = !scope.length; });
}

function signoffText() {
  const {scope, open} = signoffData();
  const L = ['Subject: Scope summary for your approval', '', 'Hello,', '',
    'Here is what we understood from your request, in your own words. Please reply "Approved", or tell us what to change.', '',
    'CONFIRMED SCOPE'];
  scope.forEach((i, n) => { L.push((n + 1) + '. ' + i.title); L.push('   You said: "' + i.quote + '"'); });
  L.push('');
  L.push('STILL OPEN (we need your answer)');
  if (open.length) open.forEach(i => L.push('- ' + i.title)); else L.push('- Nothing. All points are confirmed.');
  L.push('', 'Thank you,');
  return L.join('\n');
}

const SIGNOFF_CSS = `
@page{size:A4;margin:14mm}
body{background:#fff}
.so-page{max-width:760px;margin:0 auto;padding:24px 28px}
.so-page h1{font:800 1.7rem Georgia,serif;margin:0}
.so-page .sub{color:#4b5563;margin:2px 0 6px}
.so-page h2{margin:16px 0 6px;font-size:1.05rem}
.so-page li{margin:5px 0;break-inside:avoid}
.so-page q{display:block;color:#4b5563;font-size:.88rem}
.so-page .tag{font-size:.75rem;font-weight:700;padding:1px 8px;border-radius:10px;margin-left:6px}
.so-page .tag.unclear{background:#fff1b3;color:#7a5200}
.so-page .tag.missing{background:#fbd9de;color:#b3233b}
.so-page .sign{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:34px}
.so-page .sign div{border-top:1px solid #14171c;padding-top:4px;color:#4b5563;font-size:.85rem}
.so-page .note{margin-top:18px;color:#4b5563;font-size:.8rem}
@media print{.so-page{padding:0}}`;

function buildSignoff() {
  const {scope, open} = signoffData();
  const scopeHtml = scope.map(i => '<li><b>' + esc(i.title) + '</b><q>' + esc(i.quote) + '</q></li>').join('');
  const openHtml = open.length
    ? '<ul>' + open.map(i => '<li>' + esc(i.title) + '<span class="tag ' + esc(i.label) + '">' + esc(cap(i.label)) + '</span></li>').join('') + '</ul>'
    : '<p>None. Every point is confirmed.</p>';
  return '<!DOCTYPE html><html lang="' + (hasDevanagari(lastReport.text) ? 'hi' : 'en') + '"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">' + DEV_FONT_LINK
    + '<title>Scope sign-off - BriefReady</title><style>' + REPORT_CSS + SIGNOFF_CSS + '</style></head><body>'
    + '<header class="top"><div class="wrap"><div class="brand"><span class="logo"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span>BriefReady</div>'
    + '<div class="meta">Scope sign-off &middot; ' + esc(soDate()) + '</div></div></header>'
    + '<main class="so-page"><h1>Scope sign-off</h1><p class="sub">For the client to approve. Every line comes from the client\'s own words.</p>'
    + '<h2>Confirmed scope</h2><ol>' + scopeHtml + '</ol>'
    + '<h2>Open items (not yet agreed)</h2>' + openHtml
    + '<div class="sign"><div>Approved by (name)</div><div>Signature</div><div>Date</div></div>'
    + '<p class="note">No prices or estimates are included. Made with BriefReady.</p></main></body></html>';
}

$('soCopy').onclick = async () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  const label = $('soCopy').querySelector('span'), txt = signoffText();
  const reset = () => setTimeout(() => { label.textContent = 'Copy as email text'; }, 1500);
  try {
    await navigator.clipboard.writeText(txt);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
    ta.remove();
    if (!ok) { toast('Could not copy. Use Download instead.'); return; }
  }
  label.textContent = 'Copied'; toast('Email text copied'); reset();
};
$('soPrint').onclick = () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  printDoc(buildSignoff());
};
$('soDownload').onclick = () => {
  if (!lastReport) { toast('Analyse a request first'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buildSignoff()], {type: 'text/html'}));
  a.download = 'BriefReady-signoff-' + new Date().toISOString().slice(0, 10) + '.html';
  a.click();
  toast('Downloaded sign-off pack');
};

// ---------- "Ask this": copy one question at a time ----------
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) { /* fall through */ }
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
  ta.remove();
  return ok;
}

function askList(questions) {
  const ol = mk('ol', 'ask');
  questions.forEach(q => {
    const li = mk('li'), b = mk('button', 'ghost');
    b.type = 'button';
    b.setAttribute('aria-label', 'Copy this question: ' + q);
    b.append(icon('copy'), document.createTextNode('Ask this'));
    b.onclick = async () => {
      const ok = await copyText(q);
      toast(ok ? 'Question copied. Paste it into your message.' : 'Could not copy. Select the text instead.');
      if (ok) { b.lastChild.textContent = 'Copied'; setTimeout(() => { b.lastChild.textContent = 'Ask this'; }, 1500); }
    };
    li.append(mk('span', '', q), b);
    ol.append(li);
  });
  return ol;
}

function renderQList(questions) {
  const box = $('qlist'); box.replaceChildren();
  box.hidden = !questions.length;
  if (!questions.length) return;
  box.append(mk('p', 'hint', 'Tap "Ask this" to copy one question and paste it into your message to the client.'), askList(questions));
}

// ---------- Score before and after ----------
function scoreCompare(from, to) {
  const wrap = mk('div', 'cmp');
  const diff = to - from;
  const top = mk('div', 'cmp-top'), nums = mk('div', 'cmp-nums');
  const oldEl = mk('span', 'old', from + '%'), newEl = mk('span', '', String(from) + '%');
  nums.append(oldEl, mk('span', 'arrow', '\u2192'), newEl);
  const delta = mk('span', 'cmp-delta ' + (diff > 0 ? 'up' : diff < 0 ? 'down' : 'same'),
    diff > 0 ? '+' + diff + ' points' : diff < 0 ? diff + ' points' : 'No change');
  top.append(mk('strong', '', 'Clarity score'), nums, delta);
  const bar = mk('div', 'cmp-bar'), fill = mk('div', 'cmp-fill'), tick = mk('div', 'cmp-old');
  fill.style.width = from + '%'; tick.style.left = 'calc(' + from + '% - 1px)';
  bar.append(fill, tick);
  wrap.append(top, bar);
  // animate after it is on the page
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => {
    fill.style.width = to + '%';
    if (reduce || diff === 0) { newEl.textContent = to + '%'; return; }
    const t0 = performance.now(), dur = 1100;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur);
      newEl.textContent = Math.round(from + diff * (1 - Math.pow(1 - k, 3))) + '%';
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }, 150);
  return wrap;
}

// ---------- Clarification loop: paste the client's reply, re-check, show what changed ----------
const LOOP_MAX = 3000;                       // same limit as the server
const RANK = {missing: 0, unclear: 1, confirmed: 2};
const replyHead = n => '\n\nClient reply ' + n + ':\n';
let loop = null;                             // {text, d, history[], lastReply}

function startLoop(text, d) {
  loop = {text, d, history: [], lastReply: ''};
  $('loop-orig').value = text;
  $('loop-reply').value = '';
  $('loop-out').hidden = true; $('loop-out').replaceChildren();
  $('loop-msg').replaceChildren();
  syncLoop();
}

function syncLoop() {
  const n = loop.history.length;
  $('loop-round').textContent = String(n + 1);
  $('loopUndo').hidden = n === 0;
  $('orig-h').textContent = n ? 'Request and client replies' : 'Original text';
  updateLoopCount();
}

function updateLoopCount() {
  if (!loop) return;
  const left = LOOP_MAX - loop.text.length - replyHead(loop.history.length + 1).length - $('loop-reply').value.trim().length;
  const p = $('loop-count');
  p.textContent = left >= 0 ? left + ' characters left for the reply' : 'Too long by ' + (-left) + ' characters. Shorten the reply.';
  p.classList.toggle('over', left < 0);
}
$('loop-reply').addEventListener('input', () => { markScript($('loop-reply'), $('loop-reply').value); updateLoopCount(); });
$('loop-reply').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('loopGo').click(); }
});

// Compare two analyses. Match findings by title (or by category when it is unambiguous).
const normTitle = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
function diffItems(oldD, newD, prevLen) {
  const byTitle = new Map(oldD.items.map(i => [normTitle(i.title), i]));
  const catCount = (d, c) => d.items.filter(i => i.category === c).length;
  const used = new Set(), changes = [];
  newD.items.forEach(n => {
    let o = byTitle.get(normTitle(n.title));
    if (!o && n.category && catCount(oldD, n.category) === 1 && catCount(newD, n.category) === 1) {
      o = oldD.items.find(i => i.category === n.category);
    }
    if (o) used.add(o);
    if (o && o.label === n.label) return;
    changes.push({title: n.title, from: o ? o.label : null, to: n.label, quote: n.quote,
      fromReply: Boolean(n.quote) && Number.isInteger(n.start) && n.start >= prevLen});
  });
  return changes;
}

function badge(kind, text) { return mk('span', 'b ' + kind, text); }

function showChanges(changes, d, fromScore) {
  const out = $('loop-out'); out.replaceChildren(); out.hidden = false;
  const closed = changes.filter(c => c.from && c.to === 'confirmed' && RANK[c.from] < RANK.confirmed).length;
  const left = d.items.filter(i => i.label !== 'confirmed').length;
  out.append(mk('h4', '', 'What changed after the reply'));
  const toScore = lastReport.score;
  out.append(scoreCompare(fromScore, toScore));
  const sum = closed + ' gap' + (closed === 1 ? '' : 's') + ' closed, ' + left + ' still open.';
  const sayScore = 'Clarity score ' + fromScore + ' percent to ' + toScore + ' percent.';
  out.append(mk('p', 'loop-sum', sum));

  if (!changes.length) {
    out.append(mk('p', 'empty', 'The reply did not change any finding. Check that it answers the questions above, then try again.'));
  } else {
    const ul = mk('ul');
    changes.forEach(c => {
      const li = mk('li', 'chg'), top = mk('div', 'chg-top');
      top.append(mk('strong', '', c.title));
      if (c.from) top.append(badge(c.from, cap(c.from)), mk('span', 'arrow', '\u2192'));
      else top.append(badge('new', 'New'), mk('span', 'arrow', '\u2192'));
      top.append(badge(c.to, cap(c.to)));
      li.append(top);
      if (c.quote) li.append(mk('q', '', c.quote));
      if (c.quote && c.fromReply) li.append(mk('span', 'hint', 'From the client\'s reply'));
      ul.append(li);
    });
    out.append(ul);
  }

  if (d.questions.length) {
    const ask = mk('div', 'loop-ask'); ask.append(mk('strong', '', 'Still to ask the client'));
    ask.append(askList(d.questions)); out.append(ask);
  }
  announce(sum + ' ' + sayScore);
  out.scrollIntoView({behavior: smooth(), block: 'start'});
  out.focus({preventScroll: true});
}

$('loopGo').onclick = async () => {
  if (busy || !loop) return;
  const host = $('loop-msg'); host.replaceChildren();
  const clear = () => host.replaceChildren();
  const reply = $('loop-reply').value.trim();
  if (!reply) {
    showAlert(host, 'error', 'Paste the client\'s reply first', 'Copy what the client wrote back and paste it in the right-hand box.', {dismiss: clear});
    $('loop-reply').focus(); return;
  }
  if (reply === loop.lastReply) { toast('That reply is already included'); return; }
  const combined = loop.text + replyHead(loop.history.length + 1) + reply;
  if (combined.length > LOOP_MAX) {
    showAlert(host, 'error', 'Too much text', 'The request and replies together can be up to ' + LOOP_MAX + ' characters. Yours is ' + combined.length + '. Shorten the reply and try again.', {dismiss: clear});
    $('loop-reply').focus(); return;
  }
  if (anyEdited() && !window.confirm('You edited the questions, brief or checklist. Analysing the reply will replace your edits. Continue?')) return;
  busy = true;
  const btn = $('loopGo'), lab = btn.querySelector('span');
  btn.disabled = true; lab.textContent = 'Checking the reply...';
  try {
    const prev = {text: loop.text, d: loop.d};
    const fromScore = lastReport.score;
    const d = await requestAnalysis(combined);
    const changes = diffItems(prev.d, d, prev.text.length);
    loop.history.push(prev); loop.text = combined; loop.d = d; loop.lastReply = reply;
    render(combined, d);
    $('loop-reply').value = ''; markScript($('loop-reply'), '');
    syncLoop();
    showChanges(changes, d, fromScore);
  } catch (e) {
    if (!(e instanceof UiError)) console.error(e);
    const err = e instanceof UiError ? e : new UiError('Something went wrong', 'Try again. If it keeps happening, reload the page.');
    showAlert(host, 'error', err.title, err.detail, {dismiss: clear,
      actions: err.retry ? [{label: 'Try again', icon: 'refresh', run: () => { clear(); $('loopGo').click(); }}] : []});
  }
  busy = false; btn.disabled = false; lab.textContent = 'Analyse reply';
};

$('loopUndo').onclick = () => {
  if (busy || !loop || !loop.history.length) return;
  if (anyEdited() && !window.confirm('You edited the questions, brief or checklist. Undoing will replace your edits. Continue?')) return;
  const prev = loop.history.pop();
  loop.text = prev.text; loop.d = prev.d; loop.lastReply = '';
  render(prev.text, prev.d);
  $('loop-out').hidden = true; $('loop-out').replaceChildren(); $('loop-msg').replaceChildren();
  syncLoop();
  toast('Last reply removed');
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