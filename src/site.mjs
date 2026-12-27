// Runs in the visitor's browser: loads the newest batches from the sheet, and opens WhatsApp from the form.
import { inList, readBatches, batchCard, emptyState } from './batches.mjs';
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
    const { batches, problems } = readBatches(csv, { tests: true });
    document.querySelectorAll('ul[data-problems]').forEach(ul => { ul.replaceChildren(...(problems.length ? problems : [ul.dataset.problems]).map(p => Object.assign(document.createElement('li'), { textContent: p }))); });
    for (const ul of lists) {
      const k = ul.dataset.batches, links = JSON.parse(ul.dataset.links || '{}');
      let b = batches.filter(x => inList(x, k));
      if (+ul.dataset.max) b = b.slice(0, +ul.dataset.max);
      ul.innerHTML = b.length ? b.map(x => batchCard(x, L, { phone: d.phone, href: links[x.slug] || '' })).join('') : k === 'tests' ? `<li class="none"><p>${ul.dataset.empty}</p></li>` : emptyState(L, { phone: d.phone });
    }
  }).catch(() => { /* Sheet not reachable: the batches saved in the page stay. */ });
}

// Video: a clear Play button on top of the normal controls. The file downloads only when someone presses it.
document.querySelectorAll('.film').forEach(f => {
  const v = f.querySelector('video'), b = f.querySelector('.play-btn'); b.hidden = false;
  b.addEventListener('click', () => { b.hidden = true; v.play().catch(() => { b.hidden = false; }); v.focus({ preventScroll: true }); });
  v.addEventListener('play', () => { b.hidden = true; });
});

// Gentle entrances. Nothing starts hidden: search engines, AI tools and visitors without scripts always get the full page,
// and only parts still below the screen are animated.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  const sel = '.band h2,.page section>h2,.prac li,.batch,.none,.steps li,.guides li,.nums div,.cta,.shot,.cols>*,.next li,.map,footer .grid>div';
  const enter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; enter.unobserve(e.target);
    const n = [...e.target.parentElement.children].indexOf(e.target);
    e.target.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: Math.min(n, 4) * 70, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  }));
  document.querySelectorAll(sel).forEach(x => { if (!x.parentElement.closest(sel) && x.getBoundingClientRect().top > innerHeight) enter.observe(x); });
  const art = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { art.unobserve(e.target); e.target.classList.add('play'); } }), { threshold: .3 });
  document.querySelectorAll('.art').forEach(a => art.observe(a));

  // The birds on the home page fly all the time, so they come with a pause button. They rest while off screen to save battery.
  const pic = document.querySelector('.hero .pic'), b = pic?.querySelector('.pause');
  if (b) {
    const names = [b.getAttribute('aria-label'), b.dataset.play];
    pic.classList.add('live'); b.hidden = false;
    b.addEventListener('click', () => b.setAttribute('aria-label', names[+pic.classList.toggle('still')]));
    new IntersectionObserver(([e]) => pic.classList.toggle('away', !e.isIntersecting)).observe(pic);
  }
}

// Facebook posts whose time has come since the site was last built.
{
  const ul = document.querySelector('[data-posts]'), soon = document.querySelector('[data-soon]');
  if (ul && soon) {
    for (const li of [...soon.content.children]) if (Date.parse(li.dataset.at) <= Date.now()) ul.prepend(li);
    while (ul.children.length > 3) ul.lastElementChild.remove();
    ul.hidden = !ul.children.length;
  }
}

// Instagram: some browsers and blockers stop Instagram's box from loading. The latest post stays on show as a normal picture,
// and the live grid replaces it only once Instagram reports that it has drawn something.
{
  const f = document.querySelector('iframe[name="sy-instagram"]');
  if (f) {
    addEventListener('message', e => {
      if (e.origin !== 'https://www.instagram.com' || e.source !== f.contentWindow) return;
      try {
        const m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (m.type !== 'MEASURE' || !(m.details.height > 300)) return;
      } catch { return; }
      f.parentElement.classList.add('live'); f.removeAttribute('aria-hidden'); f.removeAttribute('tabindex');
    });
    f.src = f.dataset.src;
  }
}
