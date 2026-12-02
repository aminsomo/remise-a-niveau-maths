/* ==========================================================================
   MODÈLE de banque de questions (à copier vers <matière>/<slug>.js).
   Indiquer ici le chapitre, les parties du cours et les exercices des PDF repris.

   Chaque générateur renvoie :
   - saisie numérique : { type, ask, html, answer, unit, traps: [{ value, msg }], solution, ref? , tol? }
   - QCM (mcq)        : { type, ask, html, choices: [{ html, why }], answer (indice), solution, ref }
   - équation         : { type, ask, html, equation, answer: [coefficients], answerTex, diagnose, solution }
   « traps » = erreurs fréquentes, expliquées à l'élève avant la solution. « ref » = id de la carte
   du cours à revoir. Les figures SVG du chapitre se construisent aussi ici (exportées dans FIG).
   Utilisé par la page (window.ChapterBank) et par les tests (node --test).
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../assets/core.js'));
  else root.ChapterBank = factory(root.CourseCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  var T = C.texNum;
  function m(t) { return '\\(' + t + '\\)'; }
  function steps(list) { return '<ol class="steps-list">' + list.filter(Boolean).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; }
  function ask(what, unit) { return 'Donne ' + what + ' en ' + unit + ', à 3 chiffres significatifs.'; }

  /* ---------- grandeurs colorées (macros de assets/app.js) et unités ---------- */
  var QE = '\\QE', QP = '\\QP', Qt = '\\Qt';
  function W(x) { return T(x, 4) + '\\ \\mathrm{W}'; }
  function Wh(x) { return T(x, 4) + '\\ \\mathrm{Wh}'; }
  function h(x) { return T(x, 4) + '\\ \\mathrm{h}'; }

  var EXAM_QUESTIONS = 8;

  function make(rng) {
    rng = rng || Math.random;
    function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    /** QCM : bonne réponse + distracteurs mélangés ; why = explication d'un distracteur. */
    function mcq(o, right, wrongs) {
      var all = shuffle([{ html: right, ok: true }].concat(wrongs));
      o.choices = all.map(function (c) { return { html: c.html, why: c.why }; });
      o.answer = all.findIndex(function (c) { return c.ok; });
      o.ask = o.ask || 'Choisis la bonne réponse.';
      return o;
    }

    /* ---------- valeurs propres et réalistes, contextes de la vie courante ---------- */
    var APPAREILS = [
      { n: 'Un radiateur', P: [500, 1000, 1500, 2000] },
      { n: 'Un ordinateur', P: [100, 150, 200, 250] },
      { n: 'Un aspirateur', P: [600, 800, 900, 1200] }
    ];
    var DUREES = [0.5, 1.5, 2, 2.5, 3, 4, 6, 8];
    function setup() {
      var a = pick(APPAREILS), P = pick(a.P), t = pick(DUREES);
      return { a: a, P: P, t: t, E: C.roundSig(P * t, 10) };
    }

    /* ---------- un générateur par notion du cours ---------- */
    function energie() {
      var s = setup();
      return {
        type: 'Énergie transférée', ref: 'c-formule', ask: ask('l’énergie E', 'wattheures (Wh)'), unit: 'Wh', answer: s.E,
        html: '<p>' + s.a.n + ' de puissance ' + m(QP + ' = ' + W(s.P)) + ' fonctionne pendant ' + m(Qt + ' = ' + h(s.t)) + '.</p><p>Calcule l’énergie transférée.</p>',
        traps: [{ value: s.P / s.t, msg: 'On <b>multiplie</b> la puissance par la durée : ' + m(QE + ' = ' + QP + ' \\times ' + Qt) + '.' }],
        solution: steps([m(QE + ' = ' + QP + ' \\times ' + Qt), m(QE + ' = ' + T(s.P, 4) + ' \\times ' + T(s.t) + ' = ' + Wh(s.E))])
      };
    }
    function puissance() {
      var s = setup();
      return {
        type: 'Puissance', ref: 'c-formule', ask: ask('la puissance P', 'watts (W)'), unit: 'W', answer: s.P,
        html: '<p>' + s.a.n + ' a transféré ' + m(QE + ' = ' + Wh(s.E)) + ' en ' + m(Qt + ' = ' + h(s.t)) + '.</p><p>Calcule sa puissance.</p>',
        traps: [{ value: s.E * s.t, msg: m(QP + ' = \\dfrac{' + QE + '}{' + Qt + '}') + ' : on <b>divise</b> par la durée.' }],
        solution: steps([m(QP + ' = \\dfrac{' + QE + '}{' + Qt + '}'), m(QP + ' = \\dfrac{' + T(s.E, 4) + '}{' + T(s.t) + '} = ' + W(s.P))])
      };
    }
    function duree() {
      var s = setup();
      return {
        type: 'Durée', ref: 'c-formule', ask: ask('la durée Δt', 'heures (h)'), unit: 'h', answer: s.t,
        html: '<p>' + s.a.n + ' de puissance ' + m(QP + ' = ' + W(s.P)) + ' a transféré ' + m(QE + ' = ' + Wh(s.E)) + '.</p><p>Calcule la durée de fonctionnement.</p>',
        traps: [{ value: s.P / s.E, msg: 'C’est l’inverse : ' + m(Qt + ' = \\dfrac{' + QE + '}{' + QP + '}') + '.' }],
        solution: steps([m(Qt + ' = \\dfrac{' + QE + '}{' + QP + '}'), m(Qt + ' = \\dfrac{' + T(s.E, 4) + '}{' + T(s.P, 4) + '} = ' + h(s.t))])
      };
    }
    function unite() {
      return mcq({ type: 'Unités', ref: 'c-tableau', html: '<p>L’énergie transférée peut s’exprimer en :</p>', solution: '<p>En <b>wattheures</b> (Wh) : une puissance en W multipliée par une durée en h.</p>' },
        'wattheures (Wh)', [{ html: 'watts (W)', why: 'Le watt est l’unité de la <b>puissance</b>.' }, { html: 'watts par heure (W/h)', why: 'On multiplie la puissance par la durée, on ne divise pas.' }]);
    }

    /* ---------- tirage ---------- */
    var RAW = { energie: energie, puissance: puissance, duree: duree, unite: unite };
    /** Un piège à moins de 3 % de la bonne réponse se confondrait avec un arrondi : on l'écarte. */
    function tag(kind, o) {
      o.kind = kind;
      if (o.traps) o.traps = o.traps.filter(function (t) { return isFinite(t.value) && Math.abs(t.value - o.answer) > 0.03 * Math.abs(o.answer) + (o.tol || 0); });
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { energie: 3, puissance: 3, duree: 3, unite: 1 };
    var last = null;
    /** Question d'entraînement : tirage pondéré, jamais deux fois le même type de suite. */
    function training() {
      var keys = Object.keys(WEIGHTS).filter(function (k) { return k !== last; });
      var total = keys.reduce(function (s, k) { return s + WEIGHTS[k]; }, 0), r = rng() * total, choice = keys[0];
      for (var i = 0; i < keys.length; i++) { r -= WEIGHTS[keys[i]]; if (r < 0) { choice = keys[i]; break; } }
      last = choice;
      return KINDS[choice]();
    }
    /** Copie d'évaluation : EXAM_QUESTIONS questions, 20 points. */
    function exam() {
      function pts(kind, p) { var o = KINDS[kind](); o.points = p; return o; }
      return [pts('energie', 2), pts('puissance', 2), pts('duree', 3), pts('unite', 2), pts('energie', 3), pts('puissance', 3), pts('duree', 3), pts('unite', 2)];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return { make: make, EXAM_QUESTIONS: EXAM_QUESTIONS };
});
