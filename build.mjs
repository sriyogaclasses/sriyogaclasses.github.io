// Builds the whole website into dist/. Run: node build.mjs   (no packages to install)
// PREVIEW=1 node build.mjs  shows the sample batches and hides the site from search engines.
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as B from './src/lib/batches.mjs'; import * as A from './src/lib/art.mjs'; import { pages, ui, practiceFacts } from './src/content.mjs'; import { storyPages } from './src/stories.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), at = (...p) => path.join(ROOT, ...p), OUT = process.env.OUT || at('dist');
const cfg = JSON.parse(fs.readFileSync(at('site.config.json'), 'utf8')), PREVIEW = !!process.env.PREVIEW, SHEET = process.env.SHEET_CSV_URL || cfg.sheetCsvUrl;
const SITE = (cfg.customDomain ? `https://${cfg.customDomain}` : cfg.siteUrl).replace(/\/$/, ''), today = process.env.TODAY || B.todayIST(), esc = B.esc;
const warn = m => console.log(process.env.GITHUB_ACTIONS ? `::warning::${m}` : `! ${m}`);

// 1. Batches: newest from the Google Sheet, or the last saved copy if the sheet cannot be reached.
const saved = at('data/batches.csv'), stateFile = at('data/state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { changed: today, month: '', archive: {} };
let csv = fs.readFileSync(saved, 'utf8');
if (SHEET && !PREVIEW) {
  try {
    const r = await fetch(SHEET, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const fresh = await r.text(); B.readBatches(fresh, { today });
    if (fresh !== csv) { csv = fresh; fs.writeFileSync(saved, csv); state.changed = today; }
  } catch (e) { warn(`Could not read the batch sheet (${e.message}). Using the last saved copy.`); }
}
const { batches, problems } = B.readBatches(csv, { today, samples: PREVIEW || cfg.showSampleBatches }); problems.forEach(warn);
const checked = B.readBatches(csv, { today, tests: true });
if (!PREVIEW) {
  for (const b of batches) if (!b.sample) state.archive[b.slug] = b;
  const cut = new Date(Date.parse(today) - 180 * 864e5).toISOString().slice(0, 10);
  for (const k in state.archive) if (state.archive[k].end < cut) delete state.archive[k];
  state.month = today.slice(0, 7); // changes monthly, which keeps the hourly GitHub schedule active
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 1) + '\n');
}
// The Facebook posts on the home page come from the same plan that was scheduled on Facebook. Only posts whose time has passed are shown.
const FB = (() => {
  const f = at('social-plan/posts.js'), o = cfg.facebookPosts; if (!o || !fs.existsSync(f)) return [];
  const s = fs.readFileSync(f, 'utf8'), P = JSON.parse(s.slice(s.indexOf('['), s.indexOf(';const THEMES'))), iso = p => `${new Date(Date.UTC(2027, 0, p.d)).toISOString().slice(0, 10)}T${p.t}`;
  return P.filter(p => iso(p) <= o.until && (o.videos || p.k !== 'video') && !o.skip.some(k => p.f?.endsWith(k))).map(p => ({ ...p, at: iso(p) + ':00+05:30', thumb: p.f && `social-plan/thumbs/${path.basename(p.f).replace(/\.\w+$/, '')}.webp` }));
})(), NOW = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const stories = JSON.parse(fs.readFileSync(at('data/stories.json'), 'utf8'));
const past = PREVIEW ? [] : Object.values(state.archive).filter(a => !batches.some(b => b.slug === a.slug));

// 2. Helpers
const ver = f => crypto.createHash('sha1').update(fs.readFileSync(at(f))).digest('hex').slice(0, 8); // changes when the file changes, so browsers fetch the new one at once
const ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.200-1.400A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3.100.8.8-3-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.3-.4.7-1.300a.5.5 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300A3 3 0 0 0 6.800 10a5.100 5.100 0 0 0 1.100 2.700 11.700 11.700 0 0 0 4.500 4c1.700.7 2.300.8 3.100.6a2.700 2.700 0 0 0 1.800-1.200 2.200 2.200 0 0 0 .1-1.200c0-.2-.2-.2-.4-.3Z"/></svg>',
  tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.100 7-11.500A7 7 0 0 0 5 9.500C5 14.900 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.8l10-6.500a1 1 0 0 0 0-1.600l-10-6.500A1 1 0 0 0 8 5.500Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.300" cy="6.700" r="1.200" fill="currentColor" stroke="none"/></svg>',
  fb: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.600 9.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.200c-1.300 0-1.600.8-1.600 1.600V12h2.700l-.4 2.900h-2.300v7A10 10 0 0 0 22 12Z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'
};
const urlOf = (L, p) => `${SITE}/${L === 'hi' ? 'hi/' : ''}${p ? p + '/' : ''}`;
const dirOf = (L, p) => (L === 'hi' ? 'hi/' : '') + (p ? p + '/' : '');
const ld = g => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
const built = [], IDS = { biz: SITE + '/#studio', person: SITE + '/#bhavesh-kanth', web: SITE + '/#website' };

function studio(t) {
  const a = cfg.address;
  return { '@type': 'SportsActivityLocation', '@id': IDS.biz, name: 'Sri Yoga', alternateName: 'श्री योग', description: ui(t).foot, url: SITE + '/', telephone: '+' + cfg.phone, logo: SITE + '/icon-512.png', image: [SITE + '/media/hatha-yoga-class-1020.webp', SITE + '/og-en.png'], address: { '@type': 'PostalAddress', streetAddress: `${a.street}, ${a.area}`, addressLocality: a.city, addressRegion: a.region, postalCode: a.pin, addressCountry: 'IN' }, geo: { '@type': 'GeoCoordinates', latitude: cfg.geo.lat, longitude: cfg.geo.lng }, hasMap: cfg.mapsUrl, sameAs: [cfg.facebook, cfg.instagram], employee: { '@id': IDS.person }, areaServed: ['Jaipur', 'Udaipur', 'Kota', 'Ajmer'].map(name => ({ '@type': 'City', name })) };
}
const person = t => ({ '@type': 'Person', '@id': IDS.person, name: 'Bhavesh Kanth', jobTitle: t('Hatha Yoga teacher', 'हठ योग शिक्षक'), url: urlOf('en', 'bhavesh-kanth'), worksFor: { '@id': IDS.biz }, knowsLanguage: ['hi', 'en'], knowsAbout: ['Hatha Yoga', 'Surya Kriya', 'Angamardana', 'Yogasanas', 'Bhuta Shuddhi'], hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'Isha Hatha Yoga teacher certification', credentialCategory: 'certificate', dateCreated: '2015' } });
const eventLd = (b, L, url) => ({ '@type': 'Event', name: `${B.pName(b, L)}, ${B.cName(b.city, L)}`, startDate: b.start + (b.from ? `T${b.from}:00+05:30` : ''), endDate: b.end + (b.to ? `T${b.to}:00+05:30` : ''), eventStatus: 'https://schema.org/' + (b.status === 'cancelled' ? 'EventCancelled' : 'EventScheduled'), eventAttendanceMode: 'https://schema.org/' + (/online/i.test(b.city) ? 'OnlineEventAttendanceMode' : 'OfflineEventAttendanceMode'),
  location: /online/i.test(b.city) ? { '@type': 'VirtualLocation', url } : b.city.toLowerCase() === 'jaipur' && !b.venue ? { '@type': 'Place', name: 'Sri Yoga', address: studio((e) => e).address } : { '@type': 'Place', name: b.venue || b.city, address: { '@type': 'PostalAddress', ...(b.venue ? { streetAddress: b.venue } : {}), addressLocality: b.city, addressRegion: 'Rajasthan', addressCountry: 'IN' } },
  image: [`${SITE}/og-${L}.png`], description: practiceFacts((e, h) => (L === 'hi' ? h : e))[b.id]?.card || b.practice, organizer: { '@id': IDS.biz }, performer: { '@id': IDS.person }, url, ...(b.fee ? { offers: { '@type': 'Offer', price: b.fee, priceCurrency: 'INR', url, availability: 'https://schema.org/' + (b.status === 'full' ? 'SoldOut' : b.status === 'few' ? 'LimitedAvailability' : 'InStock') } } : {}) });

const copyPhoto = f => { const s = at('src/assets/photos', f); return f && fs.existsSync(s) ? `photos/${f}` : (f && warn(`Photo ${f} is listed in site.config.json but missing.`), ''); };

// 3. Pages
function renderLang(L) {
  const t = (en, hi) => (L === 'hi' ? hi : en), u = ui(t), F = practiceFacts(t); let here = '', all;
  const up = () => '../'.repeat(dirOf(L, here).split('/').length - 1) || './';
  const to = (p, l = L) => { const d = dirOf(l, p); return up() + d + (PREVIEW ? 'index.html' : '') || './'; };
  const byId = id => all.find(p => p.id === id);
  const PATHS = Object.fromEntries(pages({ t, L, u, link: () => '', approved: cfg.approvedGuides || [], today, taughtAt: cfg.taughtAt || [], ...stub() }).map(p => [p.id, p]));
  const link = (id, text) => `<a href="${to(PATHS[id].path)}">${text}</a>`;
  const wa = (msg = u.hello, text = t('Message on WhatsApp', 'WhatsApp पर लिखें'), c = '') => `<a class="btn ${c}" href="${esc(B.waLink(cfg.phone, msg))}">${ICON.wa}${text}</a>`;
  const art = id => (cfg.photos?.[id] && copyPhoto(cfg.photos[id]) ? `<img src="${up()}photos/${cfg.photos[id]}" alt="${esc(PATHS[id]?.name || '')}" loading="lazy">` : A.practiceArt(id));
  const bPath = b => `batches/${b.slug}`;
  const list = (k, max = 0) => {
    let b = batches.filter(q => !k || B.inList(q, k)); if (max) b = b.slice(0, max);
    const links = Object.fromEntries(b.map(q => [q.slug, to(bPath(q))]));
    return `${b.some(q => q.sample) ? `<p class="note">${u.sampleNote}</p>` : ''}<ul class="batches" data-batches="${k || ''}"${max ? ` data-max="${max}"` : ''} data-links="${esc(JSON.stringify(links))}">${b.length ? b.map(q => B.batchCard(q, L, { phone: cfg.phone, href: links[q.slug] })).join('') : B.emptyState(L, { phone: cfg.phone })}</ul>`;
  };
  const ids = Object.keys(B.PRACTICES);
  // The live Google map is only a picture here: one tap anywhere on it opens Google Maps, so it never traps scrolling on phones.
  const map = () => `<div class="map"><iframe name="sy-map" src="${esc(cfg.mapEmbedUrl)}&amp;hl=${L}" title="${t('Map showing Sri Yoga in Chitrakoot, Jaipur', 'चित्रकूट, जयपुर में श्री योग का नक्शा')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" tabindex="-1" inert></iframe><a href="${esc(cfg.mapsUrl)}" target="_blank" rel="noopener"><b class="here" aria-hidden="true"><svg viewBox="0 0 40 50"><path d="M20 49C20 49 38 31 38 19A18 18 0 0 0 2 19C2 31 20 49 20 49Z" fill="#7A361C" stroke="#fff" stroke-width="2.500"/><g transform="translate(11.500 7) scale(.17)"><path d="M50 55C61 55 66 62 69 74C71 84 78 91 87 96C93 100 91 109 83 109L17 109C9 109 7 100 13 96C22 91 29 84 31 74C34 62 39 55 50 55Z" fill="#fff"/><circle cx="50" cy="36" r="15" fill="#E3A23A"/></g></svg>${u.brand}</b><span>${ICON.pin}${t('Open in Google Maps', 'Google Maps में खोलें')}</span></a></div>`;
  const photo = sizes => `<figure class="shot"><picture><source type="image/webp" srcset="${[480, 760, 1020].map(w => `${up()}media/hatha-yoga-class-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}"><img src="${up()}media/hatha-yoga-class-760.jpg" width="1020" height="1020" alt="${t('Bhavesh Kanth in a white kurta with a Hatha Yoga class group of men and women, seated on yoga mats in a bright hall', 'सफ़ेद कुर्ते में भावेश कांत, उजले हॉल में योग मैट पर बैठे हठ योग कक्षा के पुरुषों और महिलाओं के साथ')}" loading="lazy" decoding="async"></picture><figcaption>${t('Bhavesh ji with a Hatha Yoga class group', 'हठ योग कक्षा के समूह के साथ भावेश जी')}</figcaption></figure>`;
  const video = () => `<figure class="shot film"><video controls loop muted playsinline preload="none" width="540" height="720" poster="${up()}media/angamardana-practice.webp" aria-label="${t('Silent 15-second video of Bhavesh Kanth practising Angamardana', 'भावेश कांत के अंगमर्दन अभ्यास का 15 सेकंड का बिना आवाज़ वाला वीडियो')}"><source src="${up()}media/angamardana-practice.mp4" type="video/mp4"></video><button class="play-btn" hidden><span>${ICON.play}</span>${t('Play video', 'वीडियो चलाएँ')}</button><figcaption>${t('Bhavesh ji practising Angamardana outdoors: wide-legged forward bends, seated and then standing. No sound.', 'खुले में अंगमर्दन करते हुए भावेश जी: पैर फैलाकर आगे झुकना, पहले बैठकर और फिर खड़े होकर। वीडियो में आवाज़ नहीं है।')}</figcaption></figure>`;
  const x = { t, L, u, link, wa, photo, video, up, today, taughtAt: cfg.taughtAt || [],
    sheetCheck: () => { const none = t('No test rows right now.', 'अभी कोई टेस्ट पंक्ति नहीं है।'), ok = t('No problems found in the sheet.', 'शीट में कोई गड़बड़ी नहीं मिली।'), b = checked.batches.filter(q => q.testing); return `<ul class="batches" data-batches="tests" data-empty="${none}">${b.length ? b.map(q => B.batchCard(q, L, { phone: cfg.phone })).join('') : `<li class="none"><p>${none}</p></li>`}</ul><h3>${t('Rows that need fixing', 'जिन पंक्तियों को ठीक करना है')}</h3><ul class="plain" data-problems="${ok}">${(checked.problems.length ? checked.problems : [ok]).map(q => `<li>${esc(q)}</li>`).join('')}</ul>`; }, approved: cfg.approvedGuides || [],
    batches: list,
    practices: () => `<ul class="prac">${ids.map(i => `<li><a href="${to(i)}"><div class="art">${art(i)}</div><h3>${B.PRACTICES[i][L]}</h3><b>${F[i].count}</b><p>${F[i].card}</p></a></li>`).join('')}</ul>`,
    compare: () => x.table([t('Practice', 'अभ्यास'), t('Made up of', 'संरचना'), t('Pace', 'गति'), t('Effort', 'मेहनत'), t('Minimum age', 'न्यूनतम आयु')], ids.map(i => [link(i, B.PRACTICES[i][L]), F[i].count, F[i].pace, F[i].effort, t(`${F[i].age} years`, `${F[i].age} वर्ष`)])),
    table: (h, r) => `<div class="scroll" tabindex="0"><table><thead><tr>${h.map(c => (c ? `<th scope="col">${c}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${r.map(q => `<tr><th scope="row">${q[0]}</th>${q.slice(1).map((c, i) => `<td data-l="${esc(String(h[i + 1]).replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    steps: r => `<ol class="steps">${r.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`,
    checks: r => `<ul class="checks">${r.map(q => `<li>${q}</li>`).join('')}</ul>`, plain: r => `<ul class="plain">${r.map(q => `<li>${q}</li>`).join('')}</ul>`,
    facts: r => `<dl class="facts">${r.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
    faq: r => `<div class="faq">${r.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`,
    cta: (h, msg) => `<section class="cta"><h2>${h}</h2>${wa(msg)}</section>`,
    form: () => `<form data-msg="${esc(u.form.msg)}"><h2>${u.form.h}</h2><p>${u.form.p}</p><label for="f-name">${u.form.name}<input id="f-name" name="name" autocomplete="name" required maxlength="60"></label><label for="f-what">${u.form.what}<select id="f-what" name="what">${[u.form.opts[0], ...ids.map(i => B.PRACTICES[i][L]), ...u.form.opts.slice(1)].map(o => `<option>${o}</option>`).join('')}</select></label><label for="f-when">${u.form.when}<select id="f-when" name="when">${u.form.times.map(o => `<option>${o}</option>`).join('')}</select></label><button class="btn">${ICON.wa}${u.form.send}</button></form>`,
    visit: big => `<div class="visit"><h2>${t('Visit the studio', 'स्टूडियो का पता')}</h2><address>${u.address}<br>${u.landmark}</address><p><a class="tel" href="tel:+${cfg.phone}">${cfg.phoneDisplay}</a></p><div class="go">${big ? wa() : ''}<a class="btn line" href="${esc(cfg.directionsUrl)}">${ICON.pin}${u.directions}</a></div>${map()}<p>${t('Learned with us before?', 'पहले हमसे सीख चुके हैं?')} <a href="${esc(cfg.reviewUrl)}">${u.review}</a></p><p>${t('We post something useful every day.', 'हम हर दिन कुछ उपयोगी पोस्ट करते हैं।')} <a href="${esc(cfg.facebook)}">${t('Follow Sri Yoga on Facebook', 'Facebook पर श्री योग को फ़ॉलो करें')}</a> ${t('or', 'या')} <a href="${esc(cfg.instagram)}">Instagram</a></p></div>`,
    facebook: () => {
      const insta = () => (cfg.instagramEmbed ? `<div class="igp"><div><h2>${t('On Instagram', 'Instagram पर')}</h2><p>${t('Photos and short videos from Sri Yoga. Tap any picture to open it on Instagram.', 'श्री योग की तस्वीरें और छोटे वीडियो। किसी भी तस्वीर पर टैप करें, वह Instagram पर खुलेगी।')}</p><a class="btn line" href="${esc(cfg.instagram)}">${ICON.ig}${t('Follow on Instagram', 'Instagram पर फ़ॉलो करें')}</a></div><div class="igf"><iframe name="sy-instagram" src="${esc(cfg.instagram)}embed/" title="${t('Latest Instagram posts from Sri Yoga', 'श्री योग की नई Instagram पोस्ट')}" loading="lazy" width="500" height="494"></iframe></div></div>` : '');
      const day = p => new Intl.DateTimeFormat(L + '-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(p.at));
      const card = p => { const [a, ...more] = p.cap.split('\n\n'); return `<li data-at="${p.at}"${p.thumb ? '' : ' class="say"'}><a href="${esc(cfg.facebook)}">${p.thumb ? `<img src="${up()}${p.thumb}" width="560" height="700" alt="${esc(p.topic)}" loading="lazy" decoding="async">` : ''}<div><p lang="en">${esc(a)}</p>${p.thumb ? '' : `<p class="rest" lang="en">${esc(more.join('\n\n'))}</p>`}<time datetime="${p.at}">${day(p)}</time></div></a></li>`; };
      const past = FB.filter(p => Date.parse(p.at) <= NOW).slice(-3).reverse(), soon = FB.filter(p => Date.parse(p.at) > NOW).slice(0, 8);
      return `<section class="band"><div class="in"><div class="fbh"><div><h2>${t('Latest on Facebook', 'Facebook पर नया')}</h2><p>${t('A small thing to try, a chart to save or a question, every day.', 'हर दिन आज़माने के लिए एक छोटी बात, सहेजने लायक एक चार्ट या एक सवाल। पोस्ट अंग्रेज़ी में हैं।')}</p></div><a class="btn line" href="${esc(cfg.facebook)}">${ICON.fb}${t('Follow on Facebook', 'Facebook पर फ़ॉलो करें')}</a></div><ul class="fbp" data-posts${past.length ? '' : ' hidden'}>${past.map(card).join('')}</ul>${soon.length ? `<template data-soon>${soon.map(card).join('')}</template>` : ''}${insta()}</div></section>`;
    },
    testimonials: () => (cfg.testimonials.length ? `<section class="band stone"><div class="in"><h2>${t('What students say', 'विद्यार्थी क्या कहते हैं')}</h2><div class="quotes">${cfg.testimonials.map(q => `<blockquote><p>${esc(q[L] || q.en)}</p><footer>${esc(q.name)}</footer></blockquote>`).join('')}</div></div></section>` : '') + gallery(),
    guideList: (drafts = false) => `<ul class="guides">${Object.values(PATHS).filter(p => p.kind === 'article' && !!p.draft === drafts).map(p => `<li><h2>${link(p.id, p.h1)}</h2><p>${p.desc}</p></li>`).join('')}</ul>`
  };
  function gallery() { const g = (cfg.gallery || []).filter(p => copyPhoto(p.file)); return g.length ? `<section class="band white"><div class="in"><h2>${t('Inside our classes', 'हमारी कक्षाओं की झलक')}</h2><div class="photos">${g.map(p => `<img src="${up()}photos/${p.file}" alt="${esc(p[L] || p.en)}" loading="lazy">`).join('')}</div></div></section>` : ''; }

  // Batch pages exist only for real dates typed in the sheet.
  const batchPage = (b, ended) => {
    const n = B.pName(b, L), c = B.cName(b.city, L), d = B.dateRange(b.start, b.end, L), p = PATHS[b.id];
    return { id: 'b-' + b.slug, path: bPath(b), kind: 'batch', parent: 'batches', noindex: ended || b.sample, updated: state.changed, b, name: `${n}, ${d}`, title: `${n}, ${c}: ${d} | ${u.brand}`, desc: t(`${n} program with Bhavesh Kanth in ${c}, ${d}, ${B.timeRange(b, L)}. See the fee, seats, who can join and how to book.`, `${c} में भावेश कांत के साथ ${n} कार्यक्रम, ${d}, ${B.timeRange(b, L)}। शुल्क, सीटें, पात्रता और बुकिंग की जानकारी।`), h1: `${n}, ${c}`, lead: ended ? t(`This batch ran on ${d} and has ended. See the next dates below.`, `यह बैच ${d} को हुआ और पूरा हो चुका है। अगली तारीखें नीचे देखें।`) : t(`${n} is taught by Bhavesh Kanth in ${c} on ${d}, ${B.timeRange(b, L)}${B.days(b) > 1 ? ' each day' : ''}.`, `भावेश कांत ${c} में ${d} को${B.days(b) > 1 ? ' रोज़' : ''} ${B.timeRange(b, L)} ${n} सिखाएँगे।`),
      body: () => ended ? `<section>${list(b.id)}</section>` : `${b.sample ? `<p class="note">${u.sampleNote}</p>` : ''}${x.facts([[t('Dates', 'तारीखें'), esc(d)], [t('Time', 'समय'), esc(B.timeRange(b, L))], [t('Language', 'भाषा'), esc(b.language ? B.lName(b.language, L) : t('Ask on WhatsApp', 'WhatsApp पर पूछें'))], [t('Fee', 'शुल्क'), esc(B.feeOf(b, L))], [t('Seats', 'सीटें'), B.statusOf(b, L)]])}<section class="cols"><div><h2>${t('Where', 'स्थान')}</h2><p>${b.city.toLowerCase() === 'jaipur' && !b.venue ? `${u.address}<br>${u.landmark}<br><a href="${esc(cfg.mapsUrl)}">${u.directions}</a>` : esc([b.venue, c].filter(Boolean).join(', '))}</p>${b.note ? `<p>${esc(b.note)}</p>` : ''}</div><div><h2>${t('Before you book', 'बुकिंग से पहले')}</h2><p>${p ? link(b.id, t(`Check who should not join ${n}`, `देखें कि ${n} किन्हें नहीं करनी चाहिए`)) + '<br>' : ''}${link('g-prepare', t('See when to eat before class', 'देखें कि कक्षा से पहले कब खाना है'))}</p><p>${wa(B.bookMsg(b, L), t('Book on WhatsApp', 'WhatsApp पर बुक करें'))}</p></div></section>`, related: [b.id || 'practices', 'batches', 'g-prepare'].filter(i => PATHS[i]) };
  };
  const extra = [...batches.map(b => batchPage(b)), ...past.map(b => batchPage(b, true))];
  const st = storyPages(x, stories, esc); if (L === 'en') st.left.forEach(warn);
  extra.push(...st.pages);
  all = Object.values(PATHS).concat(extra); for (const e of extra) PATHS[e.id] = e;
  const group = k => { const g = st.pages.filter(p => p.group === k); return g.length ? `<section class="next"><h2>${k === 'cities' ? t('Cities', 'शहर') : k === 'companies' ? t('Teams we have taught', 'जिन टीमों को सिखाया') : t('In their words', 'उनके शब्दों में')}</h2><ul>${g.map(p => `<li>${link(p.id, p.name)}</li>`).join('')}</ul></section>` : ''; };

  for (const id of all.map(p => p.id)) {
    here = byId(id).path; let p = extra.find(e => e.id === id) || pages(x).find(q => q.id === id); if (st.pages.some(e => e.id === id)) p = storyPages(x, stories, esc).pages.find(e => e.id === id);
    const body = (p.draft ? `<p class="alert">${t('Draft for Bhavesh ji to check. It is hidden from Google and the site menus.', 'भावेश जी की जाँच के लिए ड्राफ़्ट। यह Google और साइट के मेनू में नहीं दिखता।')} ${link('review', t('See all drafts', 'सभी ड्राफ़्ट देखें'))}</p>` : '') + (typeof p.body === 'function' ? p.body() : p.body) + ({ workshops: () => group('cities'), corporate: () => group('companies'), about: () => group('students') }[id]?.() || '');
    const home = p.kind === 'home', url = urlOf(L, p.path), oth = L === 'hi' ? 'en' : 'hi', noidx = PREVIEW || cfg.hiddenFromSearch || p.draft || p.noindex;
    const nav = u.nav.map(([i, n]) => `<a href="${to(PATHS[i].path)}"${i === id || i === p.parent || (i === 'practices' && p.kind === 'practice') ? ' aria-current="page"' : ''}>${n}</a>`).join('');
    const trail = home ? [] : [['home', t('Home', 'होम')], ...(p.kind === 'practice' ? [['practices', PATHS.practices.name]] : p.parent ? [[p.parent, PATHS[p.parent].name]] : []), [id, p.name]];
    const g = [studio(t), person(t), { '@type': 'WebSite', '@id': IDS.web, url: SITE + '/', name: 'Sri Yoga', alternateName: 'श्री योग', inLanguage: ['en-IN', 'hi-IN'], publisher: { '@id': IDS.biz } },
      { '@type': p.kind === 'about' ? 'ProfilePage' : p.kind === 'contact' ? 'ContactPage' : p.kind === 'faq' ? 'FAQPage' : 'WebPage', '@id': url + '#page', url, name: p.h1, description: p.desc, inLanguage: L + '-IN', isPartOf: { '@id': IDS.web }, ...(p.kind === 'about' ? { mainEntity: { '@id': IDS.person } } : p.kind === 'faq' ? { mainEntity: qa(p.faqs) } : { about: { '@id': IDS.biz } }) }];
    if (p.kind !== 'faq' && p.faqs) g.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: qa(p.faqs) });
    if (trail.length) g.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([i, name], n) => ({ '@type': 'ListItem', position: n + 1, name, item: urlOf(L, PATHS[i].path) })) });
    if (p.kind === 'article') g.push({ '@type': 'Article', headline: p.h1, description: p.desc, image: `${SITE}/og-${L}.png`, datePublished: p.updated, dateModified: p.updated, inLanguage: L + '-IN', author: { '@id': IDS.biz }, publisher: { '@id': IDS.biz }, mainEntityOfPage: url });
    if (p.kind === 'practice') {
      const mine = batches.filter(b => b.id === id && !b.sample && b.status !== 'cancelled');
      g.push(mine.some(b => b.fee) ? { '@type': 'Course', name: p.name, description: p.desc, url, provider: { '@id': IDS.biz }, offers: mine.filter(b => b.fee).map(b => ({ '@type': 'Offer', category: 'Paid', price: b.fee, priceCurrency: 'INR' })), hasCourseInstance: mine.map(b => ({ '@type': 'CourseInstance', courseMode: 'Onsite', startDate: b.start, endDate: b.end, location: b.city, instructor: { '@id': IDS.person }, courseWorkload: `PT${B.days(b) * 2}H` })) } : { '@type': 'Service', name: p.h1, serviceType: p.name, description: p.desc, url, provider: { '@id': IDS.biz }, areaServed: 'Jaipur' });
    }
    if (p.kind === 'service') g.push({ '@type': 'Service', name: p.h1, serviceType: p.name, description: p.desc, url, provider: { '@id': IDS.biz }, areaServed: p.area || id === 'corporate' ? p.area || 'Jaipur' : ['Udaipur', 'Kota', 'Ajmer', 'Rajasthan'] });
    if (/<video/.test(body)) g.push({ '@type': 'VideoObject', name: t('Bhavesh Kanth practising Angamardana', 'अंगमर्दन करते हुए भावेश कांत'), actor: { '@id': IDS.person }, description: t('A silent demonstration of seated and standing wide-legged forward bends from Angamardana, a 31-step Hatha Yoga practice that needs no equipment.', 'बिना उपकरण वाले 31 चरणों के हठ योग अभ्यास अंगमर्दन में बैठकर और खड़े होकर आगे झुकने का बिना आवाज़ वाला प्रदर्शन।'), thumbnailUrl: [SITE + '/media/angamardana-practice.jpg'], contentUrl: SITE + '/media/angamardana-practice.mp4', uploadDate: '2026-12-24T12:00:00+05:30', duration: 'PT15S', inLanguage: 'zxx' });
    if (id === 'yogaday' && today <= '2027-06-21') g.push({ '@type': 'Event', name: p.h1, description: p.desc, startDate: '2027-06-21', endDate: '2027-06-21', eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', isAccessibleForFree: true, location: { '@type': 'Place', name: 'Sri Yoga', address: studio(t).address }, image: [`${SITE}/og-${L}.png`], organizer: { '@id': IDS.biz }, performer: { '@id': IDS.person }, url, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR', url, availability: 'https://schema.org/InStock' } });
    if (p.b && !p.b.sample && !p.noindex) g.push(eventLd(p.b, L, url));

    const pic = p.kind === 'practice' ? art(id) : id === 'about' && cfg.photos?.teacher && copyPhoto(cfg.photos.teacher) ? `<img src="${up()}photos/${cfg.photos.teacher}" alt="${esc(u.teacher)}">` : p.b?.id ? art(p.b.id) : '';
    const main = home ? `<section class="hero"><div class="in"><div class="txt"><h1>${p.h1}</h1><p>${p.lead}</p><div class="go">${wa()}<a class="btn line" href="#dates">${t('See batch dates', 'बैच की तारीखें देखें')}</a></div><p class="cred">${t('Isha-certified Hatha Yoga teacher since 2015', '2015 से ईशा-प्रमाणित हठ योग शिक्षक')}</p></div><div class="pic">${A.hero()}<button class="pause" type="button" hidden aria-label="${t('Pause the birds', 'पक्षियों को रोकें')}" data-play="${t('Let the birds fly', 'पक्षियों को उड़ने दें')}"><svg class="stop-i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="go-i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg></button></div></div></section>${body}`
      : `<div class="in page"><nav class="crumb" aria-label="${t('You are here', 'आप यहाँ हैं')}">${trail.map(([i, n], k) => (k === trail.length - 1 ? `<span aria-current="page">${n}</span>` : `<a href="${to(PATHS[i].path)}">${n}</a><span aria-hidden="true">/</span>`)).join('')}</nav><div class="head${pic ? '' : ' solo'}"><div><h1>${p.h1}</h1><p>${p.lead}</p>${p.kind === 'practice' ? `<div class="go">${wa(t(`Namaskaram, please tell me about the next ${p.name} batch in Jaipur.`, `नमस्कार, कृपया जयपुर में ${p.name} के अगले बैच के बारे में बताएँ।`), t('Ask about the next batch', 'अगले बैच के बारे में पूछें'))}</div>` : ''}</div>${pic ? `<div class="art">${pic}</div>` : ''}</div>${body}${p.kind === 'article' ? `<p class="src" style="margin-top:2.500em">${t('Published by Sri Yoga, Jaipur.', 'प्रकाशक: श्री योग, जयपुर।')} ${u.updated} ${B.dateRange(p.updated, p.updated, L).replace(/^\S+, /, '')}.</p>` : ''}${p.related?.length ? `<section class="next"><h2>${u.related}</h2><ul>${p.related.map(i => `<li>${link(i, PATHS[i].name)}</li>`).join('')}</ul></section>` : ''}</div>`;

    const alt = ['en', 'hi'].map(l => `<link rel="alternate" hreflang="${l}" href="${urlOf(l, p.path)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${urlOf('en', p.path)}">`;
    const html = `<!DOCTYPE html>
<html lang="${L}"><head><meta charset="utf-8"><title>${esc(p.title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(p.desc)}">
${PREVIEW ? '<meta name="claude:search" content="Preview of a bilingual English and Hindi website for a Hatha Yoga studio in Jaipur. Visitors read about four practices, see sample batch dates and book on WhatsApp. Calm stone, umber and olive colours with an arched window illustration.">\n' : ''}${noidx ? '<meta name="robots" content="noindex,follow">' : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"><link rel="canonical" href="${url}">${alt}`}
<meta property="og:type" content="${p.kind === 'article' ? 'article' : 'website'}"><meta property="og:site_name" content="Sri Yoga"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og-${L}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${L}_IN"><meta property="og:locale:alternate" content="${oth}_IN"><meta name="twitter:card" content="summary_large_image">
${home && cfg.googleVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">` : ''}${home && cfg.bingVerification ? `<meta name="msvalidate.01" content="${esc(cfg.bingVerification)}">` : ''}<meta name="theme-color" content="#FBF8F2">
<link rel="icon" href="${up()}favicon.svg" type="image/svg+xml"><link rel="icon" href="${up()}icon-48.png" sizes="48x48"><link rel="apple-touch-icon" href="${up()}apple-touch-icon.png"><link rel="manifest" href="${up()}site.webmanifest">
<link rel="preload" href="${up()}fonts/${L === 'hi' ? 'anek-devanagari' : 'anek-latin'}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up()}style.css?v=${ver('src/style.css')}">
${ld(g)}${cfg.ga4Id && !PREVIEW ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(cfg.ga4Id)}"></script><script>window.dataLayer=[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date);gtag('config','${esc(cfg.ga4Id)}');addEventListener('click',e=>{const a=e.target.closest('a');if(a&&/wa\\.me|^tel:/.test(a.href))gtag('event','contact',{method:a.href.startsWith('tel')?'call':'whatsapp'})})</script>` : ''}</head>
<body data-phone="${cfg.phone}"${SHEET && !PREVIEW ? ` data-sheet="${esc(SHEET)}"` : ''}><a class="skip" href="#main">${u.skip}</a>
<header class="top"><div class="in"><a class="logo" href="${to('')}">${A.mark()}<div><b>${u.brand}</b><span>${u.place}</span></div></a><nav class="main" aria-label="${u.menu}">${nav}</nav><a class="lang" lang="${oth}" hreflang="${oth}" href="${to(p.path, oth)}">${L === 'hi' ? 'English' : 'हिन्दी'}</a>${wa(u.hello, u.wa)}<details class="m"><summary>${u.menu}</summary><nav aria-label="${u.menu}">${nav}</nav></details></div></header>
<main id="main">${main}</main>
<footer class="end"><div class="in"><div class="grid"><div><a class="logo" href="${to('')}">${A.mark({ arch: '#FBF1E4', body: '#7A361C' })}<div><b>${u.brand}</b><span>${u.place}</span></div></a><p>${u.foot}</p></div><div><h2>${PATHS.practices.name}</h2><ul>${ids.map(i => `<li>${link(i, B.PRACTICES[i][L])}</li>`).join('')}</ul></div><div><h2>${t('More', 'और')}</h2><ul>${['batches', 'visitors', 'corporate', 'workshops', 'yogaday', 'guides', 'faq', 'about'].map(i => `<li>${link(i, PATHS[i].name)}</li>`).join('')}</ul></div><div><h2>${t('Contact', 'संपर्क')}</h2><p>${u.address}</p><ul><li><a href="tel:+${cfg.phone}">${cfg.phoneDisplay}</a></li><li><a href="${esc(cfg.mapsUrl)}">${u.directions}</a></li><li><a href="${esc(cfg.instagram)}" rel="me">Instagram</a></li><li><a href="${esc(cfg.facebook)}" rel="me">Facebook</a></li></ul></div></div><div class="small"><p>${u.health}</p><p>${u.indep}</p></div></div></footer>
<div class="dock"><a href="tel:+${cfg.phone}">${ICON.tel}${u.call}</a><a class="w" href="${esc(B.waLink(cfg.phone, u.hello))}">${ICON.wa}${u.wa}</a><a href="${to('batches')}">${ICON.cal}${u.nav[1][1]}</a></div>
<script type="module" src="${up()}js/site.mjs?v=${ver('src/site.mjs')}"></script></body></html>`;
    const f = path.join(OUT, dirOf(L, p.path), 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
    built.push({ L, path: p.path, url, noindex: noidx, kind: p.kind, updated: ['home', 'batches', 'practice', 'batch'].includes(p.kind) && state.changed > (p.updated || '2026-12-24') ? state.changed : p.updated || '2026-12-24' });
  }
}
function qa(r) { const s = v => v.replace(/<[^>]+>/g, ''); return r.map(([q, a]) => ({ '@type': 'Question', name: s(q), acceptedAnswer: { '@type': 'Answer', text: s(a) } })); }
function stub() { const e = () => ''; return Object.fromEntries(['wa', 'sheetCheck', 'photo', 'video', 'batches', 'practices', 'compare', 'table', 'steps', 'checks', 'plain', 'facts', 'faq', 'cta', 'form', 'visit', 'testimonials', 'facebook', 'guideList'].map(k => [k, e])); }

// 4. Write everything
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(at('src/assets'), OUT, { recursive: true, filter: s => !/OFL\.txt$|README/.test(s) }); fs.copyFileSync(at('src/style.css'), path.join(OUT, 'style.css'));
if (fs.existsSync(at('social-plan'))) fs.cpSync(at('social-plan'), path.join(OUT, 'social-plan'), { recursive: true }); // private-by-link Facebook plan, kept out of menus, sitemap and search
fs.mkdirSync(path.join(OUT, 'js')); for (const [a, b] of [['src/site.mjs', 'site.mjs'], ['src/lib/batches.mjs', 'batches.mjs']]) fs.copyFileSync(at(a), path.join(OUT, 'js', b));
renderLang('en'); renderLang('hi');
const live = built.filter(p => !p.noindex);
if (!PREVIEW) {
  if (live.length) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${live.map(p => `<url><loc>${p.url}</loc><lastmod>${p.updated}</lastmod>${['en', 'hi'].map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(l, p.path)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', p.path)}"/></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n${live.length ? `\nSitemap: ${SITE}/sitemap.xml\n` : ''}`);
  fs.writeFileSync(path.join(OUT, cfg.indexNowKey + '.txt'), cfg.indexNowKey); fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  if (cfg.customDomain) fs.writeFileSync(path.join(OUT, 'CNAME'), cfg.customDomain);
  const h = fs.readFileSync(path.join(OUT, 'contact/index.html'), 'utf8');
  fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Page not found | Sri Yoga</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="stylesheet" href="${SITE}/style.css"></head><body><main class="in page"><div style="width:72px;margin-bottom:24px">${A.mark()}</div><h1>This page is not here</h1><p>The link may be old, or a batch may have ended.<br><span lang="hi">यह पेज नहीं मिला। हो सकता है लिंक पुराना हो या बैच पूरा हो चुका हो।</span></p><div class="go"><a class="btn" href="${SITE}/">Go to Sri Yoga</a><a class="btn line" href="${SITE}/batches/">See batches</a></div></main></body></html>`);
}
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: 'Sri Yoga', short_name: 'Sri Yoga', start_url: './', display: 'browser', background_color: '#FBF8F2', theme_color: '#FBF8F2', icons: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }));
console.log(`Built ${built.length} pages (${live.length} for search engines), ${batches.length} upcoming batches, ${past.length} ended.`);
