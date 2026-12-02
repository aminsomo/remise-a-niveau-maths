// Banque de questions et figures du chapitre « Notion d'onde » (physique-1re/ondes.js).
// Lancer : node --test tests/js/chapitre-ondes.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../../assets/core.js');
const Bank = require('../../physique-1re/ondes.js');

const ROOT = path.join(__dirname, '..', '..');
const PAGE = fs.readFileSync(path.join(ROOT, 'physique-1re', 'ondes.html'), 'utf8');
const APP = fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8');
const CSS = fs.readFileSync(path.join(ROOT, 'assets', 'style.css'), 'utf8');
const F = Bank.FIG;

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MACROS = new Set([...APP.matchAll(/'\\\\(Q[A-Za-z]*)':/g)].map((m) => '\\' + m[1]));
const near = (a, b, rel = 0.006) => Math.abs(a - b) <= rel * Math.abs(b) + 1e-12;
const plain = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '[dessin]').replace(/<[^>]+>/g, ' ');

function texts(q) {
  const out = [q.html, q.solution || '', q.ask || ''];
  (q.traps || []).forEach((t) => out.push(t.msg));
  (q.choices || []).forEach((c) => { out.push(c.html); if (c.why) out.push(c.why); });
  return out;
}
function checkText(s, where) {
  assert.equal(s.split('\\(').length, s.split('\\)').length, `\\( \\) déséquilibrés : ${where}`);
  assert.doesNotMatch(s, /NaN|undefined|Infinity|\[object|\bnull\b/, where);
  for (const mac of s.match(/\\Q[A-Za-z]+/g) || []) assert.ok(MACROS.has(mac), `macro inconnue ${mac} : ${where}`);
  let depth = 0;
  for (const ch of s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\\[{}]/g, '')) { if (ch === '{') depth++; if (ch === '}') depth--; assert.ok(depth >= 0, `accolades : ${where}`); }
  assert.equal(depth, 0, `accolades déséquilibrées : ${where}`);
}

/* ---------- relire les valeurs d'un énoncé ---------- */
const NUM = '(-?(?:[\\d{},]|\\\\,)+(?:\\\\times 10\\^\\{-?\\d+\\})?)';
function texVal(s) {
  const m = /^(.*?)(?:\\times 10\^\{(-?\d+)\})?$/.exec(s);
  return Number(m[1].replace(/\{,\}/g, '.').replace(/\\,/g, '')) * (m[2] ? Math.pow(10, +m[2]) : 1);
}
const UNITS = { 's': 1, 'ms': 1e-3, '\\mu\\mathrm{s}': 1e-6, 'Hz': 1, 'kHz': 1e3, 'MHz': 1e6, 'm': 1, 'cm': 1e-2, 'mm': 1e-3, 'km': 1e3, 'm\\cdot s^{-1}': 1 };
/** Valeur SI de « \Qxxx = nombre\ unité » (la première occurrence). */
function grab(html, mac) {
  const re = new RegExp('\\\\' + mac + ' = ' + NUM + '\\\\ (?:\\\\mathrm\\{((?:[^{}]|\\{[^}]*\\})*)\\}|(\\\\mu\\\\mathrm\\{s\\}))');
  const m = re.exec(html);
  assert.ok(m, `« \\${mac} = … » introuvable dans « ${plain(html).slice(0, 240)} »`);
  const unit = m[3] ? '\\mu\\mathrm{s}' : m[2];
  assert.ok(unit in UNITS, `unité inconnue ${unit}`);
  return texVal(m[1]) * UNITS[unit];
}
const UNIT_TXT = { 's': 1, 'ms': 1e-3, 'µs': 1e-6, 'Hz': 1, 'm': 1, 'cm': 1e-2, 'mm': 1e-3, 'km': 1e3, 'm·s⁻¹': 1, '': 1 };

/* ---------- relire un graphique SVG ---------- */
function ticks(svg) {
  const t = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+" text-anchor="middle" class="tk" data-v="([^"]+)">/g)].map((m) => [+m[1], Number(m[2].replace(',', '.'))]);
  assert.ok(t.length >= 2, 'graduations');
  const [a, b] = t, k = (b[1] - a[1]) / (b[0] - a[0]);
  return (px) => a[1] + (px - a[0]) * k;
}
function curve(svg, id) {
  const m = new RegExp('data-curve="' + id + '"><path d="([^"]+)"').exec(svg);
  assert.ok(m, 'courbe ' + id);
  return [...m[1].matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((p) => [+p[1], +p[2]]);
}
/** Abscisses (en unités du graphique) des maximums de la courbe (y SVG minimal). */
function crests(svg, id = 'y') {
  const X = ticks(svg), pts = curve(svg, id), ymin = Math.min(...pts.map((p) => p[1])), out = [];
  let run = [];
  pts.forEach((p) => { if (p[1] <= ymin + 0.6) run.push(p[0]); else if (run.length) { out.push(run.reduce((s, x) => s + x, 0) / run.length); run = []; } });
  if (run.length) out.push(run.reduce((s, x) => s + x, 0) / run.length);
  return out.map(X);
}
/** Début de l'impulsion (premier point qui quitte la ligne de base). */
function pulseStart(svg, id) {
  const X = ticks(svg), pts = curve(svg, id), base = pts[0][1];
  const i = pts.findIndex((p) => p[1] < base - 0.5);
  return X(pts[i - 1][0]);
}
function spacing(xs) { return (xs[xs.length - 1] - xs[0]) / (xs.length - 1); }

/* ---------- textes des figures dans le cadre, sans chevauchement (ordinateur et téléphone) ---------- */
const SIZE = { desk: { text: 14, tk: 12.5, ax: 13.5, cap: 13.5, lab: 14, dim: 16 }, phone: { text: 17, tk: 16, ax: 16.5, cap: 16.5, lab: 17, dim: 18 } };
function checkFigure(svg, where) {
  const [, W, H] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number);
  for (const mode of ['desk', 'phone']) {
    const boxes = [];
    const ressort = /class="fig ressort"/.test(svg);
    for (const m of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"(?: text-anchor="(\w+)")?(?: class="(\w+)")?[^>]*>([^<]*)<\/text>/g)) {
      const [, x, y, anchor, cls, s] = m, inDim = svg.slice(0, m.index).lastIndexOf('class="dim"') > svg.slice(0, m.index).lastIndexOf('</g>');
      if (!s) continue;
      // ressorts : 15 px sur ordinateur, 18 px sur téléphone (style.css)
      const size = inDim ? SIZE[mode].dim : ressort ? (mode === 'phone' ? 18 : 15) : (SIZE[mode][cls] || SIZE[mode].text);
      const w = s.length * size * 0.56, x0 = anchor === 'middle' ? +x - w / 2 : anchor === 'end' ? +x - w : +x;
      const box = { x0, x1: x0 + w, y0: +y - size * 0.75, y1: +y + size * 0.2, s };
      assert.ok(box.x0 >= -0.5 && box.x1 <= W + 0.5 && box.y0 >= -0.5 && box.y1 <= H + 0.5, `${where} (${mode}) : « ${s} » sort du cadre`);
      for (const b of boxes) assert.ok(box.x1 <= b.x0 || box.x0 >= b.x1 || box.y1 <= b.y0 || box.y0 >= b.y1, `${where} (${mode}) : « ${s} » chevauche « ${b.s} »`);
      boxes.push(box);
    }
  }
}

test('les macros et les couleurs du chapitre existent (app.js, style.css, deux thèmes)', () => {
  for (const mac of ['\\Qlambda', '\\Qcel', '\\Qdist', '\\QTp', '\\Qf', '\\Qt']) assert.ok(MACROS.has(mac), mac);
  for (const v of ['onde', 'sigB', 'lambda', 'dist', 'cel']) {
    assert.equal((CSS.match(new RegExp('--q-' + v + ': #[0-9a-f]{6}', 'g')) || []).length, 2, `--q-${v} dans les deux thèmes`);
    assert.match(CSS, new RegExp('\\.q-' + v + ' \\{ color: var\\(--q-' + v + '\\); \\}'));
  }
});

test('chaque type de question : texte propre, solution, réponse finie, arrondi à 3 chiffres accepté, pièges distincts', () => {
  const bank = Bank.make(seeded(7));
  for (const [kind, gen] of Object.entries(bank.kinds)) {
    for (let i = 0; i < 300; i++) {
      const q = gen();
      texts(q).forEach((s, j) => checkText(s, `${kind} #${i}.${j}`));
      assert.ok(q.solution && q.type && q.ref, kind);
      assert.match(PAGE, new RegExp('id="' + q.ref + '"'), `${kind} : carte ${q.ref}`);
      if (q.choices) {
        assert.ok(q.choices[q.answer], kind);
        assert.equal(new Set(q.choices.map((c) => c.html)).size, q.choices.length, `${kind} : choix en double`);
        q.choices.forEach((c, j) => { if (j !== q.answer) assert.ok(c.why, `${kind} : distracteur sans explication`); });
        continue;
      }
      assert.ok(isFinite(q.answer) && q.answer > 0, `${kind} : ${q.answer}`);
      assert.ok(q.unit in UNIT_TXT, `${kind} : unité ${q.unit}`);
      const typed = String(Number(q.answer.toPrecision(3))).replace('.', ',');
      assert.ok(C.isCorrect(C.parseNum(typed), q.answer, q.tol), `${kind} : ${typed} refusé pour ${q.answer}`);
      for (const t of q.traps) {
        assert.ok(!C.isCorrect(t.value, q.answer, q.tol), `${kind} : piège ${t.value} confondu avec ${q.answer}`);
        assert.ok(C.matchTrap(t.value, q.traps, q.answer), `${kind} : piège non reconnu`);
      }
    }
  }
});

test('chaque réponse se recalcule à partir de l’énoncé (unités converties)', () => {
  const bank = Bank.make(seeded(11));
  const SOLVE = {
    periode(q) {
      if (/motifs/.test(q.type)) { const n = texVal(/n = ((?:[\d{},]|\\,)+)/.exec(q.html)[1]); return n / grab(q.html, 'Qt'); }
      if (/partir de la période/.test(q.type)) return 1 / grab(q.html, 'QTp');
      return 1 / grab(q.html, 'Qf') / UNIT_TXT[q.unit];
    },
    longueur(q) {
      const c = grab(q.html, 'Qcel'), f = /\\Qf = /.test(q.html) ? grab(q.html, 'Qf') : 1 / grab(q.html, 'QTp');
      return c / f / UNIT_TXT[q.unit];
    },
    celerite(q) { const f = /\\Qf = /.test(q.html) ? grab(q.html, 'Qf') : 1 / grab(q.html, 'QTp'); return grab(q.html, 'Qlambda') * f; },
    celDist(q) { return grab(q.html, 'Qdist') / grab(q.html, 'Qt'); },
    distance(q) { return grab(q.html, 'Qcel') * grab(q.html, 'Qt') / UNIT_TXT[q.unit]; },
    duree(q) { return grab(q.html, 'Qdist') / grab(q.html, 'Qcel') / UNIT_TXT[q.unit]; },
    milieu(q) { const c = [...q.html.matchAll(new RegExp('\\\\Qcel = ' + NUM, 'g'))].map((m) => texVal(m[1])); return c[1] / c[0]; },
    lecture(q) {
      const svg = /<svg[\s\S]*?<\/svg>/.exec(q.html)[0];
      if (q.figure.kind === 'spatial') {
        const lam = spacing(crests(svg));
        assert.ok(near(lam, q.figure.lambda, 0.01), `λ lu ${lam} ≠ ${q.figure.lambda}`);
        return /\\Qf = /.test(q.html) ? lam * grab(q.html, 'Qf') : lam;
      }
      if (q.figure.kind === 'temporal') {
        const T = spacing(crests(svg));
        assert.ok(near(T, q.figure.T, 0.01), `T lu ${T} ≠ ${q.figure.T}`);
        return 1 / (T * 1e-3);
      }
      const dt = pulseStart(svg, 'B') - pulseStart(svg, 'A');
      assert.ok(Math.abs(dt - q.figure.dt) < 0.05, `retard lu ${dt} ≠ ${q.figure.dt}`);
      return grab(q.html, 'Qdist') / (dt * 1e-3);
    }
  };
  for (const [kind, solve] of Object.entries(SOLVE)) {
    let n = 0;
    for (let i = 0; i < 300; i++) {
      const q = bank.kinds[kind]();
      if (q.choices) continue;
      n++;
      assert.ok(near(solve(q), q.answer, 0.006), `${kind} : recalculé ${solve(q)} ≠ ${q.answer} — ${plain(q.html)}`);
    }
    assert.ok(n > 20, `${kind} : trop peu de questions numériques`);
  }
});

test('valeurs réalistes : célérités du cours, fréquences et durées plausibles', () => {
  const bank = Bank.make(seeded(5));
  for (let i = 0; i < 300; i++) {
    const q = bank.kinds.longueur();
    const c = grab(q.html, 'Qcel');
    if (/air/.test(q.html)) assert.equal(c, 340);
    if (/dans l’eau/.test(q.html)) assert.equal(c, 1500);
    if (/tissus mous/.test(q.html)) assert.equal(c, 1540);
  }
  assert.deepEqual(Bank.MILIEUX.map((m) => m.c), [340, 1500, 1540, 3000]);
  assert.match(PAGE, /<td>Os<\/td><td>2 000 à 4 000<\/td>/);
});

test('les questions couvrent toutes les notions du cours', () => {
  const bank = Bank.make(seeded(3)), refs = new Set();
  for (let i = 0; i < 2000; i++) refs.add(bank.training().ref);
  for (const r of ['c-onde', 'c-types', 'c-long-trans', 'c-periode', 'c-lambda', 'c-celerite', 'c-milieu', 'c-retard']) assert.ok(refs.has(r), r);
});

test('évaluation : 8 questions, 20 points ; entraînement : jamais deux fois le même type de suite', () => {
  for (let s = 1; s < 30; s++) {
    const copy = Bank.make(seeded(s)).exam();
    assert.equal(copy.length, Bank.EXAM_QUESTIONS);
    assert.equal(copy.reduce((t, q) => t + q.points, 0), 20);
  }
  const bank = Bank.make(seeded(4));
  let last = null;
  for (let i = 0; i < 300; i++) { const q = bank.training(); assert.notEqual(q.kind, last); last = q.kind; }
});

test('figures : la longueur d’onde, la période et le retard se relisent sur le dessin', () => {
  for (const lam of [0.4, 0.6, 1, 1.6, 2]) {
    const svg = F.spatial({ lambda: lam, step: lam / 4, tick: lam / 2, x0: lam / 4 });
    assert.ok(near(spacing(crests(svg)), lam, 0.01), `λ = ${lam}`);
    // la flèche λ va d'une crête à la suivante
    const d = /class="dim"[^>]*data-x1="([^"]+)" data-x2="([^"]+)"/.exec(svg);
    assert.ok(near(Number(d[2].replace(',', '.')) - Number(d[1].replace(',', '.')), lam));
    assert.ok(near(crests(svg)[0], Number(d[1].replace(',', '.')), 0.02));
  }
  for (const T of [1, 2, 2.5, 5]) assert.ok(near(spacing(crests(F.temporal({ T, step: T / 4, tick: T / 2 }))), T, 0.01), `T = ${T}`);
  for (const dt of [2, 3, 5]) {
    const svg = F.retard({ t0: 1, dt, step: 1, tick: 1, width: 1 });
    assert.ok(Math.abs(pulseStart(svg, 'B') - pulseStart(svg, 'A') - dt) < 0.05, `Δt = ${dt}`);
  }
});

test('figures : textes dans le cadre et sans chevauchement, sur ordinateur et sur téléphone', () => {
  const figs = {
    longitudinale: F.longitudinale(), transversale: F.transversale(),
    spatial: F.spatial({ lambda: 1, step: 0.25, tick: 0.5, x0: 0.25 }), temporal: F.temporal({ T: 1, step: 0.25, tick: 0.5, x0: 0.25 }),
    retard: F.retard({ t0: 1, dt: 3, step: 1, tick: 1, width: 1, xmax: 7 }),
    ex3: F.temporal({ T: 2, step: 0.5, tick: 1, x0: 0.5, dim: false, unit: 'ms' })
  };
  for (const [k, svg] of Object.entries(figs)) checkFigure(svg, k);
  const bank = Bank.make(seeded(9));
  for (let i = 0; i < 200; i++) {
    const q = bank.kinds.lecture();
    checkFigure(/<svg[\s\S]*?<\/svg>/.exec(q.html)[0], `lecture ${q.type}`);
  }
  // ressorts : compressions et dilatations repérées, flèches de propagation à la couleur de l'onde
  assert.match(figs.longitudinale, />Compression</);
  assert.match(figs.longitudinale, />Dilatation</);
  for (const k of ['longitudinale', 'transversale']) assert.match(figs[k], /style="--c: var\(--q-onde\)"/);
});

test('figures des exercices : l’énoncé et le dessin donnent les mêmes valeurs', () => {
  const opts = (name) => {
    const m = new RegExp(name + ': function \\(\\) \\{ return F\\.(\\w+)\\((\\{[^}]*\\})').exec(PAGE);
    assert.ok(m, name);
    // eslint-disable-next-line no-new-func
    return { fn: m[1], o: Function('return ' + m[2].replace(/label: '[^']*'/, "label: ''"))() };
  };
  const e2 = opts('ex2'), e3 = opts('ex3'), e5 = opts('ex5');
  const c2 = crests(F[e2.fn](e2.o));
  assert.ok(near(c2[0], 0.1, 0.01) && near(c2[1], 0.5, 0.01) && near(c2[3], 1.3, 0.01), `crêtes ${c2}`);
  const c3 = crests(F[e3.fn](e3.o));
  assert.ok(near(c3[0], 0.5, 0.01) && near(c3[1], 2.5, 0.01), `maximums ${c3}`);
  const s5 = F[e5.fn](e5.o);
  assert.ok(Math.abs(pulseStart(s5, 'A') - 1) < 0.05 && Math.abs(pulseStart(s5, 'B') - 4) < 0.05);
});

test('exemples : chaque calcul écrit dans la page est juste', () => {
  // [valeur recalculée, valeur écrite, fragment de la page]
  const CHECKS = [
    [(1.30 - 0.10) / 3, 0.40, '\\dfrac{1{,}20}{3} = 0{,}40\\ \\mathrm{m}'],
    [1 / 25, 0.040, '\\dfrac{1}{25} = 0{,}040\\ \\mathrm{s}'],
    [0.40 / 0.040, 10, '\\dfrac{0{,}40}{0{,}040} = 10\\ \\mathrm{m\\cdot s^{-1}}'],
    [10 / 50, 0.20, '\\dfrac{10}{50} = 0{,}20\\ \\mathrm{m}'],
    [1 / 2.0e-3, 500, '\\dfrac{1}{2{,}0 \\times 10^{-3}} = 500\\ \\mathrm{Hz}'],
    [340 / 500, 0.68, '\\dfrac{340}{500} = 0{,}68\\ \\mathrm{m}'],
    [1500 / 500, 3.0, '\\dfrac{1\\,500}{500} = 3{,}0\\ \\mathrm{m}'],
    [340 * 6.0, 2040, '340 \\times 6{,}0 = 2\\,040\\ \\mathrm{m}'],
    [2040 / 3.00e8, 6.8e-6, '\\dfrac{2\\,040}{3{,}00 \\times 10^{8}} = 6{,}8 \\times 10^{-6}\\ \\mathrm{s}'],
    [340 * 3, 1020, '340 \\times 3 = 1\\,020\\ \\mathrm{m}'],
    [1.02 / 3.0e-3, 340, '\\dfrac{1{,}02}{3{,}0 \\times 10^{-3}} = 340\\ \\mathrm{m\\cdot s^{-1}}'],
    [1.02 / 1500, 6.8e-4, '\\dfrac{1{,}02}{1\\,500} = 6{,}8 \\times 10^{-4}\\ \\mathrm{s}'],
    [210000 / 6000, 35, '\\dfrac{210\\,000}{6\\,000} = 35\\ \\mathrm{s}'],
    [210000 / 3500, 60, '\\dfrac{210\\,000}{3\\,500} = 60\\ \\mathrm{s}'],
    [60 - 35, 25, '60 - 35 = 25\\ \\mathrm{s}'],
    [20 / (1 / 3500 - 1 / 6000), 168000, '\\Qdist = 168\\,000\\ \\mathrm{m} = 168\\ \\mathrm{km}'],
    [1 / 9.0, 0.11, '\\dfrac{1}{9{,}0} = 0{,}11\\ \\mathrm{Hz}'],
    [90 / 9.0, 10, '\\dfrac{90}{9{,}0} = 10\\ \\mathrm{m\\cdot s^{-1}}'],
    [36000 / 10, 3600, '\\dfrac{36\\,000}{10} = 3\\,600\\ \\mathrm{s}'],
    [1540 / 3.5e6, 4.4e-4, '\\dfrac{1\\,540}{3{,}5 \\times 10^{6}} = 4{,}4 \\times 10^{-4}\\ \\mathrm{m}'],
    [0.050 / 1540, 3.25e-5, '\\dfrac{0{,}050}{1\\,540} = 3{,}25 \\times 10^{-5}\\ \\mathrm{s}'],
    [3000 / 3.5e6, 8.6e-4, '\\dfrac{3\\,000}{3{,}5 \\times 10^{6}} = 8{,}6 \\times 10^{-4}\\ \\mathrm{m}']
  ];
  for (const [calc, shown, frag] of CHECKS) {
    assert.ok(PAGE.includes(frag), `absent de la page : ${frag}`);
    assert.ok(near(calc, shown, 0.03), `${frag} : ${calc} ≠ ${shown}`);
  }
  // 8 exercices, chacun avec sa solution
  assert.equal((PAGE.match(/class="box example" id="ex-\d"/g) || []).length, 8);
});
