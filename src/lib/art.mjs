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

// Hero picture: the view through a haveli window at sunrise, a teacher seated facing us, eyes closed.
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
<!-- knees and thighs -->
<path d="M126 606C118 580 150 560 204 552L356 552C410 560 442 580 434 606C430 624 396 628 360 624L200 624C164 628 130 624 126 606Z" fill="#E9E1D4"/>
<path d="M280 552L356 552C410 560 442 580 434 606C430 624 396 628 360 624L280 624Z" fill="#D3C6B2"/>
<g class="breath"><!-- kurta -->
<path d="M280 392C314 392 340 402 354 424C369 452 374 500 377 548C379 580 366 592 340 594L220 594C194 592 181 580 183 548C186 500 191 452 206 424C220 402 246 392 280 392Z" fill="url(#${id}k)"/>
<g fill="none" stroke="#C9BBA5" stroke-width="3" stroke-linecap="round"><path d="M236 500C231 532 233 560 240 584"/><path d="M324 500C329 532 327 560 320 584"/></g>
<path d="M271 420L289 420L288 498Q280 504 272 498Z" fill="#F3EBDF" stroke="#CDBFA9" stroke-width="2"/><g fill="#A97B4D"><circle cx="280" cy="438" r="2.600"/><circle cx="280" cy="460" r="2.600"/><circle cx="280" cy="482" r="2.600"/></g>
<!-- arms -->
<path d="M212 418C188 438 170 490 154 542C148 560 142 572 148 582C158 592 176 586 184 570C204 534 222 492 226 452Z" fill="#FFFFFF"/>
<path d="M348 418C372 438 390 490 406 542C412 560 418 572 412 582C402 592 384 586 376 570C356 534 338 492 334 452Z" fill="#D8CCB9"/>
</g>
<!-- crossed shins and feet -->
<path d="M432 590C438 606 424 619 398 622C340 630 286 628 232 620C220 617 220 603 232 600C280 596 330 588 380 574C404 568 426 574 432 590Z" fill="#DDD1BE"/>
<path d="M240 600C222 598 196 600 184 608C174 616 180 628 196 629C214 630 232 627 246 622Z" fill="#855A3E"/>
<path d="M128 590C122 606 136 620 162 623C214 631 262 634 312 632C326 630 328 613 315 609C270 602 226 590 180 574C156 568 134 574 128 590Z" fill="#F7F1E8"/>
<path d="M314 609C327 613 326 629 312 632" fill="none" stroke="#D5C8B4" stroke-width="3" stroke-linecap="round"/>
<path d="M317 610C334 607 360 606 374 612C388 619 382 633 366 634C348 636 330 635 315 631C325 627 326 614 317 610Z" fill="#A87553"/>
<path d="M372 617q4 1 7 4M370 623q5 0 9 2" fill="none" stroke="#7B5239" stroke-width="2" stroke-linecap="round"/>
<!-- hands resting on the knees -->
<path d="M148 562C158 556 170 560 174 570C179 582 178 594 170 598C158 603 140 600 137 590C135 580 139 568 148 562Z" fill="#9A6B4B"/>
<path d="M147 585l-1 11M156 586l0 13M165 585l1 12" fill="none" stroke="#74492F" stroke-width="2" stroke-linecap="round"/>
<path d="M412 562C402 556 390 560 386 570C381 582 382 594 390 598C402 603 420 600 423 590C425 580 421 568 412 562Z" fill="#855A3E"/>
<path d="M413 585l1 11M404 586l0 13M395 585l-1 12" fill="none" stroke="#5F3B27" stroke-width="2" stroke-linecap="round"/>
<g class="head-up"><!-- neck -->
<path d="M259 356L301 356L305 398Q280 420 255 398Z" fill="#8E6245"/><path d="M259 368Q280 392 301 368L303 384Q280 402 257 384Z" fill="#74492F"/>
<path d="M250 394Q264 414 280 420Q296 414 310 394L317 405Q300 428 280 432Q260 428 243 405Z" fill="#F6F0E6" stroke="#D3C6B2" stroke-width="2"/>
<!-- head -->
<ellipse cx="238" cy="330" rx="8.500" ry="13" fill="#9A6B4B"/><ellipse cx="322" cy="330" rx="8.500" ry="13" fill="#7B5239"/>
<path d="M280 274C311 274 323 296 321 324C319 352 303 380 280 380C257 380 241 352 239 324C237 296 249 274 280 274Z" fill="#A87553"/>
<path d="M280 274C311 274 323 296 321 324C319 352 303 380 280 380C291 372 299 350 300 324C301 300 296 280 280 274Z" fill="#946445"/>
<path d="M237 322C229 284 246 261 281 261C315 261 331 284 323 322C320 308 315 299 304 293C288 300 264 300 251 294C243 301 239 310 237 322Z" fill="#332B26"/>
<path d="M256 274C264 269 274 267 284 268" fill="none" stroke="#5B4C41" stroke-width="5" stroke-linecap="round"/>
<g fill="none" stroke="#332B26" stroke-linecap="round"><path d="M252 316Q262 309 272 315M288 315Q298 309 308 316" stroke-width="3.400"/><path d="M253 328Q262 335 271 328M289 328Q298 335 307 328" stroke-width="2.800"/></g>
<path d="M280 328C279 337 275 342 276 346Q280 350 285 346" fill="none" stroke="#74492F" stroke-width="2.600" stroke-linecap="round"/>
<path d="M267 359Q280 368 293 359" fill="none" stroke="#6B3B28" stroke-width="3" stroke-linecap="round"/>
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
