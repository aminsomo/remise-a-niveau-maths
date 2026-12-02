// Modèle de chapitre scientifique (templates/chapitre-sciences-modele.js).
// Pour un nouveau chapitre : copier vers tests/js/chapitre-<slug>.test.js, charger <matière>/<slug>.js
// et refaire CHAQUE calcul de CHAQUE type de question à partir de l'énoncé. Lancer : node --test tests/js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../assets/core.js');
const Bank = require('../../templates/chapitre-sciences-modele.js');

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Valeur qui suit « grandeur = » dans l'énoncé (nombre écrit par texNum). */
function grab(html, q) {
  const m = new RegExp('\\\\' + q + ' = ((?:[\\d{},]|\\\\,)+)').exec(html);
  assert.ok(m, `« \\${q} » introuvable dans ${html}`);
  return Number(m[1].replace(/\{,\}/g, '.').replace(/\\,/g, ''));
}
const SOLVE = {
  energie: (h) => grab(h, 'QP') * grab(h, 'Qt'),
  puissance: (h) => grab(h, 'QE') / grab(h, 'Qt'),
  duree: (h) => grab(h, 'QE') / grab(h, 'QP')
};

test('chaque type de question : texte propre, solution, réponse recalculée depuis l’énoncé', () => {
  const bank = Bank.make(seeded(1));
  for (const [kind, gen] of Object.entries(bank.kinds)) {
    for (let i = 0; i < 100; i++) {
      const q = gen();
      for (const s of [q.html, q.solution]) {
        assert.ok(s, kind);
        assert.equal(s.split('\\(').length, s.split('\\)').length, `${kind} : \\( \\) déséquilibrés`);
        assert.doesNotMatch(s, /NaN|undefined|Infinity/, kind);
      }
      if (q.choices) { assert.ok(q.choices[q.answer], kind); continue; }
      assert.ok(Math.abs(q.answer - SOLVE[kind](q.html)) <= 1e-9 * q.answer, `${kind} : ${q.html}`);
      const typed = String(Number(q.answer.toPrecision(3))).replace('.', ',');
      assert.ok(C.isCorrect(C.parseNum(typed), q.answer, q.tol), `${kind} : ${typed} refusé`);
      for (const t of q.traps) assert.ok(!C.isCorrect(t.value, q.answer, q.tol), `${kind} : piège confondu`);
    }
  }
});

test('évaluation : EXAM_QUESTIONS questions, 20 points', () => {
  const copy = Bank.make(seeded(2)).exam();
  assert.equal(copy.length, Bank.EXAM_QUESTIONS);
  assert.equal(copy.reduce((s, q) => s + q.points, 0), 20);
});

test('entraînement : jamais deux fois le même type de suite', () => {
  const bank = Bank.make(seeded(3));
  let last = null;
  for (let i = 0; i < 200; i++) { const q = bank.training(); assert.notEqual(q.kind, last); last = q.kind; }
});
