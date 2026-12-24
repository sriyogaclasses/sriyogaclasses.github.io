// Reads the batch sheet. The same code runs when the site is built and in the visitor's browser,
// so both always agree. It forgives small differences in how dates and times are typed.

export const PRACTICES = {
  'surya-kriya': { en: 'Surya Kriya', hi: 'सूर्य क्रिया' },
  'angamardana': { en: 'Angamardana', hi: 'अंगमर्दन' },
  'yogasanas': { en: 'Yogasanas', hi: 'योगासन' },
  'bhuta-shuddhi': { en: 'Bhuta Shuddhi', hi: 'भूत शुद्धि' }
};
const CITY_HI = { jaipur: 'जयपुर', udaipur: 'उदयपुर', kota: 'कोटा', ajmer: 'अजमेर', jodhpur: 'जोधपुर', delhi: 'दिल्ली', online: 'ऑनलाइन' };
const LANG_HI = { hindi: 'हिन्दी', english: 'अंग्रेज़ी', 'hindi and english': 'हिन्दी और अंग्रेज़ी' };
const MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'] };
const DAY = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'] };

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}

const pad = n => String(n).padStart(2, '0');
// 05/01/2027 (day first), 5-1-27, 2027-01-05, 5 Jan 2027, 5 January, 2027
export function parseDate(s) {
  s = String(s || '').trim(); let y, m, d, x;
  if ((x = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) [, y, m, d] = x.map(Number);
  else if ((x = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/))) [, d, m, y] = x.map(Number);
  else if ((x = s.match(/^(?:[A-Za-z]+,?\s+)?(\d{1,2})[\s-]+([A-Za-z]{3,})[\s,-]+(\d{4}|\d{2})$/))) { d = +x[1]; m = MON.en.findIndex(k => k.toLowerCase() === x[2].slice(0, 3).toLowerCase()) + 1; y = +x[3]; }
  else return null;
  if (y < 100) y += 2000;
  const t = new Date(Date.UTC(y, m - 1, d));
  return m >= 1 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${pad(m)}-${pad(d)}` : null;
}
// 6:30 AM, 6.30am, 18:30, 6 pm
export function parseTime(s) {
  const x = String(s || '').trim().match(/^(\d{1,2})(?:[:.](\d{2}))?(?::\d{2})?\s*([ap])?\.?\s*(?:m\.?)?$/i);
  if (!x) return null;
  let h = +x[1]; const m = +(x[2] || 0), p = (x[3] || '').toLowerCase();
  if (p === 'p' && h < 12) h += 12; if (p === 'a' && h === 12) h = 0;
  return h < 24 && m < 60 ? `${pad(h)}:${pad(m)}` : null;
}
export const todayIST = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

export function readBatches(csv, { today = todayIST(), samples = false, tests = false } = {}) {
  const rows = parseCsv(csv), out = [], problems = [];
  const hi = rows.findIndex(r => r.some(c => /practice/i.test(c)) && r.some(c => /start\s*date/i.test(c)));
  if (hi < 0) throw new Error('The batch sheet has no "Practice" and "Start date" headings.');
  const head = rows[hi].map(h => h.toLowerCase().replace(/[^a-z]/g, ''));
  const col = (...names) => { for (const n of names) { const i = head.findIndex(h => h.startsWith(n)); if (i >= 0) return i; } return -1; };
  const at = { show: col('show'), practice: col('practice'), start: col('startdate'), end: col('enddate'), from: col('starttime'), to: col('endtime'), city: col('city'), venue: col('venue'), language: col('language'), fee: col('fee'), seats: col('seats', 'status'), note: col('note') };
  rows.slice(hi + 1).forEach((r, n) => {
    const g = k => (at[k] < 0 ? '' : r[at[k]] || ''), line = hi + n + 2, show = g('show').toLowerCase(), sample = show.startsWith('sample');
    if (!(show.startsWith('y') || show.startsWith('h') || show === 'true' || (sample && samples))) return;
    const practice = g('practice'), start = parseDate(g('start')); let end = g('end') ? parseDate(g('end')) : start;
    if (!practice || !start || !end) { problems.push(`Row ${line}: practice or date is missing or unclear, so it is not shown.`); return; }
    if (end < start) { problems.push(`Row ${line}: the end date is before the start date, so it is not shown.`); return; }
    if (end < today) return;
    const from = parseTime(g('from')), to = parseTime(g('to'));
    if (g('from') && !from) problems.push(`Row ${line}: start time "${g('from')}" is unclear.`);
    // A row whose note starts with "Test" is for trying things out: it shows only on the private check page.
    const testing = /^test/i.test(g('note')); if (testing && !tests) return;
    const id = Object.keys(PRACTICES).find(k => slugify(practice) === k) || '', city = g('city') || 'Jaipur', s = g('seats').toLowerCase();
    const fee = g('fee').replace(/[^\d.]/g, '');
    out.push({ id, practice, start, end, from, to, city, venue: /^(sri yoga)?[\s,-]*(the )?studio$|^sri yoga$/i.test(g('venue')) ? '' : g('venue'), language: g('language'), fee: fee ? Math.round(+fee) : null, feeText: fee ? '' : g('fee'), status: /cancel/.test(s) ? 'cancelled' : /full/.test(s) ? 'full' : /few/.test(s) ? 'few' : 'open', note: g('note'), sample, testing, slug: slugify(`${practice}-${city}-${start}${from ? '-' + from : ''}`) });
  });
  out.sort((a, b) => (a.start + (a.from || '')).localeCompare(b.start + (b.from || '')));
  return { batches: out, problems };
}

// Which list a batch belongs in: '' all, 'outside' other cities, 'city:udaipur' one city, or a practice id.
export const inList = (b, k) => k === 'tests' ? b.testing : b.testing ? false : !k || (k === 'outside' ? b.city.toLowerCase() !== 'jaipur' : k.startsWith('city:') ? b.city.toLowerCase() === k.slice(5) : b.id === k);
const D = s => new Date(s + 'T00:00:00Z');
export function dateRange(a, b, L) {
  const x = D(a), y = D(b), m = MON[L], one = d => `${d.getUTCDate()} ${m[d.getUTCMonth()]}`;
  if (a === b) return `${DAY[L][x.getUTCDay()]}, ${one(x)} ${x.getUTCFullYear()}`;
  if (x.getUTCFullYear() !== y.getUTCFullYear()) return `${one(x)} ${x.getUTCFullYear()} – ${one(y)} ${y.getUTCFullYear()}`;
  return x.getUTCMonth() === y.getUTCMonth() ? `${x.getUTCDate()}–${one(y)} ${y.getUTCFullYear()}` : `${one(x)} – ${one(y)} ${y.getUTCFullYear()}`;
}
export const days = b => Math.round((D(b.end) - D(b.start)) / 864e5) + 1;
const part = h => (h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात');
export function clock(t, L) {
  if (!t) return ''; const [h, m] = t.split(':').map(Number), k = `${h % 12 || 12}:${pad(m)}`;
  return L === 'hi' ? `${part(h)} ${k}` : `${k} ${h < 12 ? 'am' : 'pm'}`;
}
const second = (b, L) => (L === 'hi' && part(+b.from.slice(0, 2)) === part(+b.to.slice(0, 2)) ? clock(b.to, L).split(' ')[1] : clock(b.to, L));
export const timeRange = (b, L) => (b.from ? clock(b.from, L) + (b.to ? (L === 'hi' ? ' से ' : ' – ') + second(b, L) : '') : L === 'hi' ? 'समय WhatsApp पर पूछें' : 'Ask for the time');
export const pName = (b, L) => (PRACTICES[b.id] ? PRACTICES[b.id][L] : b.practice);
export const cName = (c, L) => (L === 'hi' && CITY_HI[c.toLowerCase()]) || c;
export const lName = (l, L) => (L === 'hi' && LANG_HI[l.toLowerCase()]) || l;
export const feeOf = (b, L) => (b.fee ? '₹' + b.fee.toLocaleString('en-IN') : b.feeText || (L === 'hi' ? 'शुल्क पूछें' : 'Ask for the fee'));
export const waLink = (num, msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
const ST = { open: { en: 'Seats open', hi: 'सीटें उपलब्ध' }, few: { en: 'Few seats left', hi: 'कुछ ही सीटें बची हैं' }, full: { en: 'Full', hi: 'सीटें भर गईं' }, cancelled: { en: 'Cancelled', hi: 'रद्द' } };
export const statusOf = (b, L) => ST[b.status][L];

export function bookMsg(b, L) {
  const n = pName(b, L), d = dateRange(b.start, b.end, L), c = cName(b.city, L);
  if (b.status === 'full' || b.status === 'cancelled') return L === 'hi' ? `नमस्कार, मैं ${c} में ${n} के अगले बैच के बारे में जानना चाहता/चाहती हूँ।` : `Namaskaram, please tell me about the next ${n} batch in ${c}.`;
  return L === 'hi' ? `नमस्कार, मैं ${n} बैच (${d}, ${c}) में जुड़ना चाहता/चाहती हूँ। कृपया जानकारी दें।` : `Namaskaram, I would like to join the ${n} batch (${d}, ${c}). Please share the details.`;
}

// One batch as a list item. `href` is the batch's own page when it exists.
export function batchCard(b, L, { phone, href = '' }) {
  const x = D(b.start), closed = b.status === 'full' || b.status === 'cancelled', name = esc(pName(b, L));
  return `<li class="batch ${b.status}"><div class="when"><b>${x.getUTCDate()}</b><span>${MON[L][x.getUTCMonth()]}</span></div>
<div class="what"><h3>${href ? `<a href="${esc(href)}">${name}</a>` : name}${b.sample ? ` <small class="sample">${L === 'hi' ? 'नमूना' : 'Sample'}</small>` : ''}</h3>
<p>${esc(dateRange(b.start, b.end, L))}<br>${esc(timeRange(b, L))}${days(b) > 1 ? (L === 'hi' ? ', रोज़' : ', every day') : ''}</p>
<p>${esc([cName(b.city, L), b.language && lName(b.language, L), b.note].filter(Boolean).join(' · '))}</p></div>
<div class="act"><strong>${esc(feeOf(b, L))}</strong><span class="st">${statusOf(b, L)}</span><a class="btn${closed ? ' line' : ''}" href="${esc(waLink(phone, bookMsg(b, L)))}">${closed ? (L === 'hi' ? 'अगला बैच पूछें' : 'Ask about the next one') : (L === 'hi' ? 'WhatsApp पर बुक करें' : 'Book on WhatsApp')}</a></div></li>`;
}
export const emptyState = (L, { phone }) => `<li class="none"><h3>${L === 'hi' ? 'अगले बैच की तारीखें तय हो रही हैं' : 'The next batches are being planned'}</h3><p>${L === 'hi' ? 'WhatsApp पर बताइए कि आप क्या सीखना चाहते हैं और कौन सा समय ठीक रहेगा। तारीख तय होते ही आपको सूचना मिलेगी।' : 'Tell us on WhatsApp what you want to learn and which time suits you. You will hear from us when dates are set.'}</p><a class="btn" href="${esc(waLink(phone, L === 'hi' ? 'नमस्कार, कृपया मुझे अगले योग बैच की तारीख बताएँ।' : 'Namaskaram, please tell me when the next yoga batch is announced.'))}">${L === 'hi' ? 'मुझे सूचना दें' : 'Tell me the next dates'}</a></li>`;
