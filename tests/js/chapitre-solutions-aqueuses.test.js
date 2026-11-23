// Banque de questions et verrerie du chapitre « Préparations de solutions aqueuses » (physique-1re/solutions-aqueuses.js).
// Lancer : node --test tests/js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const C = require('../../assets/core.js');
const Bank = require('../../physique-1re/solutions-aqueuses.js');

const ROOT = path.join(__dirname, '..', '..');
const PAGE = fs.readFileSync(path.join(ROOT, 'physique-1re', 'solutions-aqueuses.html'), 'utf8');
const APP = fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8');
const CSS = fs.readFileSync(path.join(ROOT, 'assets', 'style.css'), 'utf8');
const F = Bank.FIG, MA = Bank.MA;

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// macros définies dans assets/app.js (couleurs des grandeurs)
const MACROS = new Set([...APP.matchAll(/'\\\\(Q[A-Za-z]*)':/g)].map((m) => '\\' + m[1]));
const Q_CLASSES = new Set([...CSS.matchAll(/^\.q-([A-Za-z0-9]+) \{ color: var\(--q-\1\); \}$/gm)].map((m) => m[1]));
function texts(qn) {
  const out = [qn.html, qn.solution || '', qn.ask || ''];
  (qn.traps || []).forEach((t) => out.push(t.msg));
  (qn.choices || []).forEach((c) => { out.push(c.html); if (c.why) out.push(c.why); });
  return out;
}
function checkText(s, where) {
  assert.equal(s.split('\\(').length, s.split('\\)').length, `\\( \\) déséquilibrés : ${where}`);
  assert.doesNotMatch(s, /NaN|undefined|Infinity|\[object|\bnull\b/, where);
  for (const mac of s.match(/\\Q[A-Za-z]+/g) || []) assert.ok(MACROS.has(mac), `macro inconnue ${mac} : ${where}`);
  for (const m of s.matchAll(/\\q\{([A-Za-z0-9]+)\}/g)) assert.ok(Q_CLASSES.has(m[1]), `couleur inconnue q-${m[1]} : ${where}`);
  // élision : « d’urée », « l’acide », « d’hydroxyde » (jamais « de urée ») ; « de la caféine », « le haut » (h aspiré) restent corrects
  assert.doesNotMatch(s.replace(/<[^>]+>/g, ' '), /(^|[\s(])(de|du|le|au) (?:[aeéiou]|[AEÉIOU][a-zé]|hydro)/, `élision manquante : ${where}`);
  let depth = 0;
  for (const ch of s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\\[{}]/g, '')) { if (ch === '{') depth++; if (ch === '}') depth--; assert.ok(depth >= 0, `accolades : ${where}`); }
  assert.equal(depth, 0, `accolades déséquilibrées : ${where}`);
}
const typed = (qn) => String(Number(qn.answer.toPrecision(qn.sig || 3))).replace('.', ',');
const close = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(1e-12, Math.abs(b));
const near = (a, b) => Math.abs(a - b) <= 0.006 * Math.abs(b) + 1e-15; // valeurs affichées à 3 ou 4 chiffres
const plain = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '[dessin]').replace(/<[^>]+>/g, ' ');

/* ---------- relire les valeurs de l'énoncé ---------- */
/** Nombre écrit par texNum ou par la banque (« 0{,}25 », « 1\,000 », « 2{,}5\times 10^{-3} ») → valeur. */
const NUM = '(-?(?:[\\d{},]|\\\\,)+(?:\\\\times 10\\^\\{-?\\d+\\})?)';
function texVal(s) {
  const m = /^(.*?)(?:\\times 10\^\{(-?\d+)\})?$/.exec(s);
  return Number(m[1].replace(/\{,\}/g, '.').replace(/\\,/g, '')) * (m[2] ? Math.pow(10, +m[2]) : 1);
}
const esc = (s) => s.replace(/[\\{}()^$.|?*+[\]]/g, '\\$&');
/** Valeur qui suit « avant = » (avant : regex), suivie de l'unité (regex) ; la première occurrence. */
function grab(html, before, unit) {
  const m = new RegExp(before + ' = ' + NUM + (unit ? '\\\\ ' + unit : '')).exec(html);
  assert.ok(m, `« ${before} » introuvable dans « ${plain(html).slice(0, 220)} »`);
  return texVal(m[1]);
}
/** Valeur suivie d'une unité (sans « = » avant) : « une fiole jaugée de 250\ \mathrm{mL} ». */
function grabUnit(html, after, unit) {
  const m = new RegExp(after + '\\\\\\(' + NUM + '\\\\ ' + unit).exec(html);
  assert.ok(m, `« ${after} … ${unit} » introuvable dans « ${plain(html).slice(0, 220)} »`);
  return texVal(m[1]);
}
const U = { mL: '\\\\mathrm\\{mL\\}', g: '\\\\mathrm\\{g\\}', mg: '\\\\mathrm\\{mg\\}', mol: '\\\\mathrm\\{mol\\}', C: '\\\\mathrm\\{mol\\\\cdot L\\^\\{-1\\}\\}', Cm: '\\\\mathrm\\{g\\\\cdot L\\^\\{-1\\}\\}', M: '\\\\mathrm\\{g\\\\cdot mol\\^\\{-1\\}\\}' };
/** Formule chimique de l'énoncé (\mathrm{KMnO_{4}}) → masse molaire calculée avec les masses atomiques. */
function formulaOf(html) {
  const m = /\\mathrm\{((?:[A-Z][a-z]?(?:_\{\d+\})?)+)\}/.exec(html.replace(/\\QM\(\\mathrm\{[A-Za-z]+\}\)/g, ''));
  assert.ok(m, `formule introuvable : ${plain(html).slice(0, 160)}`);
  return m[1].replace(/_\{(\d+)\}/g, '$1');
}
function molarOf(f) { return Bank.atoms(f).reduce((s, a) => s + a[1] * MA[a[0]], 0); }
/** Les masses molaires atomiques données (« Données : M(K) = 39 g·mol⁻¹ ; … ») couvrent tous les éléments de la formule. */
function checkData(html, f) {
  for (const [el] of Bank.atoms(f)) assert.ok(new RegExp(esc('\\QM(\\mathrm{' + el + '}) = ')).test(html), `donnée M(${el}) absente : ${plain(html).slice(0, 160)}`);
}
const rightChoice = (qn) => qn.choices[qn.answer].html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '');

test('les macros et les couleurs du chapitre existent (app.js, style.css, deux thèmes)', () => {
  for (const m of ['\\QC', '\\QCm', '\\QCmere', '\\QCfille', '\\QVp', '\\QVf', '\\Qn', '\\Qm', '\\QM', '\\QV']) assert.ok(MACROS.has(m), m);
  // concentrations : molaire en bleu, massique en orange ; les volumes prélevé et fille restent verts comme V
  assert.match(APP, /'\\\\QC': '\\\\htmlClass\{q-C\}\{C\}'/);
  assert.match(APP, /'\\\\QCm': '\\\\htmlClass\{q-Cm\}\{C_m\}'/);
  assert.match(APP, /'\\\\QVp': '\\\\htmlClass\{q-V\}/);
  const vals = (v) => [...CSS.matchAll(new RegExp(`--${v}: (#[0-9a-f]{6});`, 'g'))].map((m) => m[1]);
  for (const cls of ['C', 'Cm', 'n', 'm', 'M', 'V']) {
    assert.ok(Q_CLASSES.has(cls), `.q-${cls}`);
    assert.equal(vals('q-' + cls).length, 2, `--q-${cls} : thème sombre et thème clair`);
  }
  // la verrerie a ses propres classes, qui ne touchent pas la mise en page .lab des widgets « Manipuler »
  for (const sel of ['.fig.verre', '.verre .glass', '.verre .liq', '.verre .jauge', '.split', '.instr']) assert.ok(CSS.includes(sel), sel);
  assert.doesNotMatch(CSS, /^\.lab (text|\.cap|\.glass)/m);
});

test('masses molaires : calculées à partir des formules, celles des fiches', () => {
  const S = Bank.SPECIES, want = { KMnO4: 158, I2: 254, NaCl: 58.5, glucose: 180, saccharose: 342, CuSO4: 159.5, NaOH: 40, cafeine: 194, vitC: 176, uree: 60, KCl: 74.5, H2O2: 34, acide: 60 };
  for (const [k, M] of Object.entries(want)) assert.equal(S[k].M, M, k);
  assert.deepEqual(Bank.atoms('C8H10N4O2'), [['C', 8], ['H', 10], ['N', 4], ['O', 2]]);
  assert.deepEqual(Bank.atoms('CH4N2O'), [['C', 1], ['H', 4], ['N', 2], ['O', 1]]);
  // valeurs de la fiche : M(K) = 39, M(Mn) = 55, M(O) = 16, M(I) = 127
  assert.equal(MA.K, 39); assert.equal(MA.Mn, 55); assert.equal(MA.O, 16); assert.equal(MA.I, 127);
});

test('chaque type de question : réponse finie, texte propre, solution', () => {
  const B = Bank.make(seeded(42));
  for (const [kind, gen] of Object.entries(B.kinds)) {
    for (let i = 0; i < 250; i++) {
      const qn = gen();
      const where = `${kind} #${i} « ${plain(qn.html).slice(0, 90)} »`;
      assert.ok(qn.type && qn.html && qn.ask, where);
      assert.ok(qn.solution && qn.solution.length > 20, `solution manquante : ${where}`);
      texts(qn).forEach((s) => checkText(s, where));
      if (qn.choices) {
        assert.ok(qn.choices.length >= 2, where);
        assert.ok(Number.isInteger(qn.answer) && qn.answer >= 0 && qn.answer < qn.choices.length, where);
        const lbls = qn.choices.map((c) => c.html);
        assert.equal(new Set(lbls).size, lbls.length, `choix en double : ${where}`);
        assert.equal(qn.choices[qn.answer].why, undefined, `la bonne réponse n’a pas d’explication d’erreur : ${where}`);
        qn.choices.forEach((c, j) => { if (j !== qn.answer) assert.ok(c.why, `distracteur sans explication : ${where}`); });
      } else {
        assert.ok(Number.isFinite(qn.answer) && qn.answer > 0, `réponse non finie ou négative : ${where}`);
        assert.ok(['g·mol⁻¹', 'mol', 'g', 'g·L⁻¹', 'mol·L⁻¹', 'mL', 'molécules', ''].includes(qn.unit), `unité : ${where}`);
      }
    }
  }
});

test('une réponse arrondie à 3 chiffres significatifs est acceptée, aussi en notation scientifique', () => {
  const B = Bank.make(seeded(7));
  for (const [kind, gen] of Object.entries(B.kinds)) {
    for (let i = 0; i < 200; i++) {
      const qn = gen();
      if (qn.choices) continue;
      assert.ok(C.isCorrect(C.parseNum(typed(qn)), qn.answer, qn.tol), `${kind} : « ${typed(qn)} » refusé (attendu ${qn.answer})`);
      const sci = qn.answer.toExponential(2).replace('.', ',');
      assert.ok(C.isCorrect(C.parseNum(sci), qn.answer, qn.tol), `${kind} : « ${sci} » refusé (attendu ${qn.answer})`);
    }
  }
});

test('les pièges ne se confondent jamais avec la bonne réponse et sont reconnus', () => {
  const B = Bank.make(seeded(2024));
  let recognised = 0;
  for (const [kind, gen] of Object.entries(B.kinds)) {
    for (let i = 0; i < 200; i++) {
      const qn = gen();
      if (qn.choices) continue;
      assert.ok((qn.traps || []).length >= 1, `${kind} : au moins une erreur fréquente expliquée (« ${plain(qn.html).slice(0, 120)} »)`);
      assert.equal(C.matchTrap(qn.answer, qn.traps, qn.answer), null, `${kind} : la bonne réponse déclenche un piège`);
      for (const t of qn.traps) {
        if (Math.abs(t.value - qn.answer) <= 2 * C.approxTol(qn.answer, true) || C.isCorrect(t.value, qn.answer, qn.tol)) continue;
        const v = C.parseNum(String(Number(t.value.toPrecision(3))).replace('.', ','));
        if (C.isCorrect(v, qn.answer, qn.tol)) continue;
        assert.ok(C.matchTrap(v, qn.traps, qn.answer), `${kind} : erreur « ${v} » non reconnue`);
        recognised++;
      }
    }
  }
  assert.ok(recognised > 3000, `seulement ${recognised} erreurs reconnues`);
});

test('masse molaire, n = m / M, m = n × M, N = n × NA : la réponse se recalcule à partir de l’énoncé', () => {
  const B = Bank.make(seeded(12));
  for (let i = 0; i < 300; i++) {
    let qn = B.kinds.molaire(), f = formulaOf(qn.html);
    checkData(qn.html, f);
    assert.equal(qn.answer, molarOf(f), f);
    qn = B.kinds.quantite();
    if (qn.unit === 'molécules') {
      assert.ok(close(qn.answer, grab(qn.html, esc('\\Qn'), U.mol) * 6.0e23));
      continue;
    }
    f = formulaOf(qn.html); checkData(qn.html, f);
    const M = molarOf(f);
    if (qn.unit === 'mol') {
      const mg = /\\mathrm\{mg\}/.test(qn.html), mass = mg ? grab(qn.html, esc('\\Qm'), U.mg) / 1000 : grab(qn.html, esc('\\Qm'), U.g);
      assert.ok(close(qn.answer, mass / M), `${mass} / ${M} ≠ ${qn.answer}`);
    } else assert.ok(close(qn.answer, grab(qn.html, esc('\\Qn'), U.mol) * M));
  }
});

test('concentrations : Cm = m / V, C = n / V, Cm = C × M (volume converti en litres)', () => {
  const B = Bank.make(seeded(13));
  for (let i = 0; i < 300; i++) {
    let qn = B.kinds.cmass();
    if (qn.unit === 'g·L⁻¹') assert.ok(close(qn.answer, grab(qn.html, esc('\\Qm'), U.g) / (grab(qn.html, esc('\\QV'), U.mL) / 1000)));
    else if (qn.unit === 'g') assert.ok(close(qn.answer, grab(qn.html, esc('\\QCm'), U.Cm) * grab(qn.html, esc('\\QV'), U.mL) / 1000));
    else assert.ok(close(qn.answer, grab(qn.html, esc('\\Qm'), U.g) / grab(qn.html, esc('\\QCm'), U.Cm) * 1000));
    qn = B.kinds.cmol();
    const V = grab(qn.html, esc('\\QV'), U.mL) / 1000;
    if (qn.unit === 'mol·L⁻¹') assert.ok(close(qn.answer, grab(qn.html, esc('\\Qn'), U.mol) / V));
    else assert.ok(close(qn.answer, grab(qn.html, esc('\\QC'), U.C) * V));
    qn = B.kinds.relation();
    const f = formulaOf(qn.html), M = molarOf(f);
    if (/\\QM\(\\mathrm\{[A-Za-z0-9_{}]+\}\) = /.test(qn.html.replace(/\\QM\(\\mathrm\{[A-Z][a-z]?\}\)/g, ''))) assert.ok(close(grab(qn.html, esc('\\QM(') + '\\\\mathrm\\{[A-Za-z0-9_{}]+\\}\\)', U.M), M));
    else checkData(qn.html, f);
    if (qn.unit === 'mol·L⁻¹') assert.ok(near(qn.answer, grab(qn.html, esc('\\QCm'), U.Cm) / M), plain(qn.html));
    else assert.ok(near(qn.answer, grab(qn.html, esc('\\QC'), U.C) * M), plain(qn.html));
  }
});

test('dissolution : masse à peser m = C × V × M, puis M, n et C (fiche, exercices 1 et 2) ; valeurs réalistes', () => {
  const B = Bank.make(seeded(14)), S = Object.values(Bank.SPECIES);
  for (let i = 0; i < 300; i++) {
    let qn = B.kinds.dissolutionMasse(), f = formulaOf(qn.html);
    checkData(qn.html, f);
    const V = grab(qn.html, esc('\\QV'), U.mL), c = grab(qn.html, esc('\\QC'), U.C);
    assert.ok(Bank.FIOLES.includes(V), `fiole de ${V} mL`);
    const sp = S.find((s) => s.f === f);
    assert.ok(c >= sp.cmin - 1e-12 && c <= sp.cmax + 1e-12, `${f} à ${c} mol/L`);
    assert.ok(close(qn.answer, c * V / 1000 * molarOf(f)));
    assert.ok(qn.answer >= 0.05 && qn.answer <= 60, `masse à peser ${qn.answer} g`);
    qn = B.kinds.dissolutionC(); f = formulaOf(qn.html); checkData(qn.html, f);
    const mass = grab(qn.html, esc('\\Qm'), U.g), Vf = grabUnit(qn.html, 'une fiole jaugée de ', U.mL), M = molarOf(f);
    assert.ok(Bank.FIOLES.includes(Vf));
    if (qn.unit === 'g·mol⁻¹') assert.equal(qn.answer, M);
    else if (qn.unit === 'mol') assert.ok(close(qn.answer, mass / M));
    else assert.ok(close(qn.answer, mass / M / (Vf / 1000)));
  }
});

test('dilution : Cmère × Vprélevé = Cfille × Vfille, avec des pipettes et des fioles qui existent (fiche 3 et 4, livre 19)', () => {
  const B = Bank.make(seeded(15));
  let factors = 0;
  for (let i = 0; i < 300; i++) {
    let qn = B.kinds.dilutionV();
    const c0 = grab(qn.html, esc('\\QCmere'), U.C), cf = grab(qn.html, esc('\\QCfille'), U.C);
    if (qn.unit === 'mL') {
      const vf = grab(qn.html, esc('\\QVf'), U.mL);
      assert.ok(Bank.FIOLES.includes(vf));
      assert.ok(close(qn.answer, cf * vf / c0, 1e-4));
      assert.ok(Bank.PIPETTES.includes(qn.answer), `volume à prélever ${qn.answer} mL : pas une pipette jaugée`);
      assert.ok(qn.answer < vf);
    } else { factors++; assert.ok(close(qn.answer, c0 / cf, 1e-4)); assert.ok(qn.answer > 1); }
    qn = B.kinds.dilutionC();
    const vp = grab(qn.html, esc('\\QVp'), U.mL), c = grab(qn.html, esc('\\QCmere'), U.C), vf = grabUnit(qn.html, 'une fiole jaugée de ', U.mL);
    assert.ok(Bank.PIPETTES.includes(vp) && Bank.FIOLES.includes(vf) && vp < vf);
    if (qn.unit === 'mol·L⁻¹') assert.ok(close(qn.answer, c * vp / vf));
    else if (qn.unit === 'mol') assert.ok(close(qn.answer, c * vp / 1000));
    else assert.ok(close(qn.answer, c * vp / vf * molarOf(formulaOf(qn.html))));
  }
  assert.ok(factors > 30);
});

test('dissolution puis dilution (nouvel exercice type DS) : C₀, C₁ et Cm₁ se recalculent', () => {
  const B = Bank.make(seeded(16));
  for (let i = 0; i < 200; i++) {
    const qn = B.kinds.deuxEtapes(), f = formulaOf(qn.html), M = molarOf(f);
    checkData(qn.html, f);
    const mass = grab(qn.html, esc('\\Qm'), U.g);
    const vols = [...qn.html.matchAll(/\\\(((?:\d|\\,)+)\\ \\mathrm\{mL\}\\\)/g)].map((m) => Number(m[1].replace(/\\,/g, '')));
    assert.equal(vols.length, 3, plain(qn.html));
    const [V0, Vp, Vf] = vols, C0 = mass / M / (V0 / 1000), C1 = C0 * Vp / Vf;
    const want = /S₀/.test(qn.ask) ? C0 : qn.unit === 'g·L⁻¹' ? C1 * M : C1;
    assert.ok(close(qn.answer, want, 1e-9), `${qn.ask} : ${qn.answer} ≠ ${want}`);
  }
});

test('protocoles : la bonne réponse suit l’énoncé (dissolution ou dilution, verrerie, étape suivante, erreur)', () => {
  const B = Bank.make(seeded(17)), seen = new Set();
  for (let i = 0; i < 600; i++) {
    const qn = B.kinds.protocole(), t = qn.type;
    seen.add(t);
    const r = rightChoice(qn);
    if (t === 'Dissolution ou dilution ?') assert.equal(r, /pipette jaugée/.test(qn.html) ? 'une dilution' : 'une dissolution');
    else if (t === 'Choisir la verrerie') {
      assert.match(r, /prélever/.test(plain(qn.html)) ? /^une pipette jaugée de / : /^une fiole jaugée de /);
      // le volume de l'instrument est celui de l'énoncé
      const v = /(\d+)\\ \\mathrm\{mL\}/.exec(qn.html)[1];
      assert.ok(r.includes(v + ' mL'), r);
      assert.equal(qn.choices.filter((c) => /<svg/.test(c.html)).length, qn.choices.length, 'un dessin par choix');
    } else if (t === 'Protocole : l’étape suivante') {
      const done = /l’étape : « ([^»]+) »/.exec(qn.html)[1];
      const list = /par dilution/.test(qn.html)
        ? ['Prélever le volume de solution mère avec une pipette jaugée', 'Introduire ce prélèvement dans la fiole jaugée', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter avec de l’eau distillée jusqu’au trait de jauge, puis agiter']
        : ['Peser la masse de solide dans une coupelle, sur une balance', 'Introduire le solide dans la fiole jaugée à l’aide d’un entonnoir', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter avec de l’eau distillée jusqu’au trait de jauge, puis agiter'];
      assert.equal(r, list[list.indexOf(done.trim()) + 1]);
    } else if (t === 'Protocole : trouver l’erreur') {
      const bad = Number(/l’étape (\d)/.exec(r)[1]);
      const step = [...qn.html.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1])[bad - 1];
      assert.match(step, /éprouvette|au-dessus du trait|haut du ménisque/);
    } else assert.match(r, /bas du ménisque/);
  }
  assert.equal(seen.size, 5, [...seen].join(', '));
});

test('exemples de la page : les solutions donnent les bons résultats', () => {
  // fiche, exercice 1 : M = 158, n = 0,5 / 158 = 3,16 × 10⁻³ mol, C = 3,16 × 10⁻² mol/L
  assert.ok(near(0.5 / 158, 3.16e-3) && near(0.5 / 158 / 0.1, 3.16e-2));
  for (const s of ['39 + 55 + 4 \\times 16 = 158', '\\dfrac{0{,}5}{158} = 3{,}16 \\times 10^{-3}', '= 3{,}16 \\times 10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}']) assert.ok(PAGE.includes(s), s);
  // exercice 2 : 0,05 × 0,050 = 2,5 × 10⁻³ mol, × 158 = 0,395 g
  assert.ok(close(0.05 * 0.05 * 158, 0.395));
  assert.ok(PAGE.includes('2{,}5 \\times 10^{-3} \\times 158 = 0{,}395\\ \\mathrm{g}'));
  // exercice 3 : V = 2,0 × 10⁻³ × 100 / 0,20 = 1,0 mL ; exercice 4 : 2 × 10⁻³ mol/L et 0,508 g/L
  assert.ok(close(2e-3 * 100 / 0.2, 1) && close(0.01 * 20 / 100, 2e-3) && close(2e-3 * 254, 0.508));
  for (const s of ['= 1{,}0\\ \\mathrm{mL}', '\\dfrac{0{,}01 \\times 20}{100} = 2 \\times 10^{-3}', '2 \\times 10^{-3} \\times 254 = 0{,}508\\ \\mathrm{g\\cdot L^{-1}}']) assert.ok(PAGE.includes(s), s);
  // livre : 14 (10,0 g/L ; 7,5 g), 15 (9,0 mol/L ; 0,060 mol), 19 (5,0 mL)
  assert.ok(close(2.5 / 0.25, 10) && close(15 * 0.5, 7.5) && close(0.45 / 0.05, 9) && close(0.3 * 0.2, 0.06) && close(5e-3 * 500 / 0.5, 5));
  for (const s of ['= 10{,}0\\ \\mathrm{g\\cdot L^{-1}}', '15 \\times 0{,}50000 = 7{,}5\\ \\mathrm{g}', '= 9{,}0\\ \\mathrm{mol\\cdot L^{-1}}', '0{,}30 \\times 0{,}2000 = 0{,}060\\ \\mathrm{mol}', '\\dfrac{5{,}0 \\times 10^{-3} \\times 500{,}0}{0{,}50} = 5{,}0\\ \\mathrm{mL}']) assert.ok(PAGE.includes(s), s);
  // nouveaux exercices : sérum (2,25 g ; 58,5 ; 0,154 mol/L), échelle de teinte (25,0 ; 10,0 ; 5,0 mL), glucose (S₀ puis S₁)
  assert.ok(close(9 * 0.25, 2.25) && near(9 / 58.5, 0.154) && close(0.05 * 50 / 0.1, 25) && close(0.02 * 50 / 0.1, 10) && close(0.01 * 50 / 0.1, 5));
  assert.ok(close(0.9 / 180, 5e-3) && close(5e-3 / 0.1, 5e-2) && close(5e-2 * 10 / 50, 1e-2) && close(1e-2 * 180, 1.8) && close(5e-2 * 0.01 * 180 / 0.05, 1.8));
  for (const s of ['9{,}0 \\times 0{,}2500 = 2{,}25\\ \\mathrm{g}', '\\dfrac{9{,}0}{58{,}5} = 0{,}154', '= 25{,}0\\ \\mathrm{mL}', '\\dfrac{0{,}900}{180} = 5{,}00 \\times 10^{-3}', '= 1{,}80\\ \\mathrm{g\\cdot L^{-1}}']) assert.ok(PAGE.includes(s), s);
  // les exercices du livre et de la fiche sont tous là, puis trois nouveaux
  for (const id of ['ex-1', 'ex-2', 'ex-3', 'ex-4', 'ex-14', 'ex-15', 'ex-19', 'ex-n1', 'ex-n2', 'ex-n3']) assert.ok(PAGE.includes(`id="${id}"`), id);
});

/* ---------- textes d'un dessin : restent dans le cadre ---------- */
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };
function em(str) { return [...str].reduce((a, ch) => a + (/[\s,.:;'’!|iIl1j()/]/.test(ch) ? 0.3 : /[0-9]/.test(ch) ? 0.58 : /[A-ZΩµ]/.test(ch) ? 0.68 : /[=+−×≈✓]/.test(ch) ? 0.6 : 0.52), 0); }
// tailles des textes (unités du dessin), comme dans style.css : ordinateur, puis téléphone (textes grossis)
const SIZES = { desk: { text: 13, small: 12 }, phone: { text: 14, small: 13 } };
/** Textes d'un dessin avec leur position absolue (les groupes translate(x y) sont pris en compte). */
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
  const m = /^<svg class="fig verre" viewBox="0 0 (\d+) (\d+)" role="img" aria-label="([^"]{20,})">/.exec(s);
  assert.ok(m, s.slice(0, 120));
  assert.doesNotMatch(s, /NaN|undefined|\bnull\b|Infinity/);
  const W = +m[1], H = +m[2], Z = SIZES[screen];
  for (const t of textsOf(s)) {
    const z = /disp|num-t|tag/.test(t.cls) ? Z.small : Z.text;
    const w = Math.max(...t.lines.map((l) => em(l) * z));
    const left = t.anchor === 'end' ? t.x - w : t.anchor === 'middle' ? t.x - w / 2 : t.x;
    const shown = t.lines.join(' / ');
    assert.ok(left >= -1 && left + w <= W + 1, `texte « ${shown} » hors du dessin (${Math.round(left)}–${Math.round(left + w)} sur 0–${W})`);
    assert.ok(t.y - z * 0.8 >= -1 && t.y + (t.lines.length - 1) * 16 + 4 <= H + 1, `texte « ${shown} » hors du dessin en hauteur (y = ${t.y} sur ${H})`);
  }
}

test('dessins : verrerie accessible, textes lisibles qui restent dans le cadre (ordinateur et téléphone)', () => {
  const figs = [F.dissolution(), F.dissolution({ mass: '12,5 g' }), F.dilution(), F.verrerie(), F.menisque()];
  for (const c0 of [0.01, 0.1, 1]) for (const vp of Bank.PIPETTES) for (const vf of Bank.FIOLES) if (vf > vp) figs.push(F.dilutionLive({ c0, vp, vf, cf: c0 * vp / vf }));
  figs.push(F.dilutionLive({ c0: 0.0025, vp: 1, vf: 1000, cf: 2.5e-6 }));
  assert.ok(figs.length > 100);
  figs.forEach((f) => { checkFigure(f, 'desk'); checkFigure(f, 'phone'); });
  // les petits dessins des QCM sont décoratifs : le nom de l'instrument est écrit à côté
  for (const k of ['fiole', 'pipette', 'eprouvette', 'becher']) assert.match(F.mini(k), /^<svg class="fig verre mini" viewBox="0 0 64 96" aria-hidden="true">/);
});

test('dilution en direct : la solution fille est plus claire, la fiole plus grande quand son volume augmente', () => {
  const tints = (s) => [...s.matchAll(/class="liq" style="--p: (\d+)%"/g)].map((m) => +m[1] / 100);
  const a = F.dilutionLive({ c0: 0.1, vp: 10, vf: 100, cf: 0.01 }), t = tints(a);
  // bécher (mère), pipette (mère), fiole (fille)
  assert.equal(t.length, 3);
  assert.equal(t[0], t[1]);
  assert.ok(t[2] < t[0] - 0.15, `fille ${t[2]} vs mère ${t[0]} : nettement plus claire`);
  assert.ok(Bank.tint(0.1, 0.1) > Bank.tint(0.01, 0.1) && Bank.tint(0.01, 0.1) > Bank.tint(0.001, 0.1));
  const width = (s) => { const d = /<path class="glass" d="M([\d.]+) [\d.]+V[\d.]+A([\d.]+)/.exec(s.slice(s.lastIndexOf('class="glass"') - 12)); return +d[2]; };
  assert.ok(width(F.dilutionLive({ c0: 0.1, vp: 10, vf: 1000, cf: 0.001 })) > width(F.dilutionLive({ c0: 0.1, vp: 10, vf: 50, cf: 0.02 })));
  assert.match(a, /aria-label="[^"]*10 mL[^"]*100 mL[^"]*plus claire/);
});

test('évaluation : 8 questions, 20 points, une question sur chaque notion', () => {
  const B = Bank.make(seeded(3));
  for (let i = 0; i < 100; i++) {
    const ex = B.exam();
    assert.equal(ex.length, Bank.EXAM_QUESTIONS);
    assert.equal(ex.reduce((s, q) => s + q.points, 0), 20);
    const kinds = ex.map((q) => q.kind);
    for (const k of ['molaire', 'relation', 'dissolutionMasse', 'dissolutionC', 'dilutionV']) assert.ok(kinds.includes(k), k);
    assert.ok(kinds.some((k) => ['quantite', 'cmol', 'cmass'].includes(k)));
    assert.ok(kinds.some((k) => k === 'dilutionC' || k === 'deuxEtapes'));
    assert.ok(kinds.some((k) => k === 'protocole' || k === 'concept'));
  }
});

test('entraînement : jamais deux fois le même type de suite, tous les types finissent par sortir', () => {
  const B = Bank.make(seeded(5)), seen = new Set();
  let last = null;
  for (let i = 0; i < 1500; i++) {
    const q = B.training();
    assert.notEqual(q.kind, last);
    last = q.kind; seen.add(q.kind);
  }
  assert.deepEqual([...seen].sort(), Object.keys(B.kinds).sort());
});

test('page : chaque carte « à revoir » existe, chaque dessin est fait par la banque, le chapitre est le 8ᵉ', () => {
  const ids = new Set([...PAGE.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]));
  const B = Bank.make(seeded(9));
  for (const [kind, gen] of Object.entries(B.kinds)) for (let i = 0; i < 60; i++) { const q = gen(); assert.ok(ids.has(q.ref), `${kind} : carte #${q.ref} absente`); }
  const wanted = [...PAGE.matchAll(/<figure class="fig-wrap" data-fig="(\w+)">/g)].map((m) => m[1]);
  assert.deepEqual(wanted.sort(), ['dilution', 'dissolution', 'menisque', 'verrerie']);
  const script = PAGE.slice(PAGE.lastIndexOf('<script>'));
  for (const k of wanted) assert.match(script, new RegExp(`\\b${k}: function \\(\\) \\{ return F\\.\\w+\\(`), `dessin ${k} non fait`);
  // préréglages des widgets : les valeurs des exercices (indices des listes de la page)
  assert.match(script, /var CS = \[0\.001, 0\.002, 0\.005, 0\.01, 0\.02, 0\.05, 0\.1, 0\.154, 0\.2, 0\.5\]/);
  assert.match(script, /Exercice 2 · 50 mL de KMnO₄ à 0,05 mol\/L', values: \{ sp: 'KMnO4', ci: 5, vi: 0 \}/);
  assert.equal(Bank.FIOLES[0], 50);
  // le chapitre est le 8ᵉ de la physique de 1re, juste après « Puissance électrique »
  const man = fs.readFileSync(path.join(ROOT, 'assets', 'chapters.js'), 'utf8');
  const sec = man.slice(man.indexOf('"id": "physique-1re"'), man.indexOf('"id": "maths"'));
  const slugs = [...sec.matchAll(/"slug": "([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(slugs.slice(6, 8), ['energie-electrique', 'solutions-aqueuses']);
  assert.match(sec, /"slug": "solutions-aqueuses",\s*"title": "Préparations de solutions aqueuses"/);
});
