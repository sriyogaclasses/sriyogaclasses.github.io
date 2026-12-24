// Artwork for the site, drawn as SVG so it stays sharp and light.
// Colours are shared with style.css.
export const C = { ink: '#2B2622', umber: '#7A361C', stone: '#F2E3CC', stone2: '#E0AF86', paper: '#FBF8F2', olive: '#55652F', sun: '#E3A23A', white: '#FFFFFF' };

const f = n => +n.toFixed(1);

// A cusped Jaipur window arch, centred in a w × h box. n = scallops on each side.
export function archPath(w, h, n = 3, spring = 0.42, x0 = 0, y0 = 0) {
  const s = h * spring, half = w / 2, pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push([half - half * Math.cos(a) * 0.91, s - s * 0.86 * Math.sin(a)]);
  }
  const r = (p, q) => f(Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.6);
  const X = x => f(x + x0), Y = y => f(y + y0);
  let d = `M${X(0)} ${Y(h)}L${X(0)} ${Y(s)}L${X(pts[0][0])} ${Y(s)}`;
  for (let i = 1; i <= n; i++) {
    const p = pts[i - 1], q = pts[i];
    if (i === n) d += `Q${X(half - w * 0.09)} ${Y(q[1] - 1)} ${X(half)} ${Y(0)}`;
    else d += `A${r(p, q)} ${r(p, q)} 0 0 1 ${X(q[0])} ${Y(q[1])}`;
  }
  for (let i = n - 1; i >= 0; i--) {
    const p = [w - pts[i + 1][0], pts[i + 1][1]], q = [w - pts[i][0], pts[i][1]];
    if (i === n - 1) d += `Q${X(half + w * 0.09)} ${Y(p[1] - 1)} ${X(q[0])} ${Y(q[1])}`;
    else d += `A${r(p, q)} ${r(p, q)} 0 0 1 ${X(q[0])} ${Y(q[1])}`;
  }
  return d + `L${X(w)} ${Y(s)}L${X(w)} ${Y(h)}Z`;
}

// Logo mark: a window arch; inside it a seated figure whose head is the rising sun
// and whose body is the hill it rises over.
export const SEAT = 'M50 55C61 55 66 62 69 74C71 84 78 91 87 96C93 100 91 109 83 109L17 109C9 109 7 100 13 96C22 91 29 84 31 74C34 62 39 55 50 55Z';
export const LOGO_ARCH = 'M5 120L5 56C5 38 15 28 28 28C30 15 44 13 50 0C56 13 70 15 72 28C85 28 95 38 95 56L95 120Z';
export const mark = ({ arch = C.umber, body = C.paper, sun = C.sun, size = '' } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"${size} aria-hidden="true"><path d="${LOGO_ARCH}" fill="${arch}"/><path d="${SEAT}" fill="${body}" transform="translate(5.5 6.5) scale(.89 .95)"/><circle class="logo-sun" cx="50" cy="43" r="12" fill="${sun}"/></svg>`;

const ridge = (y, pts, c, extra = '') => `<path d="M0 ${y}${pts}L560 700L0 700Z" fill="${c}"${extra}/>`;

// Hero picture: the view through a haveli window at sunrise, a teacher seated with his back to us.
export function hero(id = 'h') {
  const W = 560, H = 700, a = archPath(500, 640, 5, 0.45, 30, 30), wall = [];
  for (let x = 300; x < 545; x += 11) wall.push(`<rect x="${x}" y="${f(352 - (x - 300) * 0.16)}" width="6.5" height="9" rx="2"/>`);
  // Each bird starts where it is drawn, then crosses the sky and comes round again: [x, y, size, seconds to cross].
  const birds = [[137, 210, 1, 24], [181, 184, 0.78, 29], [429, 232, 0.84, 33]]
    .map(([x, y, z, t], i) => `<g class="fly" style="--a:${-x - 40}px;--b:${600 - x}px;--t:${t}s;--d:${f(-t * (x + 40) / 640)}s"><g class="bob" style="--t:${f(3.1 + i * 0.6)}s"><g transform="translate(${x} ${y}) scale(${z})" style="--t:${f(0.44 + i * 0.05)}s"><path class="wing l" d="M0 0Q-7-12-21-7"/><path class="wing r" d="M0 0Q7-12 21-7"/></g></g></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="scene" aria-hidden="true">
<defs><clipPath id="${id}c"><path d="${a}"/></clipPath>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7DDD9"/><stop offset=".5" stop-color="#F7DDAE"/></linearGradient>
<linearGradient id="${id}k" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F4EFE7"/><stop offset="1" stop-color="#F0D5BF"/></linearGradient></defs>
<path d="${archPath(560, 700, 5, 0.45)}" fill="#E0AF86"/><path d="${archPath(530, 670, 5, 0.45, 15, 15)}" fill="#C98A5E"/>
<g clip-path="url(#${id}c)"><rect width="560" height="700" fill="url(#${id}s)"/>
<g class="sunrise"><circle cx="280" cy="292" r="150" fill="#FBE3B4"/><circle cx="280" cy="292" r="108" fill="#E9A740"/></g>
<g fill="none" stroke="#7A4A30" stroke-width="3.1" stroke-linecap="round">${birds}</g>
${ridge(352, 'C70 322 120 340 180 352S290 366 340 350S470 300 560 316', '#DDB88C')}
<g fill="#C0906A">${wall.join('')}<path d="M294 366L560 318L560 332L294 382Z"/><path d="M430 340v-38q17-18 34 0v32zM447 292v-12" stroke="#C0906A" stroke-width="3"/><path d="M516 326v-30q12-13 24 0v26z"/></g>
${ridge(410, 'C90 372 160 392 230 412S400 440 560 384', '#B98552')}
${ridge(470, 'C120 436 200 452 290 466S470 470 560 440', '#6C7440')}
<path d="M0 560L560 560L560 700L0 700Z" fill="#E3C49C"/><path d="M0 560L560 560L560 576L0 576Z" fill="#F3DDBC"/>
<g stroke="#C9A273" stroke-width="2"><path d="M0 632L560 632M120 576L88 632M280 576L280 632M440 576L472 632M190 632L170 700M380 632L400 700"/></g>
<ellipse cx="292" cy="622" rx="186" ry="22" fill="#A97B4D" opacity=".55"/>
<path d="M118 606Q280 636 442 606L448 622Q280 654 112 622Z" fill="#55652F"/>
<!-- legs -->
<path d="M128 604C122 578 158 560 206 556L354 556C402 560 438 578 432 604C428 622 392 626 356 622L204 622C168 626 132 622 128 604Z" fill="#E7DFD2"/>
<path d="M280 556L354 556C402 560 438 578 432 604C428 622 392 626 356 622L280 622Z" fill="#CFC2AE"/>
<g class="breath"><!-- kurta -->
<path d="M280 392C312 392 338 402 352 424C368 452 376 508 380 560C384 596 372 612 346 614L214 614C188 612 176 596 180 560C184 508 192 452 208 424C222 402 248 392 280 392Z" fill="url(#${id}k)"/>
<g fill="none" stroke="#C6B8A2" stroke-width="3" stroke-linecap="round"><path d="M280 424C283 480 282 540 279 596"/><path d="M314 520C318 552 316 580 308 602"/><path d="M244 520C240 552 243 582 250 602"/></g>
<!-- arms -->
<path d="M214 418C190 438 172 492 158 548C152 566 144 578 150 588C160 598 176 590 184 574C204 536 222 492 226 452Z" fill="#FFFFFF"/>
<path d="M346 418C370 438 388 492 402 548C408 566 416 578 410 588C400 598 384 590 376 574C356 536 338 492 334 452Z" fill="#D2C6B3"/>
<ellipse cx="156" cy="588" rx="15" ry="11" fill="#9A6B4B"/><ellipse cx="405" cy="588" rx="15" ry="11" fill="#855A3E"/>
</g><g class="head-up"><!-- neck and head -->
<path d="M258 360L302 360L306 400Q280 414 254 400Z" fill="#8E6245"/><path d="M280 360L302 360L306 400Q294 408 280 408Z" fill="#7B5239"/>
<path d="M250 397Q280 416 310 397L314 408Q280 428 246 408Z" fill="#EDE6DA"/>
<ellipse cx="238" cy="332" rx="8" ry="13" fill="#9A6B4B"/><ellipse cx="322" cy="332" rx="8" ry="13" fill="#7B5239"/>
<path d="M280 270C312 270 325 294 323 324C321 352 306 376 280 376C254 376 239 352 237 324C235 294 248 270 280 270Z" fill="#332B26"/>
<path d="M262 278C246 290 243 312 247 334" fill="none" stroke="#5B4C41" stroke-width="5" stroke-linecap="round"/>
</g></g></svg>`;
}

// Practice pictures. Each one counts something true about the practice:
// 21 rays, 31 strokes, 36 postures, 5 elements.
export function practiceArt(kind) {
  const wrap = (bg, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="300" fill="${bg}"/>${s}</svg>`;
  let r = '';
  if (kind === 'surya-kriya') {
    for (let i = 0; i < 21; i++) { const a = Math.PI * 1.05 + (i / 20) * Math.PI * 0.9, c = Math.cos(a), s = Math.sin(a), l = i % 2 ? 104 : 124; r += `<line class="ray" style="--i:${i}" x1="${f(150 + c * 80)}" y1="${f(212 + s * 80)}" x2="${f(150 + c * l)}" y2="${f(212 + s * l)}"/>`; }
    return wrap('#F6DFB8', `<g stroke="#B0692F" stroke-width="5.5" stroke-linecap="round">${r}</g><circle class="disc" cx="150" cy="212" r="64" fill="${C.sun}"/><path d="M0 214C70 200 110 216 160 214S250 224 300 206L300 300L0 300Z" fill="${C.umber}"/>`);
  }
  if (kind === 'angamardana') {
    for (let i = 0; i < 31; i++) { const h = 50 + 96 * Math.abs(Math.sin(i * 0.314)) + 22 * Math.sin(i * 0.105) ** 2; r += `<rect class="bar" style="--i:${i}" x="${f(31 + i * 7.8)}" y="${f(158 - h / 2)}" width="4.4" height="${f(h)}" rx="2.2"${i === 15 ? ` fill="${C.sun}"` : ''}/>`; }
    return wrap(C.olive, `<g fill="#E9E3D6">${r}</g>`);
  }
  if (kind === 'yogasanas') {
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) r += `<g class="moon" style="--i:${x + y}"><path transform="translate(${60 + x * 36} ${72 + y * 36}) rotate(${(y * 6 + x) * 10})" d="M-12 0A12 12 0 0 1 12 0Z"/></g>`;
    return wrap(C.umber, `<g fill="${C.stone2}">${r}</g>`);
  }
  return wrap('#EBCFA8', `<path d="M0 268H300V300H0Z" fill="#C98A5E"/><g transform="translate(21 38) scale(.86)"><rect class="el" style="--i:0" x="104" y="188" width="92" height="80" fill="#8A5A3A"/><path class="el" style="--i:1" d="M104 146A46 42 0 0 0 196 146Z" fill="#3F7F83"/><path class="el" style="--i:2" d="M150 84L188 146L112 146Z" fill="#C4602B"/><circle class="el" style="--i:3" cx="150" cy="64" r="21" fill="#F1ECE3"/><path class="el" style="--i:4" d="M150 12C155 21 159 27 159 33A9 9 0 0 1 141 33C141 27 145 21 150 12Z" fill="${C.ink}"/></g>`);
}
