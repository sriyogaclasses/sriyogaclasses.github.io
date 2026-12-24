// Runs in the visitor's browser: loads the newest batches from the sheet, and opens WhatsApp from the form.
import { readBatches, batchCard, emptyState } from './batches.mjs';
const L = document.documentElement.lang === 'hi' ? 'hi' : 'en', d = document.body.dataset;

document.querySelectorAll('form[data-msg]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const v = n => f.elements[n].value.trim();
  const msg = f.dataset.msg.replace('{name}', v('name')).replace('{what}', v('what')).replace('{when}', v('when'));
  location.href = `https://wa.me/${d.phone}?text=${encodeURIComponent(msg)}`;
}));
document.addEventListener('click', e => document.querySelectorAll('details.m[open]').forEach(m => { if (!m.contains(e.target)) m.open = false; }));

const lists = [...document.querySelectorAll('ul[data-batches]')];
if (d.sheet && lists.length) {
  fetch(d.sheet, { cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(csv => {
    const { batches } = readBatches(csv);
    for (const ul of lists) {
      const k = ul.dataset.batches, links = JSON.parse(ul.dataset.links || '{}');
      let b = batches.filter(x => !k || (k === 'outside' ? x.city.toLowerCase() !== 'jaipur' : x.id === k));
      if (+ul.dataset.max) b = b.slice(0, +ul.dataset.max);
      ul.innerHTML = b.length ? b.map(x => batchCard(x, L, { phone: d.phone, href: links[x.slug] || '' })).join('') : emptyState(L, { phone: d.phone });
    }
  }).catch(() => { /* Sheet not reachable: the batches saved in the page stay. */ });
}
