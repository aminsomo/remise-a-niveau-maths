// Banque de questions, chimie et schémas du chapitre « Oxydoréduction et piles » (physique-1re/oxydoreduction.js).
// Lancer : node --test tests/js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../../assets/core.js');
const Bank = require('../../physique-1re/oxydoreduction.js');

const ROOT = path.join(__dirname, '..', '..');
const PAGE = fs.readFileSync(path.join(ROOT, 'physique-1re', 'oxydoreduction.html'), 'utf8');
const APP = fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8');
const CSS = fs.readFileSync(path.join(ROOT, 'assets', 'style.css'), 'utf8');
const { sp, half, reaction, COUPLES, REACTIONS } = Bank;

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const Q_CLASSES = new Set([...CSS.matchAll(/^\.q-([A-Za-z0-9]+) \{ color: var\(--q-\1\); \}$/gm)].map((m) => m[1]));
const plain = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '[dessin]').replace(/<[^>]+>/g, ' ');

/* ---------- conservation : atomes et charges ---------- */
/** Termes [[code, k]…] → { éléments: { Mn: [gauche, droite] }, charges: [gauche, droite], e: [gauche, droite] }. */
function tally(L, R) {
  const at = {}, q = [0, 0], e = [0, 0];
  [L, R].forEach((side, s) => side.forEach(([code, k]) => {
    const o = sp(code);
    if (o.e) e[s] += k;
    for (const [el, n] of Object.entries(o.el)) { at[el] = at[el] || [0, 0]; at[el][s] += k * n; }
    q[s] += k * o.z;
  }));
  return { at, q, e };
}
function assertBalanced(L, R, where) {
  const t = tally(L, R);
  for (const [el, [a, b]] of Object.entries(t.at)) assert.equal(a, b, `${el} : ${a} à gauche, ${b} à droite (${where})`);
  assert.equal(t.q[0], t.q[1], `charge ${t.q[0]} / ${t.q[1]} (${where})`);
}
const gcdAll = (ks) => ks.reduce((g, k) => { let a = g, b = k; while (b) [a, b] = [b, a % b]; return a; }, 0);
const show = (L, R, arrow = '→') => L.map(([c, k]) => (k > 1 ? k + ' ' : '') + c).join(' + ') + ` ${arrow} ` + R.map(([c, k]) => (k > 1 ? k + ' ' : '') + c).join(' + ');

test('les couleurs du chapitre existent dans les deux thèmes (oxydant, réducteur, électrons, terme ajouté)', () => {
  const vals = (v) => [...CSS.matchAll(new RegExp(`--${v}: (#[0-9a-f]{6});`, 'g'))].map((m) => m[1]);
  for (const cls of ['ox', 'red', 'e', 'new', 'Cu', 'Zn']) {
    assert.ok(Q_CLASSES.has(cls), `.q-${cls}`);
    assert.equal(vals('q-' + cls).length, 2, `--q-${cls} : thème sombre et thème clair`);
  }
  for (const m of PAGE.matchAll(/\\q\{([A-Za-z0-9]+)\}/g)) assert.ok(Q_CLASSES.has(m[1]), `couleur inconnue q-${m[1]}`);
  // l'équation à compléter : moteur (app.js), aides pures (core.js), styles tactiles (style.css)
  assert.match(APP, /function equationRow\(/);
  assert.equal(typeof C.parseCoefs, 'function');
  for (const sel of ['.eq-wrap', '.eq-fill', '.coef', '.eq-check']) assert.ok(CSS.includes(sel) || APP.includes(sel.slice(1)), sel);
});

test('espèces : formule, charge et écriture LaTeX', () => {
  assert.deepEqual(sp('MnO4^-').el, { Mn: 1, O: 4 });
  assert.equal(sp('MnO4^-').z, -1);
  assert.equal(sp('Cr2O7^2-').z, -2);
  assert.equal(sp('Fe^3+').z, 3);
  assert.equal(sp('Hg2^2+').el.Hg, 2);
  assert.equal(sp('C2H6O').el.H, 6);
  assert.equal(sp('e^-').z, -1);
  assert.equal(sp('MnO4^-').tex, '\\mathrm{MnO_{4}^{-}}');
  assert.equal(sp('Cr2O7^2-').tex, '\\mathrm{Cr_{2}O_{7}^{2-}}');
  assert.equal(sp('SO4^2-').txt, 'SO₄²⁻');
});

test('demi-équations : méthode du cours, atomes et charges conservés, électrons du côté de l’oxydant', () => {
  for (const [key, [ox, red]] of Object.entries(COUPLES)) {
    const h = half(ox, red), where = `${key} : ${show(h.L, h.R, '=')}`;
    assertBalanced(h.L, h.R, where);
    assert.ok(h.L.some(([c]) => c === 'e^-') && !h.R.some(([c]) => c === 'e^-'), `électrons à gauche, avec l’oxydant : ${where}`);
    assert.equal(h.L[0][0], ox, where);
    assert.equal(h.R[0][0], red, where);
    assert.ok(!h.R.some(([c]) => c === 'H^+'), `milieu acide : H⁺ à gauche : ${where}`);
    assert.equal(gcdAll([...h.L, ...h.R].map((t) => t[1])), 1, `plus petits entiers : ${where}`);
    assert.equal(h.n, h.L.find(([c]) => c === 'e^-')[1]);
  }
  // les demi-équations du cours, de la fiche et de « Pour s'entraîner »
  const want = {
    MnO4: 'MnO4^- + 8 H^+ + 5 e^- = Mn^2+ + 4 H2O',
    Cr2O7: 'Cr2O7^2- + 14 H^+ + 6 e^- = 2 Cr^3+ + 7 H2O',
    H2O2: 'H2O2 + 2 H^+ + 2 e^- = 2 H2O',
    O2: 'O2 + 4 H^+ + 4 e^- = 2 H2O',
    O2H2O2: 'O2 + 2 H^+ + 2 e^- = H2O2',
    NO3: 'NO3^- + 4 H^+ + 3 e^- = NO + 2 H2O',
    SO4: 'SO4^2- + 4 H^+ + 2 e^- = SO2 + 2 H2O',
    IO3: '2 IO3^- + 12 H^+ + 10 e^- = I2 + 6 H2O',
    HClO: '2 HClO + 2 H^+ + 2 e^- = Cl2 + 2 H2O',
    ClO: 'ClO^- + 2 H^+ + 2 e^- = Cl^- + H2O',
    PbO2: 'PbO2 + 2 H^+ + 2 e^- = PbO + H2O',
    I2: 'I2 + 2 e^- = 2 I^-',
    S4O6: 'S4O6^2- + 2 e^- = 2 S2O3^2-',
    Fe3: 'Fe^3+ + e^- = Fe^2+',
    Al: 'Al^3+ + 3 e^- = Al',
    H: '2 H^+ + 2 e^- = H2',
    Hg: 'Hg2^2+ + 2 e^- = 2 Hg',
    ethanal: 'C2H4O + 2 H^+ + 2 e^- = C2H6O'
  };
  for (const [key, s] of Object.entries(want)) { const h = half(...COUPLES[key]); assert.equal(show(h.L, h.R, '='), s, key); }
  // les étapes gardées pour la correction : MnO₄⁻ → 4 H₂O, 8 H⁺, charge +7 / +2, 5 électrons
  const st = half('MnO4^-', 'Mn^2+').steps;
  assert.deepEqual([st.w, st.h, st.qL, st.qR, st.n], [4, 8, 7, 2, 5]);
});

test('équations des réactions : autant d’électrons cédés que captés, conservées, simplifiées, plus petits entiers', () => {
  assert.ok(REACTIONS.length >= 20);
  for (const r of REACTIONS) {
    const eq = r.eq, where = show(eq.reac, eq.prod);
    assertBalanced(eq.reac, eq.prod, where);
    for (const side of [eq.reac, eq.prod]) assert.ok(!side.some(([c]) => c === 'e^-'), `pas d’électrons : ${where}`);
    const L = new Set(eq.reac.map((t) => t[0]));
    assert.ok(!eq.prod.some(([c]) => L.has(c)), `une espèce des deux côtés : ${where}`);
    assert.equal(gcdAll([...eq.reac, ...eq.prod].map((t) => t[1])), 1, where);
    assert.equal(eq.k1 * eq.h1.n, eq.k2 * eq.h2.n, `électrons échangés : ${where}`);
    assert.ok(r.ctx.length > 30 && /\.$/.test(r.ctx), r.ctx);
    assert.equal(eq.reac[0][0], r.c1[0], `l’oxydant en premier : ${where}`);
  }
  const by = (ox, red) => REACTIONS.find((r) => r.ox === ox && r.red === red).eq;
  const expect = (ox, red, s) => { const e = by(ox, red); assert.equal(show(e.reac, e.prod), s, `${ox} + ${red}`); };
  // cours, fiche (exercices 5, 6) et « Pour s'entraîner » (exercices 1, 3, 4, 6, 7)
  expect('Ag', 'Zn', '2 Ag^+ + Zn → 2 Ag + Zn^2+');
  expect('Cu', 'Al', '3 Cu^2+ + 2 Al → 3 Cu + 2 Al^3+');
  expect('MnO4', 'O2H2O2', '2 MnO4^- + 5 H2O2 + 6 H^+ → 2 Mn^2+ + 5 O2 + 8 H2O');
  expect('MnO4', 'Fe3', 'MnO4^- + 5 Fe^2+ + 8 H^+ → Mn^2+ + 5 Fe^3+ + 4 H2O');
  expect('NO3', 'Cu', '2 NO3^- + 3 Cu + 8 H^+ → 2 NO + 3 Cu^2+ + 4 H2O');
  expect('NO3', 'Zn', '2 NO3^- + 3 Zn + 8 H^+ → 2 NO + 3 Zn^2+ + 4 H2O');
  expect('Au', 'Mg', '2 Au^3+ + 3 Mg → 2 Au + 3 Mg^2+');
  expect('Ag', 'Hg', '2 Ag^+ + 2 Hg → 2 Ag + Hg2^2+');
  expect('I2', 'SO4', 'I2 + SO2 + 2 H2O → 2 I^- + SO4^2- + 4 H^+');
  expect('Br2', 'S4O6', 'Br2 + 2 S2O3^2- → 2 Br^- + S4O6^2-');
  expect('ClOCl2', 'Cl2', 'ClO^- + Cl^- + 2 H^+ → Cl2 + H2O');
  expect('ClO', 'O2', '2 ClO^- → 2 Cl^- + O2');
  expect('O2', 'H', 'O2 + 2 H2 → 2 H2O');
  expect('Cr2O7', 'ethanal', 'Cr2O7^2- + 3 C2H6O + 8 H^+ → 2 Cr^3+ + 3 C2H4O + 7 H2O');
  expect('IO3', 'I2', 'IO3^- + 5 I^- + 6 H^+ → 3 I2 + 3 H2O');
  // la simplification est gardée pour la correction : 16 H⁺ et 10 H⁺ → 6 H⁺
  assert.deepEqual(by('MnO4', 'O2H2O2').cancelled, [['H^+', 10]]);
});

test('diagnostic des équations à compléter : électrons, puis éléments, puis charge, puis plus petits entiers', () => {
  const r = REACTIONS.find((x) => x.ox === 'Cu' && x.red === 'Al'), eq = r.eq;
  const o = { L: eq.reac.map((t) => t[0]), R: eq.prod.map((t) => t[0]), answer: [3, 2, 3, 2], ox: 'Cu^2+', red: 'Al', h1: eq.h1, h2: eq.h2 };
  assert.equal(Bank.diagnose(o, [3, 2, 3, 2]), null);
  assert.match(Bank.diagnose(o, [1, 1, 1, 1]), /électrons ne sont pas équilibrés : 1 .* captent 2 électrons, 1 .* en cèdent 3/);
  assert.match(Bank.diagnose(o, [3, 2, 2, 2]), /atomes \\\(\\mathrm\{Cu\}\\\) ne sont pas conservés : 3 à gauche, 2 à droite/);
  assert.match(Bank.diagnose(o, [6, 4, 6, 4]), /pas avec les plus petits nombres entiers : divise tous les nombres par 2/);
  // demi-équation : l'oxygène, puis l'hydrogène, puis la charge, avec le conseil de la méthode
  const h = half('MnO4^-', 'Mn^2+'), d = { L: h.L.map((t) => t[0]), R: h.R.map((t) => t[0]), answer: [1, 8, 5, 1, 4], half: true };
  assert.equal(Bank.diagnose(d, [1, 8, 5, 1, 4]), null);
  assert.match(Bank.diagnose(d, [1, 8, 5, 1, 3]), /atomes \\\(\\mathrm\{O\}\\\) .* 4 à gauche, 3 à droite\. On équilibre l’oxygène avec des molécules d’eau/);
  assert.match(Bank.diagnose(d, [1, 6, 5, 1, 4]), /atomes \\\(\\mathrm\{H\}\\\) .* On équilibre l’hydrogène avec des ions/);
  assert.match(Bank.diagnose(d, [1, 8, 4, 1, 4]), /charge n’est pas conservée : \\\(\+3\\\) à gauche, \\\(\+2\\\) à droite\. Ce sont les électrons/);
  // l'eau oxydée s'est simplifiée : pas de faux diagnostic sur les électrons
  const w = REACTIONS.find((x) => x.ox === 'ClO' && x.red === 'O2').eq;
  const ow = { L: w.reac.map((t) => t[0]), R: w.prod.map((t) => t[0]), answer: [2, 2, 1], ox: 'ClO^-', red: 'H2O', h1: w.h1, h2: w.h2 };
  assert.equal(Bank.diagnose(ow, [2, 2, 1]), null);
  assert.match(Bank.diagnose(ow, [1, 1, 1]), /atomes \\\(\\mathrm\{O\}\\\)/);
  // cases vides = 1 ; entrée invalide refusée
  assert.deepEqual(C.parseCoefs(['3', '', '3', '']), [3, 1, 3, 1]);
  assert.equal(C.parseCoefs(['3', '-2', '3', '2']), null);
});

function texts(qn) {
  const out = [qn.html, qn.solution || '', qn.ask || ''];
  (qn.traps || []).forEach((t) => out.push(t.msg));
  (qn.choices || []).forEach((c) => { out.push(c.html); if (c.why) out.push(c.why); });
  return out;
}
function checkText(s, where) {
  assert.equal(s.split('\\(').length, s.split('\\)').length, `\\( \\) déséquilibrés : ${where}`);
  assert.doesNotMatch(s, /NaN|undefined|Infinity|\[object|\bnull\b/, where);
  for (const m of s.matchAll(/\\q\{([A-Za-z0-9]+)\}/g)) assert.ok(Q_CLASSES.has(m[1]), `couleur inconnue q-${m[1]} : ${where}`);
  // élision : « l’aluminium », « d’argent », « l’oxydant » (jamais « Le aluminium », « de argent ») ;
  // « de O », « de H » (symboles des éléments) restent corrects
  assert.doesNotMatch(s.replace(/<[^>]+>/g, ' '), /(^|[\s(])([Dd]e|[Dd]u|[Ll]e|[Ll]a|[Aa]u) (?:[aeéiou]|hydro)/, `élision manquante : ${where}`);
  let depth = 0;
  for (const ch of s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\\[{}]/g, '')) { if (ch === '{') depth++; if (ch === '}') depth--; assert.ok(depth >= 0, `accolades : ${where}`); }
  assert.equal(depth, 0, `accolades déséquilibrées : ${where}`);
}

test('chaque type de question : énoncé, solution, QCM avec explications, équations à compléter qui se vérifient', () => {
  const B = Bank.make(seeded(42));
  const types = new Set();
  for (const [kind, gen] of Object.entries(B.kinds)) {
    for (let i = 0; i < 300; i++) {
      const qn = gen();
      const where = `${kind} #${i} « ${plain(qn.html).slice(0, 90)} »`;
      types.add(kind + (qn.equation ? ':eq' : qn.choices ? ':qcm' : ':num'));
      assert.ok(qn.type && qn.html && qn.ask, where);
      assert.ok(qn.solution && qn.solution.length > 20, `solution manquante : ${where}`);
      texts(qn).forEach((s) => checkText(s, where));
      if (qn.choices) {
        assert.ok(qn.choices.length >= 2 && qn.choices.length <= 4, where);
        assert.ok(Number.isInteger(qn.answer) && qn.answer >= 0 && qn.answer < qn.choices.length, where);
        const lbls = qn.choices.map((c) => c.html);
        assert.equal(new Set(lbls).size, lbls.length, `choix en double : ${where}`);
        assert.equal(qn.choices[qn.answer].why, undefined, where);
        qn.choices.forEach((c, j) => { if (j !== qn.answer) assert.ok(c.why && c.why.length > 15, `distracteur sans explication : ${where}`); });
      } else if (qn.equation) {
        const L = qn.equation.left.map((t) => t.tex), R = qn.equation.right.map((t) => t.tex);
        assert.equal(qn.answer.length, L.length + R.length, where);
        assert.ok(qn.answer.every((k) => Number.isInteger(k) && k >= 1), where);
        assert.ok(['=', '→'].includes(qn.equation.arrow), where);
        assert.equal(qn.diagnose(qn.answer), null, `la bonne réponse est refusée : ${where}`);
        // chaque case changée d'une unité est refusée, avec une explication
        qn.answer.forEach((k, j) => {
          const v = qn.answer.slice(); v[j] = k + 1;
          const msg = qn.diagnose(v);
          assert.ok(msg && msg.length > 30, `case ${j} + 1 acceptée : ${where}`);
          checkText(msg, where);
        });
        assert.ok(qn.diagnose(qn.answer.map((k) => 2 * k)).includes('plus petits nombres entiers'), where);
        // l'élève laisse vides les cases qui valent 1 (toutes vides : il écrit au moins un 1)
        const typed = qn.answer.map((k) => (k === 1 ? '' : String(k)));
        if (typed.every((t) => t === '')) { assert.deepEqual(C.parseCoefs(typed), []); typed[0] = '1'; }
        assert.equal(C.coefsCorrect(C.parseCoefs(typed), qn.answer), true, where);
        assert.ok(qn.answerTex.includes(qn.equation.arrow === '=' ? ' = ' : '\\longrightarrow'), where);
        if (qn.equation.arrow === '→') assert.ok(!L.concat(R).includes('\\mathrm{e^{-}}'), `électrons dans une équation de réaction : ${where}`);
        else assert.ok(L.includes('\\mathrm{e^{-}}'), `électrons absents de la demi-équation : ${where}`);
      } else {
        assert.ok(Number.isInteger(qn.answer) && qn.answer >= 1, `réponse entière : ${where}`);
        (qn.traps || []).forEach((t) => assert.notEqual(t.value, qn.answer, where));
        assert.ok(C.isCorrect(qn.answer, qn.answer), where);
      }
    }
  }
  // les trois formes de question existent
  for (const t of ['demiFill:eq', 'equationFill:eq', 'combustible:eq', 'combustible:qcm', 'nombre:num', 'coefficient:num', 'pile:qcm']) assert.ok(types.has(t), t);
});

test('les équations proposées en QCM : la bonne est équilibrée, les autres ne le sont pas ou décrivent autre chose', () => {
  const B = Bank.make(seeded(11));
  for (let i = 0; i < 300; i++) {
    for (const kind of ['equationChoix', 'demiChoix']) {
      const qn = B.kinds[kind](), right = qn.choices[qn.answer].html;
      qn.choices.forEach((c, j) => {
        if (j === qn.answer) return;
        assert.notEqual(c.html, right);
        // une demi-équation fausse est toujours expliquée par le diagnostic (atomes, charge ou côté des électrons)
        if (kind === 'demiChoix') assert.match(c.why, /pas conservés|n’est pas conservée|plus petits/, c.html);
      });
    }
  }
});

test('nombres d’une demi-équation et d’une équation : la réponse se relit dans la demi-équation de la correction', () => {
  const B = Bank.make(seeded(5));
  for (let i = 0; i < 300; i++) {
    const qn = B.kinds.nombre(), m = /couple \\\(\\mathrm\{(.+?)\}\/\\mathrm\{(.+?)\}\\\)/.exec(qn.html);
    assert.ok(m, qn.html);
    const code = (t) => t.replace(/_\{(\d+)\}/g, '$1').replace(/\^\{(\d*[+-])\}/, '^$1');
    const h = half(code(m[1]), code(m[2]));
    const what = /électrons/.test(qn.unit) ? h.n : /H⁺/.test(qn.unit) ? h.L.find(([c]) => c === 'H^+')[1] : h.R.find(([c]) => c === 'H2O')[1];
    assert.equal(qn.answer, what, plain(qn.html));
  }
  for (let i = 0; i < 300; i++) {
    const qn = B.kinds.coefficient();
    if (qn.unit === 'électrons') { const r = REACTIONS.find((x) => qn.html.startsWith('<p>' + x.ctx)); assert.equal(qn.answer, r.eq.e); }
  }
});

/* ---------- schémas : textes dans le cadre ---------- */
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };
function em(str) { return [...str].reduce((a, ch) => a + (/[\s,.:;'’!|iIl1j()/]/.test(ch) ? 0.3 : /[0-9]/.test(ch) ? 0.58 : /[A-ZΩµ]/.test(ch) ? 0.68 : /[=+−×≈✓]/.test(ch) ? 0.6 : 0.52), 0); }
const SIZES = { desk: { text: 13, small: 12 }, phone: { text: 14, small: 13 } };
function textsOf(svg) {
  const out = [], stack = [[0, 0]];
  const re = /<g(?: transform="translate\(([\d.-]+) ([\d.-]+)\)")?[^>]*>|<\/g>|<text x="([\d.-]+)" y="([\d.-]+)"(?: text-anchor="(\w+)")?(?: class="([\w -]+)")?>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = re.exec(svg))) {
    if (m[0] === '</g>') { stack.pop(); continue; }
    const [ox, oy] = stack[stack.length - 1];
    if (m[0].startsWith('<g')) { stack.push(m[1] !== undefined ? [ox + +m[1], oy + +m[2]] : [ox, oy]); continue; }
    out.push({ x: ox + +m[3], y: oy + +m[4], anchor: m[5] || 'start', cls: m[6] || '', lines: m[7].split(/<tspan x="[^"]*" y="[^"]*">/).map((l) => l.replace(/<[^>]+>/g, '').replace(/&\w+;/g, (e) => ENT[e] || 'x')) });
  }
  return out;
}
function checkFigure(s, screen) {
  const m = /^<svg class="fig verre (?:pile|pac)" viewBox="0 0 (\d+) (\d+)" role="img" aria-label="([^"]{40,})">/.exec(s);
  assert.ok(m, s.slice(0, 120));
  assert.doesNotMatch(s, /NaN|undefined|\bnull\b|Infinity/);
  const W = +m[1], H = +m[2], Z = SIZES[screen];
  for (const t of textsOf(s)) {
    const z = /flow-t|cap|in|lab/.test(t.cls) ? Z.small : Z.text;
    const w = Math.max(...t.lines.map((l) => em(l) * z));
    const left = t.anchor === 'end' ? t.x - w : t.anchor === 'middle' ? t.x - w / 2 : t.x;
    const shown = t.lines.join(' / ');
    assert.ok(left >= -1 && left + w <= W + 1, `texte « ${shown} » hors du dessin (${Math.round(left)}–${Math.round(left + w)} sur 0–${W})`);
    assert.ok(t.y - z * 0.8 >= -1 && t.y + (t.lines.length - 1) * 16 + 4 <= H + 1, `texte « ${shown} » hors du dessin en hauteur`);
  }
}

test('schémas des piles : accessibles, textes dans le cadre (ordinateur et téléphone), anode et bornes cohérentes', () => {
  const figs = [];
  const metals = Object.keys(Bank.METALS);
  for (const a of metals) for (const c of metals) if (a !== c) for (const side of ['left', 'right']) {
    figs.push(Bank.FIG.pile({ left: a, right: c, anode: side }));
    figs.push(Bank.FIG.pile({ left: a, right: c, anode: side, show: { e: true, I: true, signs: true, roles: true } }));
  }
  figs.push(Bank.FIG.pac(), Bank.FIG.pac({ answers: true }));
  figs.forEach((f) => { checkFigure(f, 'desk'); checkFigure(f, 'phone'); });
  // l'anode est la borne −, les électrons partent de l'anode ; la description le dit aussi
  const p = Bank.FIG.pile({ left: 'Cu', right: 'Zn', anode: 'right', show: { e: true, I: true, signs: true, roles: true } });
  assert.match(p, /La lame de zinc est l’anode, la lame de cuivre la cathode\. La borne moins est la lame de zinc/);
  assert.match(p, /les électrons vont de la lame de zinc vers la lame de cuivre/);
  assert.match(Bank.FIG.pile({ left: 'Al', right: 'Cu', anode: 'left', show: { roles: true } }), /La lame d’aluminium est l’anode/);
});

test('évaluation : 8 questions, 20 points, demi-équation et équation à compléter à chaque copie', () => {
  const B = Bank.make(seeded(3));
  for (let i = 0; i < 150; i++) {
    const ex = B.exam(), kinds = ex.map((q) => q.kind);
    assert.equal(ex.length, Bank.EXAM_QUESTIONS);
    assert.equal(ex.reduce((s, q) => s + q.points, 0), 20);
    for (const k of ['role', 'demiFill', 'equationFill']) assert.ok(kinds.includes(k), k);
    assert.ok(kinds.some((k) => k === 'pile' || k === 'combustible'));
    assert.ok(kinds.some((k) => k === 'reactifs' || k === 'tests'));
    assert.equal(ex.filter((q) => q.equation).length >= 2, true);
  }
});

test('entraînement : jamais deux fois le même type de suite, tous les types finissent par sortir', () => {
  const B = Bank.make(seeded(5)), seen = new Set();
  let last = null;
  for (let i = 0; i < 2000; i++) {
    const q = B.training();
    assert.notEqual(q.kind, last);
    last = q.kind; seen.add(q.kind);
  }
  assert.deepEqual([...seen].sort(), Object.keys(B.kinds).sort());
});

/* ---------- les équations écrites dans la page ---------- */
/** « \q{ox}{\mathrm{Ag^{+}}} » → « \mathrm{Ag^{+}} » (couleurs retirées, accolades imbriquées comprises). */
function uncolor(s) {
  let out = '', i = 0;
  while (i < s.length) {
    const m = /^\\q\{\w+\}\{/.exec(s.slice(i));
    if (!m) { out += s[i++]; continue; }
    i += m[0].length;
    let depth = 1, inner = '';
    while (depth) { const ch = s[i++]; if (ch === '{') depth++; if (ch === '}') depth--; if (depth) inner += ch; }
    out += inner;
  }
  return out;
}
/** « 2\,\mathrm{MnO_4^{-}} » → ['MnO4^-', 2] ; null pour un terme qui n'est pas une espèce. */
function termOf(t) {
  const m = /^(\d*)\s*(?:\\,)?\s*\\mathrm\{([A-Za-z0-9_{}]+?)(?:\^\{(\d*[+-])\})?\}$/.exec(t.trim());
  if (!m) return null;
  const f = m[2].replace(/_\{?(\d+)\}?/g, '$1');
  if (!/^(?:[A-Z][a-z]?\d*)+$|^e$/.test(f)) return null;
  return [f === 'e' ? 'e^-' : f + (m[3] ? '^' + m[3] : ''), m[1] ? +m[1] : 1];
}
function sideOf(s) { const ts = s.split(/ \+ /).map(termOf); return ts.every(Boolean) ? ts : null; }

test('exemples de la page : chaque équation et demi-équation écrite est équilibrée (sauf l’erreur signalée du corrigé)', () => {
  const page = PAGE.replace(/<p class="note"><b>Erreur du corrigé fourni<\/b>[\s\S]*?<\/p>/, '');
  const maths = [...page.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)].map((m) => uncolor(m[1] || m[2]));
  let checked = 0;
  for (let tex of maths) {
    tex = tex.replace(/^\\big\(|^\(/, '').replace(/(?:\\big)?\)\s*\\times\s*\d+$/, '').trim();
    const parts = tex.split(/ \\longrightarrow | = /);
    if (parts.length !== 2 || !/\\mathrm\{[A-Z]/.test(tex)) continue;
    const L = sideOf(parts[0]), R = sideOf(parts[1]);
    if (!L || !R) continue;
    // étapes intermédiaires de la méthode (avant d'ajouter les électrons) : pas encore équilibrées
    if (!/longrightarrow/.test(tex) && !L.concat(R).some(([c]) => c === 'e^-')) continue;
    assertBalanced(L, R, tex);
    checked++;
  }
  assert.ok(checked >= 60, `${checked} équations vérifiées dans la page`);
  // l'erreur du corrigé (« Pour s'entraîner » 7) est signalée et corrigée
  assert.match(PAGE, /<b>Erreur du corrigé fourni<\/b> : il écrit \\\(\\mathrm\{NO_3\^\{-\}\} \+ 4\\,\\mathrm\{H\^\{\+\}\} \+ 4\\,\\mathrm\{e\^\{-\}\}/);
  assert.ok(PAGE.includes('3\\,\\mathrm{Cu} + 2\\,\\mathrm{NO_3^{-}} + 8\\,\\mathrm{H^{+}} \\longrightarrow 3\\,\\mathrm{Cu^{2+}} + 2\\,\\mathrm{NO} + 4\\,\\mathrm{H_2O}'));
  // les exercices de la fiche, « Pour s'entraîner » et trois nouveaux
  for (const id of ['ex-1', 'ex-2', 'ex-3', 'ex-4', 'ex-5', 'ex-6', 'ex-7', 'ex-8', 'ent-1', 'ent-2', 'ent-3', 'ent-4', 'ent-5', 'ent-6', 'ent-7', 'ex-n1', 'ex-n2', 'ex-n3']) assert.ok(PAGE.includes(`id="${id}"`), id);
});

test('page : chaque carte « à revoir » existe, chaque dessin est fait par la banque, le chapitre est le 9ᵉ', () => {
  const ids = new Set([...PAGE.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]));
  const B = Bank.make(seeded(9));
  for (const [kind, gen] of Object.entries(B.kinds)) for (let i = 0; i < 80; i++) { const q = gen(); assert.ok(ids.has(q.ref), `${kind} : carte #${q.ref} absente`); }
  const wanted = [...PAGE.matchAll(/<figure class="fig-wrap" data-fig="(\w+)">/g)].map((m) => m[1]);
  assert.deepEqual(wanted.sort(), ['daniell', 'daniellSol', 'pac', 'pacCours', 'pacSol', 'pileCours']);
  const script = PAGE.slice(PAGE.lastIndexOf('<script>'));
  for (const k of wanted) assert.match(script, new RegExp(`\\b${k}: function \\(\\) \\{ return F\\.\\w+\\(`), `dessin ${k} non fait`);
  for (const w of ['w-demi', 'w-electrons', 'w-pile']) assert.ok(ids.has(w), w);
  // les équations des widgets s'affichent ligne par ligne (passage à la ligne sur téléphone)
  assert.match(script, /function texLines\(host, lines\)/);
  // le chapitre est le 9ᵉ de la physique de 1re, juste après « Préparations de solutions aqueuses »
  const man = fs.readFileSync(path.join(ROOT, 'assets', 'chapters.js'), 'utf8');
  const sec = man.slice(man.indexOf('"id": "physique-1re"'), man.indexOf('"id": "maths"'));
  const slugs = [...sec.matchAll(/"slug": "([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(slugs.slice(7, 9), ['solutions-aqueuses', 'oxydoreduction']);
  assert.match(sec, /"slug": "oxydoreduction",\s*"title": "Oxydoréduction et piles"/);
});
