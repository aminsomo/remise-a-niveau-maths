// Chapitre 11 « Ondes sonores » (physique-1re/ondes-sonores.js) : chaque réponse recalculée depuis l'énoncé,
// chaque nombre des exemples vérifié, figures relues (période d'un enregistrement, textes dans le cadre).
// Lancer : node --test tests/js/chapitre-ondes-sonores.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../../assets/core.js');
const Bank = require('../../physique-1re/ondes-sonores.js');

const ROOT = path.resolve(__dirname, '..', '..');
const HTML = fs.readFileSync(path.join(ROOT, 'physique-1re', 'ondes-sonores.html'), 'utf8');

function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Nombre écrit par texNum : 1\,500, 0{,}35, 3{,}2\times 10^{-4}. */
function texToNum(s) {
  const m = /^((?:[\d{},]|\\,)+)(?:\\times ?10\^\{(-?\d+)\})?$/.exec(s.trim());
  assert.ok(m, `nombre illisible : ${s}`);
  return Number(m[1].replace(/\{,\}/g, '.').replace(/\\,/g, '')) * (m[2] ? Math.pow(10, Number(m[2])) : 1);
}
const UNIT = { s: 1, ms: 1e-3, '\\mu s': 1e-6, m: 1, cm: 1e-2, 'm/s': 1, W: 1, 'W/m^2': 1, dB: 1, Hz: 1 };
/** Valeur SI qui suit « \Macro = » dans l'énoncé. */
function grab(html, macro) {
  const re = new RegExp('\\\\' + macro + ' = ((?:[\\d{},]|\\\\,)+(?:\\\\times ?10\\^\\{-?\\d+\\})?)\\\\ \\\\mathrm\\{([^}]+)\\}');
  const m = re.exec(html);
  assert.ok(m, `« \\${macro} » introuvable dans ${html}`);
  assert.ok(m[2] in UNIT, `unité inconnue ${m[2]}`);
  return texToNum(m[1]) * UNIT[m[2]];
}
const toUnit = (v, u) => v / UNIT[{ 'µs': '\\mu s' }[u] || u];

/* ---------- lecture d'un enregistrement SVG : graduations et tracé ---------- */
function readOscillo(svg) {
  const ticks = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" class="tk" text-anchor="middle">(\d+)<\/text>/g)].map((m) => ({ x: +m[1], t: +m[3] }));
  assert.ok(ticks.length >= 3, 'graduations du temps');
  const pxPerMs = (ticks[ticks.length - 1].x - ticks[0].x) / (ticks[ticks.length - 1].t - ticks[0].t);
  const x0 = ticks[0].x - ticks[0].t * pxPerMs;
  const yt = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" class="tk" text-anchor="end">([^<]+)<\/text>/g)].map((m) => ({ y: +m[2] - 4.5, v: Number(m[3].replace(/\s/g, '').replace('−', '-')) }));
  const zero = yt.find((t) => t.v === 0).y, top = yt.find((t) => t.v > 0);
  const pxPerMv = (zero - top.y) / top.v;
  const d = /<g class="sig"[^>]*><path d="([^"]+)"/.exec(svg)[1];
  const pts = [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ t: (+m[1] - x0) / pxPerMs, u: (zero - +m[2]) / pxPerMv }));
  // passages par zéro en montant : la période est l'écart moyen entre le premier et le dernier
  const up = [];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i - 1].u < 0 && pts[i].u >= 0) up.push(pts[i - 1].t + (pts[i].t - pts[i - 1].t) * (-pts[i - 1].u) / (pts[i].u - pts[i - 1].u));
  }
  // maximums principaux (au-dessus de 90 % du plus haut) : plus sûrs que les passages par zéro pour un son complexe
  // (une plage continue de points au-dessus du seuil = un maximum : les arrondis au dixième de pixel ne le dédoublent pas)
  const max = Math.max(...pts.map((p) => p.u)), peaks = [];
  // une plage coupée par le début ou la fin du tracé ne donne pas un vrai maximum : on l'écarte
  let run = null, cut = pts[0].u >= 0.9 * max;
  for (const p of pts) {
    if (p.u >= 0.9 * max) { if (!run || p.u > run.u) run = { t: p.t, u: p.u }; }
    else if (run) { if (!cut) peaks.push(run.t); run = null; cut = false; }
    else cut = false;
  }
  return { pts, up, peaks, max, T: peaks.length > 1 ? (peaks[peaks.length - 1] - peaks[0]) / (peaks.length - 1) : NaN };
}

/** Textes d'une figure : dans le cadre, avec la largeur estimée à la taille de police du téléphone (17 px). */
function textsInside(svg, name) {
  const vb = /viewBox="0 0 (\d+) (\d+)"/.exec(svg), W = +vb[1], H = +vb[2];
  for (const m of svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"([^>]*)>([^<]*)<\/text>/g)) {
    const x = +m[1], y = +m[2], attrs = m[3], s = m[4];
    const size = /class="(tk|cap|ax)"/.test(attrs) ? 16.5 : 17.5, w = s.length * size * 0.56;
    const anchor = (/text-anchor="(\w+)"/.exec(attrs) || [])[1] || 'start';
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x, right = left + w;
    assert.ok(left >= -1 && right <= W + 1, `${name} : « ${s} » sort du cadre (${left.toFixed(0)} → ${right.toFixed(0)} / ${W})`);
    assert.ok(y - size * 0.8 >= -1 && y <= H + 1, `${name} : « ${s} » sort du cadre en hauteur`);
  }
}

/* ======================================================================
   Questions
   ====================================================================== */
const level = (I) => 10 * Math.log10(I / 1e-12);
const SOLVE = {
  echoDistance: (h, q) => toUnit(grab(h, 'Qcel') * grab(h, 'Qt') / 2, q.unit),
  echoDuree: (h, q) => toUnit(2 * grab(h, 'Qdist') / grab(h, 'Qcel'), q.unit),
  intensite: (h) => { const P = grab(h, 'QP'), r = grab(h, 'Qr'); return P / (4 * Math.PI * r * r); },
  distanceDouble: (h) => {
    const r1 = grab(h, 'Qr'), I1 = grab(h, 'QIs');
    const r2 = texToNum(/intensité sonore à \\\(((?:[\d{},]|\\,)+)\\ \\mathrm\{m\}\\\)/.exec(h)[1]);
    return I1 * (r1 / r2) ** 2;
  },
  niveau: (h) => level(grab(h, 'QIs')),
  intensiteDepuisL: (h) => 1e-12 * Math.pow(10, grab(h, 'QLs') / 10),
  deuxSources: (h) => level(2 * 1e-12 * Math.pow(10, grab(h, 'QLs') / 10)),
  frequenceOscillo: (h) => 1000 / readOscillo(/<svg[\s\S]*<\/svg>/.exec(h)[0]).T
};

test('chaque type de question : texte propre, solution, réponse recalculée depuis l’énoncé', () => {
  const bank = Bank.make(seeded(11));
  for (const [kind, gen] of Object.entries(bank.kinds)) {
    for (let i = 0; i < 150; i++) {
      const q = gen();
      for (const s of [q.html, q.solution]) {
        assert.ok(s, kind);
        assert.equal(s.split('\\(').length, s.split('\\)').length, `${kind} : \\( \\) déséquilibrés`);
        assert.doesNotMatch(s, /NaN|undefined|Infinity|\?\\ /, kind);
      }
      assert.ok(q.ref && HTML.includes(`id="${q.ref}"`), `${kind} : carte du cours « ${q.ref} » absente`);
      if (q.choices) {
        assert.ok(q.choices[q.answer], kind);
        assert.equal(new Set(q.choices.map((c) => c.html)).size, q.choices.length, `${kind} : choix en double`);
        q.choices.forEach((c, j) => { if (j !== q.answer) assert.ok(c.why, `${kind} : distracteur sans explication`); });
        continue;
      }
      const expected = SOLVE[kind](q.html, q);
      const tol = kind === 'frequenceOscillo' ? 0.01 * q.answer : 1e-9 * Math.abs(q.answer);
      assert.ok(Math.abs(q.answer - expected) <= tol, `${kind} : ${q.answer} ≠ ${expected} — ${q.html.slice(0, 200)}`);
      const typed = String(Number(q.answer.toPrecision(3))).replace('.', ',');
      assert.ok(C.isCorrect(C.parseNum(typed), q.answer, q.tol), `${kind} : ${typed} refusé`);
      for (const t of q.traps) assert.ok(!C.isCorrect(t.value, q.answer, q.tol), `${kind} : piège confondu avec la réponse`);
    }
  }
});

test('QCM : la bonne réponse suit les seuils du cours', () => {
  const bank = Bank.make(seeded(5));
  for (let i = 0; i < 200; i++) {
    const d = bank.kinds.domaine(), f = /\\Qf = ((?:[\d{},]|\\,)+)\\ \\mathrm\{(Hz|kHz|MHz)\}/.exec(d.html);
    const hz = texToNum(f[1]) * { Hz: 1, kHz: 1e3, MHz: 1e6 }[f[2]];
    assert.equal(d.choices[d.answer].html, hz < 20 ? 'un infrason' : hz <= 20000 ? 'un son audible' : 'un ultrason');
    const g = bank.kinds.danger(), L = texToNum(/\\QLs = (\d+)\\ /.exec(g.html)[1]), right = g.choices[g.answer].html;
    assert.match(right, L < 75 ? /^sans gêne/ : L < 85 ? /^pénible/ : L < 120 ? /^dangereux/ : /^douloureux/);
  }
});

test('évaluation : EXAM_QUESTIONS questions, 20 points', () => {
  const copy = Bank.make(seeded(2)).exam();
  assert.equal(copy.length, Bank.EXAM_QUESTIONS);
  assert.equal(copy.reduce((s, q) => s + q.points, 0), 20);
});

test('entraînement : jamais deux fois le même type de suite, tous les types tirés', () => {
  const bank = Bank.make(seeded(3)), seen = new Set();
  let last = null;
  for (let i = 0; i < 400; i++) { const q = bank.training(); assert.notEqual(q.kind, last); last = q.kind; seen.add(q.kind); }
  assert.deepEqual([...seen].sort(), Object.keys(bank.kinds).sort());
});

/* ======================================================================
   Figures
   ====================================================================== */
test('figures : chaque texte tient dans le cadre, chaque figure a une description', () => {
  const F = Bank.FIG;
  const all = { longitudinale: F.longitudinale(), echo: F.echo(), chauvesouris: F.chauvesouris(), echographie: F.echographie(), frequences: F.frequences(), echelle: F.echelle(), paroi: F.paroi() };
  for (const k of Object.keys(Bank.REC)) all[k] = F.rec(k);
  for (const [name, svg] of Object.entries(all)) {
    assert.match(svg, /^<svg class="fig chrono /, name);
    assert.ok(/aria-label="[^"]{40,}"/.test(svg), `${name} : description trop courte`);
    textsInside(svg, name);
  }
  // toutes les figures de la page existent dans la banque
  for (const m of HTML.matchAll(/data-fig="([\w-]+)"/g)) assert.ok(all[m[1]], `figure « ${m[1]} » inconnue`);
});

test('exercice 4 : la période et l’amplitude relues sur les enregistrements', () => {
  const r1 = readOscillo(Bank.FIG.rec('rec1')), r2 = readOscillo(Bank.FIG.rec('rec2'));
  for (const r of [r1, r2]) {
    assert.ok(Math.abs(r.T - 2.27) < 0.03, `T = ${r.T}`);                         // T ≈ 2,27 ms
    assert.ok(Math.abs(1000 / r.T - 440) < 6, `f = ${1000 / r.T}`);               // f ≈ 440 Hz
    assert.ok(r.peaks.length >= 5, 'au moins 5 maximums visibles');                // « entre le 1er et le 5e maximum »
  }
  assert.ok(Math.abs(4 * r1.T - 9.1) < 0.1);                                       // 4T ≈ 9,1 ms
  assert.ok(Math.abs(r1.max - 3500) < 60, `max 1 = ${r1.max}`);                    // ≈ 3 500 mV
  assert.ok(Math.abs(r2.max - 2700) < 60, `max 2 = ${r2.max}`);                    // ≈ 2 700 mV
  // timbres différents : formes différentes une fois les amplitudes ramenées à 1
  const s1 = Bank.FIG.signal('instr1', 1, 1), s2 = Bank.FIG.signal('instr2', 1, 1);
  let diff = 0;
  for (let i = 0; i < 100; i++) diff = Math.max(diff, Math.abs(s1(i / 100) - s2(i / 100 + 0.0)));
  assert.ok(diff > 0.2);
});

test('nouveau 5 : sons A et B relus sur les enregistrements', () => {
  const a = readOscillo(Bank.FIG.rec('sonA')), b = readOscillo(Bank.FIG.rec('sonB'));
  assert.ok(Math.abs(a.T - 2.5) < 0.02 && Math.abs(b.T - 1.25) < 0.02);
  assert.ok(Math.abs(1000 / a.T - 400) < 4 && Math.abs(1000 / b.T - 800) < 8);
  assert.ok(Math.abs(a.max - 2000) < 30 && Math.abs(b.max - 1000) < 30);
  // 4 T_A et 8 T_B tombent sur 10 ms
  assert.ok(Math.abs(4 * 2.5 - 10) < 1e-12 && Math.abs(8 * 1.25 - 10) < 1e-12);
});

test('exercice 5 : les échos sont placés à 1 div et 1,6 div sur la règle', () => {
  const svg = Bank.FIG.echographie();
  const ruler = /<path class="axis" d="M([\d.]+) 266 H([\d.]+)((?: M[\d.]+ 266 v\d+)+)"/.exec(svg);
  const ticks = [...ruler[3].matchAll(/M([\d.]+) 266 v(\d+)/g)].map((m) => ({ x: +m[1], big: m[2] === '12' }));
  const big = ticks.filter((t) => t.big).map((t) => t.x), pxDiv = big[1] - big[0];
  assert.equal(ticks.filter((t) => !t.big).length, 9, 'sous-divisions de 0,2 div sur 2,2 div');
  assert.ok(Math.abs(ticks[1].x - ticks[0].x - pxDiv / 5) < 0.1, '1 div = 5 sous-divisions');
  // pics du tracé : maximums locaux
  const d = /<g class="sig"[^>]*><path d="([^"]+)"/.exec(svg)[1];
  const p = [...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  const peaks = p.filter((q, i) => i > 0 && i < p.length - 1 && q.y < p[i - 1].y && q.y <= p[i + 1].y && q.y < 245).map((q) => (q.x - big[0]) / pxDiv);
  assert.equal(peaks.length, 3);
  assert.ok(Math.abs(peaks[1] - 1) < 0.02 && Math.abs(peaks[2] - 1.6) < 0.02, String(peaks));
  const tB = peaks[1] * Bank.ECHO.div, tC = peaks[2] * Bank.ECHO.div;          // 50 µs et 80 µs
  assert.ok(Math.abs(tB - 50) < 1 && Math.abs(tC - 80) < 1);
  assert.ok(Math.abs(1500 * 50e-6 / 2 - 3.75e-2) < 1e-12);                       // face avant à 3,75 cm
  assert.ok(Math.abs(1500 * 30e-6 / 2 - 2.25e-2) < 1e-12);                       // d = 2,25 cm
});

test('échelle des niveaux sonores : zones du cours et repères rangés', () => {
  assert.deepEqual(Bank.ZONES.map((z) => z[0]), [0, 75, 85, 120]);
  const L = Bank.REPERES.map((r) => r[0]);
  assert.deepEqual(L, [...L].sort((a, b) => a - b));
  assert.equal(Bank.level(1e-12), 0);
  assert.ok(Math.abs(Bank.level(1) - 120) < 1e-9);
});

/* ======================================================================
   Nombres écrits dans le cours et les exemples
   ====================================================================== */
const close = (a, b, rel = 0.006) => Math.abs(a - b) <= rel * Math.abs(b);
test('cours et exemples : chaque valeur numérique est juste', () => {
  // cours
  assert.ok(close(1500 * 0.40 / 2, 300));
  assert.ok(close(level(1e-6), 60));
  assert.ok(close(10 * Math.log10(2), 3.0, 0.01));
  assert.ok(close(level(2 * 1e-4), 83, 0.001));                                   // 80 dB + 80 dB = 83 dB
  assert.ok(close(10 * Math.log10(4), 6, 0.01));
  // exercice 1
  assert.ok(close(340 / 100000, 3.4e-3));
  assert.ok(close(340 * 0.35 / 2, 59.5));
  assert.ok(close(340 * 0.035 / 2, 5.95));
  // exercice 2
  assert.ok(close(4 * Math.PI, 12.6) && close(16 * Math.PI, 50.3));
  const I1 = 1 / (4 * Math.PI), I2 = 1 / (16 * Math.PI);
  assert.ok(close(I1, 7.96e-2) && close(I2, 1.99e-2) && close(I1 / I2, 4));
  assert.ok(close(level(I1), 109, 0.002) && close(level(I2), 103, 0.002));
  // exercice 3
  assert.ok(close(1e-5 / (4 * Math.PI), 7.96e-7) && close(1e-5 / (16 * Math.PI), 1.99e-7) && close(1e-5 / (36 * Math.PI), 8.84e-8));
  // exercice 4
  assert.ok(close(1000 / 440, 2.27) && close(4000 / 440, 9.1, 0.01) && close(1 / 2.27e-3, 440, 0.002));
  // exercice 5
  assert.ok(close(1500 * 50e-6 / 2, 3.75e-2) && close(80 - 50, 30) && close(1500 * 3e-5 / 2, 2.25e-2));
  // nouveau 1
  assert.ok(close(340 * 5e-3 / 2, 0.85) && close(2 * 0.30 / 340, 1.76e-3));
  // nouveau 2
  assert.ok(close(1500 / 50000, 0.030) && close(1500 * 0.24 / 2, 180) && close(1500 * 0.10 / 2, 75));
  // nouveau 3
  const c2 = 10 / (4 * Math.PI * 4), c8 = 10 / (4 * Math.PI * 64), I85 = 1e-12 * Math.pow(10, 8.5);
  assert.ok(close(c2, 0.199) && close(level(c2), 113, 0.002));
  assert.ok(close(c8, 1.24e-2) && close(level(c8), 101, 0.002));
  assert.ok(close(I85, 3.16e-4) && close(Math.sqrt(10 / (4 * Math.PI * I85)), 50.2));
  // nouveau 4
  const a1 = 1e-12 * Math.pow(10, 8.8);
  assert.ok(close(a1, 6.31e-4) && close(2 * a1, 1.26e-3) && close(level(2 * a1), 91.0, 0.001));
  // nouveau 5
  assert.ok(close(1 / 2.5e-3, 400) && close(1 / 1.25e-3, 800));
  // nouveau 6
  assert.ok(close(1e-12 * Math.pow(10, 8), 1e-4) && close(0.01 * 1e-4, 1e-6) && close(level(1e-6), 60));
});

test('page : les nombres clés des solutions sont bien ceux vérifiés ci-dessus', () => {
  for (const s of ['59{,}5', '3{,}4 \\times 10^{-3}', '7{,}96 \\times 10^{-2}', '1{,}99 \\times 10^{-2}', '7{,}96 \\times 10^{-7}',
    '1{,}99 \\times 10^{-7}', '8{,}84 \\times 10^{-8}', '2{,}25 \\times 10^{-2}', '3{,}75 \\times 10^{-2}', '1{,}76 \\times 10^{-3}',
    '0{,}199', '1{,}24 \\times 10^{-2}', '3{,}16 \\times 10^{-4}', '50{,}2', '6{,}31 \\times 10^{-4}', '1{,}26 \\times 10^{-3}', '91{,}0']) {
    assert.ok(HTML.includes(s), `« ${s} » absent de la page`);
  }
});
