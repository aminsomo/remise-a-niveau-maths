// Chapitre 12 de physique-chimie 1re : « Ondes électromagnétiques » (physique-1re/ondes-electromagnetiques.js).
// Chaque réponse est recalculée à partir de l'énoncé, chaque figure SVG relue (position des domaines, des raies,
// maximum des courbes de Wien), chaque nombre écrit dans les exemples de la page recalculé.
// Lancer : node --test tests/js/chapitre-ondes-electromagnetiques.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../../assets/core.js');
const Bank = require('../../physique-1re/ondes-electromagnetiques.js');

const CEL = 3.00e8, B = 2.90e-3;
const HTML = fs.readFileSync(path.join(__dirname, '..', '..', 'physique-1re', 'ondes-electromagnetiques.html'), 'utf8');

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const UNIT = {
  pm: 1e-12, nm: 1e-9, '\\mu m': 1e-6, 'µm': 1e-6, mm: 1e-3, cm: 1e-2, m: 1, Hz: 1, MHz: 1e6, GHz: 1e9,
  mW: 1e-3, W: 1, kW: 1e3, s: 1, K: 1, A: 1, V: 1, 'W\\cdot m^{-2}': 1
};
const NUM = '((?:[\\d{},]|\\\\,|\\\\times 10\\^\\{-?\\d+\\})+)';
/** Nombre écrit par texNum : « 5{,}64\times 10^{14} », « 1\,755 ». */
function texToNum(s) {
  const m = /^(.*?)(?:\\times 10\^\{(-?\d+)\})?$/.exec(s.trim());
  const mant = Number(m[1].replace(/\{,\}/g, '.').replace(/\\,/g, '').trim());
  return m[2] ? mant * Math.pow(10, Number(m[2])) : mant;
}
/** Valeur SI qui suit « \macro = » dans l'énoncé (nombre + unité \mathrm{…}). */
function grab(html, macro) {
  const re = new RegExp(macro.replace(/[\\{}]/g, (c) => '\\' + c) + ' = ' + NUM + '\\\\ \\\\mathrm\\{((?:[^{}]|\\{[^{}]*\\})*)\\}');
  const m = re.exec(html);
  assert.ok(m, `« ${macro} » introuvable dans ${html}`);
  assert.ok(m[2] in UNIT, `unité inconnue ${m[2]}`);
  return texToNum(m[1]) * UNIT[m[2]];
}
function dims(html) {
  const m = new RegExp(NUM + '\\\\ \\\\mathrm\\{mm\\}\\\\times ' + NUM + '\\\\ \\\\mathrm\\{mm\\}').exec(html);
  assert.ok(m, `dimensions introuvables dans ${html}`);
  return texToNum(m[1]) * texToNum(m[2]) * 1e-6;
}
function irr(html) {
  const m = new RegExp(NUM + '\\\\ \\\\mathrm\\{W\\\\cdot m\\^\\{-2\\}\\}').exec(html);
  assert.ok(m, `irradiance introuvable dans ${html}`);
  return texToNum(m[1]);
}
const disque = (d) => Math.PI * Math.pow(d / 2, 2);
const SOLVE = {
  frequence: (h) => CEL / grab(h, '\\Qlambda'),
  longueur: (h, q) => CEL / grab(h, '\\Qnu') / UNIT[q.unit],
  wienLambda: (h, q) => {
    const th = /\\q\{T\}\{\\theta\} = ((?:[\d{},]|\\,)+)/.exec(h);
    const T = th ? texToNum(th[1]) + 273 : grab(h, '\\QT');
    return B / T / UNIT[q.unit];
  },
  wienT: (h) => B / grab(h, '\\Qlmax'),
  irradiance: (h) => grab(h, '\\QP') / disque(grab(h, '\\Qdist')),
  puissance: (h) => (h.includes('\\QPlum') ? irr(h) * dims(h) : grab(h, '\\QIr') * disque(grab(h, '\\Qdist'))),
  energie: (h) => grab(h, '\\QP') * grab(h, '\\Qt'),
  rendement: (h) => grab(h, '\\Qu') * grab(h, '\\QI') / (irr(h) * dims(h)) * 100
};

test('chaque type de question : texte propre, solution, réponse recalculée depuis l’énoncé', () => {
  const bank = Bank.make(seeded(1));
  for (const [kind, gen] of Object.entries(bank.kinds)) {
    for (let i = 0; i < 150; i++) {
      const q = gen();
      for (const s of [q.html, q.solution]) {
        assert.ok(s, kind);
        assert.equal(s.split('\\(').length, s.split('\\)').length, `${kind} : \\( \\) déséquilibrés`);
        assert.doesNotMatch(s, /NaN|undefined|Infinity|\?\\/, kind);
        for (const f of s.matchAll(/\\\(([\s\S]*?)\\\)/g)) assert.ok(!f[1].includes('µ'), `${kind} : µ littéral dans ${f[1]}`);
      }
      assert.ok(q.ref && HTML.includes(`id="${q.ref}"`), `${kind} : carte « ${q.ref} » absente du cours`);
      if (q.choices) {
        assert.ok(q.choices[q.answer], kind);
        assert.equal(new Set(q.choices.map((c) => c.html)).size, q.choices.length, `${kind} : choix en double`);
        q.choices.forEach((c, j) => { if (j !== q.answer) assert.ok(c.why, `${kind} : distracteur sans explication`); });
        continue;
      }
      assert.ok(SOLVE[kind], `pas de solveur pour ${kind}`);
      const expected = SOLVE[kind](q.html, q);
      assert.ok(Math.abs(q.answer - expected) <= 1e-6 * Math.abs(expected), `${kind} : ${q.answer} ≠ ${expected} — ${q.html}`);
      const typed = String(Number(q.answer.toPrecision(3))).replace('.', ',');
      assert.ok(C.isCorrect(C.parseNum(typed), q.answer, q.tol), `${kind} : ${typed} refusé`);
      for (const t of q.traps) assert.ok(!C.isCorrect(t.value, q.answer, q.tol), `${kind} : piège confondu`);
    }
  }
});

test('QCM : la bonne réponse suit le cours (domaine de λ, corps le plus chaud)', () => {
  const bank = Bank.make(seeded(4));
  for (let i = 0; i < 300; i++) {
    const q = bank.kinds.domaine();
    const right = q.choices[q.answer].html;
    if (q.type === 'Domaine d’une onde') {
      const d = Bank.domaine(grab(q.html, '\\Qlambda'));
      assert.equal(right, d.n, q.html);
    }
    const c = bank.kinds.wienCompare();
    if (c.type === 'Loi de Wien : comparer') {
      const lA = grab(c.html.replace('\\Qlmax_A', '\\QlA'), '\\QlA'), lB = grab(c.html.replace('\\Qlmax_B', '\\QlB'), '\\QlB');
      assert.equal(c.choices[c.answer].html, 'Le corps ' + (lA < lB ? 'A' : 'B'), c.html);
    }
  }
  // la notation scientifique d'un élève est acceptée
  assert.ok(C.isCorrect(C.parseNum('5,64.10^14'), CEL / 532e-9));
  assert.ok(C.isCorrect(C.parseNum('5,64e14'), CEL / 532e-9));
});

test('domaines : bornes contiguës, couleurs du visible', () => {
  const D = Bank.DOMAINES;
  for (let i = 1; i < D.length; i++) assert.equal(D[i].min, D[i - 1].max);
  assert.equal(Bank.domaine(532e-9).id, 'vis');
  assert.equal(Bank.domaine(810e-9).id, 'IR');
  assert.equal(Bank.domaine(365e-9).id, 'UV');
  assert.equal(Bank.domaine(0.122).id, 'mo');
  assert.equal(Bank.domaine(3).id, 'radio');
  assert.equal(Bank.couleur(532), 'vert');
  assert.equal(Bank.couleur(650), 'rouge');
  assert.equal(Bank.couleur(450), 'bleu');
  assert.equal(Bank.couleur(850), null);
  assert.equal(Bank.lmaxNm(5800).toFixed(0), '500');
});

test('évaluation : EXAM_QUESTIONS questions, 20 points', () => {
  for (let s = 2; s < 30; s++) {
    const copy = Bank.make(seeded(s)).exam();
    assert.equal(copy.length, Bank.EXAM_QUESTIONS);
    assert.equal(copy.reduce((t, q) => t + q.points, 0), 20);
  }
});

test('entraînement : jamais deux fois le même type de suite, tous les types tirés', () => {
  const bank = Bank.make(seeded(3));
  let last = null; const seen = new Set();
  for (let i = 0; i < 400; i++) { const q = bank.training(); assert.notEqual(q.kind, last); last = q.kind; seen.add(q.kind); }
  assert.equal(seen.size, Object.keys(bank.kinds).length);
});

/* ---------- figures : on relit les dessins ---------- */
function attr(svg, name) { return Number(new RegExp(name + '="([^"]+)"').exec(svg)[1]); }
function frameOf(svg) {
  const xmin = attr(svg, 'data-xmin'), xmax = attr(svg, 'data-xmax'), L = attr(svg, 'data-left'), R = attr(svg, 'data-right');
  return { nm: (px) => xmin + (px - L) / (R - L) * (xmax - xmin), top: attr(svg, 'data-top'), bottom: attr(svg, 'data-bottom') };
}
function points(d) { return [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]); }

test('figures : viewBox au plus 460 de large, aucune valeur manquante', () => {
  for (const [name, f] of Object.entries(Bank.FIG)) {
    const svg = f();
    const vb = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
    assert.ok(vb && Number(vb[1]) <= 460, name);
    assert.doesNotMatch(svg, /NaN|undefined/, name);
    assert.match(svg, /aria-label="[^"]{20,}"/, name);
  }
});

test('figure du spectre : chaque domaine à sa place sur l’échelle logarithmique', () => {
  const svg = Bank.FIG.spectre(), e0 = attr(svg, 'data-e0'), e1 = attr(svg, 'data-e1'), x0 = attr(svg, 'data-x0'), x1 = attr(svg, 'data-x1');
  const X = (lm) => x0 + (Math.log10(lm) - e0) / (e1 - e0) * (x1 - x0);
  const rects = [...svg.matchAll(/data-dom="(\w+)" data-from="([^"]+)" data-to="([^"]+)" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)];
  assert.equal(rects.length, 7);
  for (const r of rects) {
    const d = Bank.DOMAINES.find((x) => x.id === r[1]);
    assert.equal(Number(r[2]), d.min); assert.equal(Number(r[3]), d.max);
    const from = Math.max(d.min, 10 ** e0), to = Math.min(d.max, 10 ** e1);
    assert.ok(Math.abs(Number(r[4]) - X(from)) < 0.2, r[1]);
    assert.ok(Math.abs(Number(r[4]) + Number(r[5]) - X(to)) < 0.3, r[1]);
  }
  for (const lab of ['γ', 'X', 'UV', 'IR', 'micro-ondes', 'radio', '1 nm', '1 µm', '1 mm', '1 m', 'λ augmente', 'ν augmente']) assert.ok(svg.includes('>' + lab + '<'), lab);
});

test('courbes de Wien : le maximum dessiné est à λmax = B / T', () => {
  const cases = { wienCours: { 6000: 483, 3000: 967 }, wienEx: { 4000: 725, 3000: 967 }, wienExSol: { 4000: 725, 3000: 967 } };
  for (const [name, expected] of Object.entries(cases)) {
    const svg = Bank.FIG[name](), F = frameOf(svg);
    const curves = [...svg.matchAll(/<path data-T="(\d+)" data-k="([\d.]+)" d="([^"]+)"/g)];
    assert.equal(curves.length, 2, name);
    for (const c of curves) {
      const T = Number(c[1]), pts = points(c[3]);
      const top = pts.reduce((a, p) => (p[1] < a[1] ? p : a));
      const lm = F.nm(top[0]);
      assert.ok(Math.abs(lm - B / T * 1e9) / (B / T * 1e9) < 0.015, `${name} ${T} K : ${lm} nm`);
      assert.ok(Math.abs(lm - expected[T]) / expected[T] < 0.015, `${name} ${T} K`);
      // hauteur relative du maximum = k
      const k = Number(c[2]), h = (F.bottom - top[1]) / (F.bottom - F.top);
      assert.ok(Math.abs(h - k) < 0.01, `${name} ${T} K : hauteur ${h} ≠ ${k}`);
    }
  }
  // cours : 3 000 K agrandie 10 fois, sur un rapport réel de (1/2)⁵
  assert.match(Bank.FIG.wienCours(), /data-T="3000" data-k="0.3125"/);
  // solution : les pointillés de λmax sont à B / T
  const sol = Bank.FIG.wienExSol(), F = frameOf(sol);
  const marks = [...sol.matchAll(/data-lmax="([\d.]+)" d="M([\d.]+) /g)];
  assert.equal(marks.length, 2);
  for (const mk of marks) assert.ok(Math.abs(F.nm(Number(mk[2])) - Number(mk[1])) < 3, mk[1]);
  assert.deepEqual(marks.map((mk) => Math.round(Number(mk[1]))), [725, 967]);
  // la planche de l'énoncé ne donne pas la réponse
  assert.doesNotMatch(Bank.FIG.wienEx(), /data-lmax/);
});

test('spectres de raies : chaque raie est dessinée à sa longueur d’onde', () => {
  for (const [name, raies] of [['raiesCours', Bank.RAIES_COURS], ['fluo', Bank.FLUO]]) {
    const svg = Bank.FIG[name](), F = frameOf(svg);
    const drawn = [...svg.matchAll(/data-nm="(\d+)" data-h="([\d.]+)" d="M[\d.]+ [\d.]+L([\d.]+) ([\d.]+)L/g)];
    assert.equal(drawn.length, raies.length, name);
    drawn.forEach((r, i) => {
      assert.equal(Number(r[1]), raies[i][0]);
      assert.ok(Math.abs(F.nm(Number(r[3])) - raies[i][0]) < 1, `${name} ${r[1]} nm`);
      assert.ok(Math.abs((F.bottom - Number(r[4])) / (F.bottom - F.top) - raies[i][1]) < 0.01, `${name} hauteur`);
    });
  }
  // fluocompacte : les deux raies les plus hautes à 545 et 612 nm ; halogène et LED continus sur tout le visible
  const top2 = Bank.FLUO.slice().sort((a, b) => b[1] - a[1]).slice(0, 2).map((r) => r[0]).sort();
  assert.deepEqual(top2, [545, 612]);
  for (const s of [Bank.HALOGENE, Bank.LED]) { assert.equal(s[0][0], 400); assert.equal(s[s.length - 1][0], 800); s.forEach((p) => assert.ok(p[1] > 0)); }
  assert.equal(Bank.LED.reduce((a, p) => (p[1] > a[1] ? p : a))[0], 450);
  // bandes : raies du mercure et du laser vert
  const b = Bank.FIG.bandes();
  assert.deepEqual([...b.matchAll(/class="raie" data-nm="(\d+)"/g)].map((m) => Number(m[1])), [405, 436, 546, 577, 579, 532]);
});

test('couleur d’une longueur d’onde : rouge à 650 nm, verte à 532 nm, bleue à 450 nm, noire hors du visible', () => {
  const rgb = (nm) => Bank.wlRGB(nm).match(/\d+/g).map(Number);
  let [r, g, b] = rgb(650); assert.ok(r > 200 && g < 60 && b === 0);
  [r, g, b] = rgb(532); assert.ok(g > 200 && r < 160 && b === 0);
  [r, g, b] = rgb(450); assert.ok(b > 200 && r === 0);
  assert.equal(Bank.wlRGB(300), 'rgb(0,0,0)');
});

/* ---------- les nombres écrits dans les exemples de la page ---------- */
test('exemples de la page : chaque résultat recalculé', () => {
  const S = (d) => disque(d);
  const R = [
    // cours
    [CEL / 532e-9, '5{,}64\\times 10^{14}'], [B / 6000, '4{,}83\\times 10^{-7}'], [B / 3000 * 1e9, '967\\ \\mathrm{nm}'], [0.200 * 2, '0{,}400\\ \\mathrm{J}'],
    // exercice 2
    [B / 7.25e-7, '4{,}00\\times 10^{3}\\ \\mathrm{K}'], [B / 9.67e-7, '3{,}00\\times 10^{3}'], [Math.pow(4 / 3, 5), '4{,}2'],
    // exercice 3
    [CEL / 810e-9, '3{,}70\\times 10^{14}'], [S(3e-3), '7{,}07\\times 10^{-6}'], [0.010 / S(3e-3), '1{,}41\\times 10^{3}'], [0.010 * 20, '0{,}20\\ \\mathrm{J}'],
    // exercice 4
    [CEL / 10.6e-6, '2{,}83\\times 10^{13}'], [S(2e-3), '3{,}14\\times 10^{-6}'], [3.4e10 * S(2e-3), '1{,}1\\times 10^{5}'],
    // exercice 5 (panneaux)
    [20 * 3.0, '60\\ \\mathrm{W}'], [0.620 * 0.535, '0{,}332\\ \\mathrm{m^2}'], [1000 * 0.620 * 0.535, '332\\ \\mathrm{W}'],
    [60 / (1000 * 0.620 * 0.535), '0{,}181'], [0.5 * 8000, '4\\,000\\ \\mathrm{kWh}'], [60 * 1000 / 1000, '60\\ \\mathrm{kWh}'], [4000 / 60, '66{,}7'],
    // exercice d'application
    [0.200 / S(2e-3), '6{,}37\\times 10^{4}'],
    // nouveaux exercices
    [CEL / 2.45e9, '0{,}122\\ \\mathrm{m}'], [CEL / 5e9, '0{,}0600\\ \\mathrm{m}'],
    [B / 3500, '8{,}29\\times 10^{-7}'], [B / 12000, '2{,}42\\times 10^{-7}'], [B / 5800 * 1e9, '500\\ \\mathrm{nm}'],
    [S(0.2e-3), '3{,}14\\times 10^{-8}'], [2000 / S(0.2e-3), '6{,}37\\times 10^{10}'], [2000 / S(0.2e-3) / 1e4, '6{,}37\\times 10^{6}'], [2000 * 3.0, '6{,}0\\times 10^{3}\\ \\mathrm{J}'],
    [18 * 5.5, '99\\ \\mathrm{W}'], [1.2 * 0.54, '0{,}648\\ \\mathrm{m^2}'], [99 / 648, '0{,}153'], [99 * 5, '495\\ \\mathrm{Wh}'], [1200 / 495, '2{,}42'],
    [CEL / 650e-9, '4{,}62\\times 10^{14}'], [S(1e-3), '7{,}85\\times 10^{-7}'], [1e-3 / S(1e-3), '1{,}27\\times 10^{3}'], [1e-3 * 0.25, '2{,}5\\times 10^{-4}']
  ];
  for (const [value, tex] of R) {
    assert.ok(HTML.includes(tex), `« ${tex} » absent de la page`);
    const shown = texToNum(tex.replace(/\\ \\mathrm\{[^}]*\}$/, ''));
    const sig = tex.replace(/\\times.*$/, '').replace(/\\ \\mathrm.*$/, '').replace(/\{,\}|\\,/g, '').replace(/^0+/, '').length;
    assert.ok(Math.abs(shown - value) <= 0.51 * Math.pow(10, Math.floor(Math.log10(Math.abs(value))) - Math.max(sig, 2) + 1) + 1e-12 * Math.abs(value), `${tex} : ${value}`);
  }
  // pourcentages et classes cités en toutes lettres
  for (const s of ['18,1 %', '15,3 %', '67 panneaux', '3 panneaux', 'classe 4', '107 kW']) assert.ok(HTML.includes(s), s);
});
