/* ==========================================================================
   Chapitre 8 — Préparations de solutions aqueuses : verrerie dessinée (SVG) et
   banque de questions paramétrées.
   Inspirée du cours (mole et quantité de matière, masses molaires atomique et
   moléculaire, solution, soluté, solvant, concentrations massique Cm = m / V et
   molaire C = n / V, Cm = C × M, dissolution d'un solide, dilution
   C_mère × V_prélevé = C_fille × V_fille, protocoles et verrerie) et des exercices :
   fiche du chapitre 8 (exercice 1 : 0,5 g de KMnO₄ dans une fiole jaugée de 100 mL ;
   exercice 2 : masse de KMnO₄ à peser ; exercice 3 : volume de diiode à prélever ;
   exercice 4 : dilution, concentrations molaire et massique) et livre (exercice 14 :
   concentration massique ; exercice 15 : concentration molaire ; exercice 19 :
   dilution de l'eau oxygénée, verrerie et protocole).

   Les dessins de verrerie (fiole jaugée, pipette jaugée, bécher, éprouvette, balance)
   servent au cours, aux exemples, au graphique « Manipuler » et aux questions.
   Chaque générateur de question renvoie { type, ask, html, answer, unit, traps, solution }
   (ou, pour un QCM, { type, ask, html, choices, answer, solution }).
   Les « pièges » sont les erreurs fréquentes : elles sont expliquées à l'élève
   avant la solution complète.
   Utilisé par la page (window.ChapterBank) et par les tests (node --test).
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../assets/core.js'));
  else root.ChapterBank = factory(root.CourseCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  var T = C.texNum;

  /* =====================================================================
     Chimie : masses molaires atomiques, formules, espèces
     ===================================================================== */
  // masses molaires atomiques (g·mol⁻¹) : celles des fiches (K = 39, Mn = 55, O = 16, I = 127)
  var MA = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 63.5, Zn: 65.4, Ag: 108, I: 127 };
  var NA = 6.0e23; // constante d'Avogadro (mol⁻¹), valeur du cours
  /** « C6H12O6 » → [['C', 6], ['H', 12], ['O', 6]] (ordre de la formule). */
  function atoms(f) {
    var out = [], re = /([A-Z][a-z]?)(\d*)/g, mm;
    while ((mm = re.exec(f))) out.push([mm[1], mm[2] ? +mm[2] : 1]);
    return out;
  }
  /** Masse molaire moléculaire (g·mol⁻¹). */
  function molar(f) { return C.roundSig(atoms(f).reduce(function (s, a) { return s + a[1] * MA[a[0]]; }, 0), 10); }
  /** Somme des masses atomiques en oubliant les indices (erreur fréquente). */
  function molarOnce(f) { return C.roundSig(atoms(f).reduce(function (s, a) { return s + MA[a[0]]; }, 0), 10); }
  /** Formule en LaTeX (dans \mathrm{…}) : C_{6}H_{12}O_{6}. */
  function ftex(f) { return atoms(f).map(function (a) { return a[0] + (a[1] > 1 ? '_{' + a[1] + '}' : ''); }).join(''); }
  function mr(f) { return '\\mathrm{' + ftex(f) + '}'; }
  var SUBN = '₀₁₂₃₄₅₆₇₈₉';
  /** Formule en texte : C₆H₁₂O₆. */
  function fu(f) { return f.replace(/\d/g, function (d) { return SUBN[d]; }); }

  /**
   * Espèces des questions. look : aspect du solide ; use : contexte de la vie courante ;
   * cmin, cmax : concentrations molaires réalistes (mol·L⁻¹) ; molec : espèce moléculaire
   * (on peut compter des molécules) ; liquid : on ne la pèse pas (seulement dilution).
   */
  var SPECIES = {
    KMnO4: { f: 'KMnO4', n: 'permanganate de potassium', look: 'des cristaux violets', use: 'un antiseptique', tint: 'violette', cmin: 0.001, cmax: 0.05 },
    I2: { f: 'I2', n: 'diiode', look: 'des cristaux gris-noir', use: 'le principe actif de la teinture d’iode', tint: 'brune', cmin: 0.001, cmax: 0.05, molec: true },
    NaCl: { f: 'NaCl', n: 'chlorure de sodium', look: 'du sel fin', use: 'le sel de cuisine', cmin: 0.05, cmax: 2 },
    glucose: { f: 'C6H12O6', n: 'glucose', look: 'une poudre blanche', use: 'le sucre qui circule dans le sang', cmin: 0.01, cmax: 1, molec: true },
    saccharose: { f: 'C12H22O11', n: 'saccharose', look: 'du sucre en poudre', use: 'le sucre de table', cmin: 0.01, cmax: 1, molec: true },
    CuSO4: { f: 'CuSO4', n: 'sulfate de cuivre', look: 'une poudre blanche', use: 'un fongicide utilisé sur la vigne', tint: 'bleue', cmin: 0.01, cmax: 0.5 },
    NaOH: { f: 'NaOH', n: 'hydroxyde de sodium', look: 'des pastilles blanches', use: 'la soude, qui débouche les canalisations', cmin: 0.01, cmax: 1 },
    cafeine: { f: 'C8H10N4O2', n: 'caféine', fem: true, look: 'une poudre blanche', use: 'présente dans le café et les boissons énergisantes', cmin: 0.001, cmax: 0.05, molec: true },
    vitC: { f: 'C6H8O6', n: 'acide ascorbique', look: 'une poudre blanche', use: 'la vitamine C', cmin: 0.005, cmax: 0.5, molec: true },
    uree: { f: 'CH4N2O', n: 'urée', look: 'des cristaux blancs', use: 'un engrais azoté', cmin: 0.05, cmax: 2, molec: true },
    KCl: { f: 'KCl', n: 'chlorure de potassium', look: 'des cristaux blancs', use: 'un substitut du sel de cuisine', cmin: 0.05, cmax: 2 },
    H2O2: { f: 'H2O2', n: 'peroxyde d’hydrogène', use: 'l’eau oxygénée, un désinfectant', cmin: 0.01, cmax: 1, molec: true, liquid: true },
    acide: { f: 'C2H4O2', n: 'acide éthanoïque', use: 'l’acide du vinaigre', cmin: 0.01, cmax: 1, molec: true, liquid: true }
  };
  Object.keys(SPECIES).forEach(function (k) { SPECIES[k].key = k; SPECIES[k].M = molar(SPECIES[k].f); });
  var SOLIDS = Object.keys(SPECIES).filter(function (k) { return !SPECIES[k].liquid; }).map(function (k) { return SPECIES[k]; });
  var ALL = Object.keys(SPECIES).map(function (k) { return SPECIES[k]; });
  var MOLEC = ALL.filter(function (s) { return s.molec; });

  /* ---------- verrerie : les volumes qui existent au laboratoire ---------- */
  var PIPETTES = [1, 2, 5, 10, 20, 25, 50];          // pipettes jaugées (mL)
  var FIOLES = [50, 100, 200, 250, 500, 1000];        // fioles jaugées (mL)

  /* ---------- articles avec élision ---------- */
  function vowel(n) { return /^[aeéèêiouyh]/i.test(n); }
  function de(s) { return (vowel(s.n) ? 'd’' : 'de ') + s.n; }
  function du(s) { return vowel(s.n) ? 'de l’' + s.n : (s.fem ? 'de la ' : 'du ') + s.n; }
  function le(s) { return vowel(s.n) ? 'l’' + s.n : (s.fem ? 'la ' : 'le ') + s.n; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* =====================================================================
     Écriture des nombres et des grandeurs (LaTeX)
     ===================================================================== */
  function m(t) { return '\\(' + t + '\\)'; }
  /** Nombre « de chimiste » : 2,5 × 10⁻³ sous 0,01, sinon 0,0316 ; 3 chiffres significatifs. */
  function cx(x, sig) {
    sig = sig || 3;
    if (x !== 0 && Math.abs(x) < 0.01) {
      var e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), man = C.roundSig(x / Math.pow(10, e), sig);
      if (Math.abs(man) >= 10) { man = C.roundSig(man / 10, sig); e++; }
      return T(man, sig) + '\\times 10^{' + e + '}';
    }
    return T(x, sig);
  }
  var UM = '\\ \\mathrm{g\\cdot mol^{-1}}', UC = '\\ \\mathrm{mol\\cdot L^{-1}}', UCM = '\\ \\mathrm{g\\cdot L^{-1}}';
  function gM(x) { return T(x, 4) + UM; }
  function mol(x, sig) { return cx(x, sig) + '\\ \\mathrm{mol}'; }
  function conc(x, sig) { return cx(x, sig) + UC; }
  function cmass(x, sig) { return cx(x, sig) + UCM; }
  function g(x, sig) { return cx(x, sig) + '\\ \\mathrm{g}'; }
  function mL(x) { return T(x, 4) + '\\ \\mathrm{mL}'; }
  function L(x) { return cx(x, 4) + '\\ \\mathrm{L}'; }
  /** Grandeurs colorées : quantité de matière, masse, masse molaire, volume, concentrations. */
  var Qn = '\\Qn', Qm = '\\Qm', QM = '\\QM', QV = '\\QV', QC = '\\QC', QCm = '\\QCm';
  var Cmere = '\\QCmere', Cfille = '\\QCfille', Vp = '\\QVp', Vf = '\\QVf';
  function steps(list) { return '<ol class="steps-list">' + list.filter(Boolean).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; }
  function ask(what, unit) { return 'Donne ' + what + ' en ' + unit + ', à 3 chiffres significatifs.'; }
  function data(list) { return '<p class="note">Données : ' + list.join(' ; ') + '.</p>'; }
  /** Données de masses molaires atomiques pour une formule : M(K) = 39 g·mol⁻¹ ; … */
  function dataM(f) { return atoms(f).map(function (a) { return m(QM + '(\\mathrm{' + a[0] + '}) = ' + T(MA[a[0]], 4) + UM); }); }
  /** M(KMnO₄) = M(K) + M(Mn) + 4 × M(O) = 39 + 55 + 4 × 16 = 158 g·mol⁻¹ */
  function molarLine(f) {
    var A = atoms(f);
    var sym = A.map(function (a) { return (a[1] > 1 ? a[1] + ' \\times ' : '') + QM + '(\\mathrm{' + a[0] + '})'; }).join(' + ');
    var num = A.map(function (a) { return (a[1] > 1 ? a[1] + ' \\times ' : '') + T(MA[a[0]], 4); }).join(' + ');
    return m(QM + '(' + mr(f) + ') = ' + sym) + ', soit ' + m(QM + ' = ' + num + ' = ' + gM(molar(f)));
  }

  /* =====================================================================
     Dessins de verrerie (SVG). Verre à l'encre du texte, solution en bleu (couleur
     de la concentration) d'autant plus foncée qu'elle est concentrée.
     ===================================================================== */
  function r1(x) { return String(Math.round(x * 10) / 10); }
  function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /** Texte d'une ou plusieurs lignes (séparées par \n), centré par défaut. */
  function text(x, y, s, anchor, cls) {
    var lines = String(s).split('\n');
    var body = xml(lines[0]) + lines.slice(1).map(function (l, i) { return '<tspan x="' + r1(x) + '" y="' + r1(y + 16 * (i + 1)) + '">' + xml(l) + '</tspan>'; }).join('');
    return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor && anchor !== 'start' ? ' text-anchor="' + anchor + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</text>';
  }
  /** Opacité de la teinte d'une solution : comme l'absorbance, elle sature (1 − 10^(−k·c)). */
  function tint(c, cref) {
    if (!(c > 0)) return 0;
    var x = Math.min(c / (cref || 1), 4);
    return Math.max(0.05, Math.min(0.9, 1 - Math.pow(10, -0.85 * x)));
  }
  /** Teinte d'une solution : part (en %) du bleu de la concentration dans le mélange avec l'eau (--water). */
  function liqStyle(a) { return ' style="--p: ' + Math.round(a * 100) + '%"'; }
  /**
   * Fiole jaugée posée en (cx, b) : corps rond de rayon r, col de demi-largeur a.
   * o : { level: 'jauge' | 'deuxtiers' | y | null, a: opacité de la teinte, stopper, funnel, label }
   */
  function fiole(cx, b, r, o) {
    o = o || {};
    var a = Math.max(4, r * 0.2), cyc = b - r * 0.78, yj = cyc - Math.sqrt(r * r - a * a), top = yj - Math.max(34, r * 1.55), bx = r * 0.626;
    var tj = top + (yj - top) * 0.36, s = '';
    var L = o.level === 'jauge' ? tj : o.level === 'deuxtiers' ? cyc - r * 0.42 : o.level;
    if (L !== undefined && L !== null) {
      var d;
      if (L < yj) {
        d = 'M' + r1(cx - a) + ' ' + r1(L) + 'V' + r1(yj) + 'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx - bx) + ' ' + r1(b) + 'H' + r1(cx + bx) +
          'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx + a) + ' ' + r1(yj) + 'V' + r1(L) + 'Z';
      } else {
        var dx = Math.sqrt(Math.max(0, r * r - (L - cyc) * (L - cyc)));
        d = 'M' + r1(cx - dx) + ' ' + r1(L) + 'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx - bx) + ' ' + r1(b) + 'H' + r1(cx + bx) +
          'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx + dx) + ' ' + r1(L) + 'Z';
      }
      s += '<path class="liq"' + liqStyle(o.a === undefined ? 0.14 : o.a) + ' d="' + d + '"/>';
    }
    s += '<path class="glass" d="M' + r1(cx - a) + ' ' + r1(top) + 'V' + r1(yj) + 'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx - bx) + ' ' + r1(b) + 'H' + r1(cx + bx) +
      'A' + r1(r) + ' ' + r1(r) + ' 0 0 0 ' + r1(cx + a) + ' ' + r1(yj) + 'V' + r1(top) + 'M' + r1(cx - a - 3) + ' ' + r1(top) + 'H' + r1(cx - a) + 'M' + r1(cx + a) + ' ' + r1(top) + 'H' + r1(cx + a + 3) + '"/>';
    s += '<path class="jauge" d="M' + r1(cx - a - 4) + ' ' + r1(tj) + 'H' + r1(cx + a + 4) + '"/>';
    if (o.stopper) s += '<path class="stopper" d="M' + r1(cx - a - 1) + ' ' + r1(top - 9) + 'H' + r1(cx + a + 1) + 'V' + r1(top + 6) + 'H' + r1(cx - a - 1) + 'Z"/>';
    if (o.funnel) {
      var fy = top - 20;
      s += '<path class="glass" d="M' + r1(cx - 17) + ' ' + r1(fy) + 'H' + r1(cx + 17) + 'L' + r1(cx + 2.5) + ' ' + r1(fy + 17) + 'V' + r1(top + 14) + 'M' + r1(cx - 2.5) + ' ' + r1(top + 14) + 'V' + r1(fy + 17) + 'L' + r1(cx - 17) + ' ' + r1(fy) + '"/>';
      s += '<path class="solid" d="M' + r1(cx - 8) + ' ' + r1(fy + 6) + 'Q' + r1(cx) + ' ' + r1(fy - 4) + ' ' + r1(cx + 8) + ' ' + r1(fy + 6) + 'Z"/>';
    }
    return { s: s, top: top, tj: tj, cyc: cyc, b: b, r: r, a: a };
  }
  /**
   * Pipette jaugée verticale, sommet de la propipette en (cx, top), échelle k.
   * o : { full : remplie jusqu'au trait de jauge, rest : un reste dans la pointe, drop : une goutte, a : teinte }
   */
  function pipette(cx, top, o) {
    o = o || {};
    var k = o.k || 1, t1 = top + 24 * k, b1 = t1 + 42 * k, b2 = b1 + 38 * k, tip = b2 + 46 * k, tj = t1 + 16 * k, s = '';
    // profil (ordonnée, demi-largeur) du haut vers la pointe
    var P = [[t1, 3.2], [b1, 3.2], [b1 + 7 * k, 8.5], [b2 - 7 * k, 8.5], [b2, 3.2], [tip, 1.1]];
    function half(y) {
      for (var i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
      return P[P.length - 1][1];
    }
    function side(from, sign) {
      var pts = [[from, half(from)]].concat(P.filter(function (p) { return p[0] > from; }));
      return pts.map(function (p) { return r1(cx + sign * p[1]) + ' ' + r1(p[0]); });
    }
    if (o.full || o.rest) {
      var lv = o.rest ? b2 + 24 * k : tj, left = side(lv, -1), right = side(lv, 1).reverse();
      s += '<path class="liq"' + liqStyle(o.a === undefined ? 0.5 : o.a) + ' d="M' + left.join('L') + 'L' + right.join('L') + 'Z"/>';
    }
    var outL = side(t1, -1), outR = side(t1, 1);
    s += '<path class="glass" d="M' + outL.join('L') + 'M' + outR.join('L') + '"/>';
    s += '<path class="jauge" d="M' + r1(cx - 7.2) + ' ' + r1(tj) + 'H' + r1(cx + 7.2) + '"/>';
    // propipette (poire) sur le haut de la pipette
    s += '<path class="bulb" d="M' + r1(cx - 4) + ' ' + r1(t1 + 2) + 'V' + r1(t1 - 5 * k) + 'C' + r1(cx - 12) + ' ' + r1(t1 - 8 * k) + ' ' + r1(cx - 11) + ' ' + r1(top) + ' ' + r1(cx) + ' ' + r1(top) +
      'C' + r1(cx + 11) + ' ' + r1(top) + ' ' + r1(cx + 12) + ' ' + r1(t1 - 8 * k) + ' ' + r1(cx + 4) + ' ' + r1(t1 - 5 * k) + 'V' + r1(t1 + 2) + 'Z"/>';
    if (o.drop) s += '<path class="liq"' + liqStyle(o.a === undefined ? 0.5 : o.a) + ' d="M' + r1(cx) + ' ' + r1(tip + 4) + 'q-3.2 5.5 0 7.5q3.2 -2 0 -7.5Z"/>';
    return { s: s, tip: tip, tj: tj, b1: b1, b2: b2 };
  }
  /** Bécher de largeur w, posé en (x, b) (coin bas gauche), hauteur h, liquide jusqu'à la fraction f. */
  function becher(x, b, w, h, f, a) {
    var s = '', top = b - h;
    if (f > 0) {
      var y = b - h * f;
      s += '<path class="liq"' + liqStyle(a === undefined ? 0.5 : a) + ' d="M' + r1(x) + ' ' + r1(y) + 'V' + r1(b - 5) + 'Q' + r1(x) + ' ' + r1(b) + ' ' + r1(x + 5) + ' ' + r1(b) + 'H' + r1(x + w - 5) + 'Q' + r1(x + w) + ' ' + r1(b) + ' ' + r1(x + w) + ' ' + r1(b - 5) + 'V' + r1(y) + 'Z"/>';
    }
    s += '<path class="glass" d="M' + r1(x - 5) + ' ' + r1(top - 4) + 'Q' + r1(x) + ' ' + r1(top - 3) + ' ' + r1(x) + ' ' + r1(top + 4) + 'V' + r1(b - 5) + 'Q' + r1(x) + ' ' + r1(b) + ' ' + r1(x + 5) + ' ' + r1(b) + 'H' + r1(x + w - 5) + 'Q' + r1(x + w) + ' ' + r1(b) + ' ' + r1(x + w) + ' ' + r1(b - 5) + 'V' + r1(top) + '"/>';
    return s;
  }
  /** Éprouvette graduée : cylindre étroit sur un pied, graduations. */
  function eprouvette(cx, b, h, f, a) {
    var w = 9, top = b - h, s = '', i;
    if (f > 0) s += '<path class="liq"' + liqStyle(a === undefined ? 0.2 : a) + ' d="M' + r1(cx - w) + ' ' + r1(b - 6 - (h - 12) * f) + 'V' + r1(b - 6) + 'H' + r1(cx + w) + 'V' + r1(b - 6 - (h - 12) * f) + 'Z"/>';
    s += '<path class="glass" d="M' + r1(cx - w - 4) + ' ' + r1(top - 3) + 'L' + r1(cx - w) + ' ' + r1(top + 2) + 'V' + r1(b - 6) + 'H' + r1(cx + w) + 'V' + r1(top) + 'M' + r1(cx - 20) + ' ' + r1(b) + 'H' + r1(cx + 20) + 'M' + r1(cx - 15) + ' ' + r1(b) + 'L' + r1(cx - w) + ' ' + r1(b - 6) + 'M' + r1(cx + 15) + ' ' + r1(b) + 'L' + r1(cx + w) + ' ' + r1(b - 6) + '"/>';
    var tk = '';
    for (i = 1; i <= 8; i++) { var y = b - 6 - (h - 14) * i / 9; tk += 'M' + r1(cx - w) + ' ' + r1(y) + 'h' + (i % 2 ? 4 : 7); }
    return s + '<path class="tick" d="' + tk + '"/>';
  }
  /** Balance électronique (coin bas gauche en (x, b)) : plateau, coupelle, solide, affichage. */
  function balance(x, b, shown) {
    var s = '<rect class="body" x="' + r1(x) + '" y="' + r1(b - 34) + '" width="104" height="34" rx="5"/>';
    s += '<rect class="screen" x="' + r1(x + 18) + '" y="' + r1(b - 25) + '" width="68" height="17" rx="2"/>';
    s += text(x + 52, b - 12.5, shown, 'middle', 'disp');
    s += '<path class="glass" d="M' + r1(x + 22) + ' ' + r1(b - 40) + 'H' + r1(x + 82) + 'M' + r1(x + 52) + ' ' + r1(b - 40) + 'V' + r1(b - 34) + '"/>';
    s += '<path class="glass" d="M' + r1(x + 30) + ' ' + r1(b - 52) + 'Q' + r1(x + 52) + ' ' + r1(b - 38) + ' ' + r1(x + 74) + ' ' + r1(b - 52) + '"/>';
    s += '<path class="solid" d="M' + r1(x + 40) + ' ' + r1(b - 47) + 'Q' + r1(x + 52) + ' ' + r1(b - 60) + ' ' + r1(x + 64) + ' ' + r1(b - 47) + 'Q' + r1(x + 52) + ' ' + r1(b - 43) + ' ' + r1(x + 40) + ' ' + r1(b - 47) + 'Z"/>';
    return s;
  }
  /** Pissette d'eau distillée (coin bas gauche en (x, b)), bec vers la droite. */
  function pissette(x, b) {
    return '<path class="glass" d="M' + r1(x) + ' ' + r1(b) + 'V' + r1(b - 34) + 'Q' + r1(x) + ' ' + r1(b - 42) + ' ' + r1(x + 8) + ' ' + r1(b - 42) + 'H' + r1(x + 18) + 'Q' + r1(x + 26) + ' ' + r1(b - 42) + ' ' + r1(x + 26) + ' ' + r1(b - 34) + 'V' + r1(b) + 'Z' +
      'M' + r1(x + 11) + ' ' + r1(b - 42) + 'V' + r1(b - 52) + 'Q' + r1(x + 13) + ' ' + r1(b - 60) + ' ' + r1(x + 30) + ' ' + r1(b - 56) + '"/>' +
      '<path class="liq"' + liqStyle(0.12) + ' d="M' + r1(x + 1) + ' ' + r1(b - 22) + 'V' + r1(b - 1) + 'H' + r1(x + 25) + 'V' + r1(b - 22) + 'Z"/>';
  }
  /** Deux flèches courbes autour d'un point : « agiter ». */
  function agiter(cx, cy, rr) {
    return '<g class="mk"><path d="M' + r1(cx - rr) + ' ' + r1(cy - 6) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + r1(cx + rr * 0.55) + ' ' + r1(cy - rr * 0.85) + '"/>' +
      '<path class="hd" d="M' + r1(cx + rr * 0.55 + 6) + ' ' + r1(cy - rr * 0.85 + 1) + 'l-7 -5l1 8z"/>' +
      '<path d="M' + r1(cx + rr) + ' ' + r1(cy + 6) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + r1(cx - rr * 0.55) + ' ' + r1(cy + rr * 0.85) + '"/>' +
      '<path class="hd" d="M' + r1(cx - rr * 0.55 - 6) + ' ' + r1(cy + rr * 0.85 - 1) + 'l7 5l-1 -8z"/></g>';
  }
  function badge(x, y, k) { return '<circle class="num" cx="' + r1(x) + '" cy="' + r1(y) + '" r="10"/>' + text(x, y + 4.5, String(k), 'middle', 'num-t'); }
  function svgLab(w, h, label, body, cls) {
    return '<svg class="fig verre' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + xml(label) + '">' + body + '</svg>';
  }
  /** Œil (vu de profil, regardant vers la droite) centré en (x, y). */
  function eye(x, y) {
    return '<g class="eye"><path d="M' + r1(x - 11) + ' ' + r1(y) + 'Q' + r1(x) + ' ' + r1(y - 9) + ' ' + r1(x + 11) + ' ' + r1(y) + 'Q' + r1(x) + ' ' + r1(y + 9) + ' ' + r1(x - 11) + ' ' + r1(y) + 'Z"/>' +
      '<circle cx="' + r1(x + 3) + '" cy="' + r1(y) + '" r="3.2"/></g>';
  }
  /** Flèche courbe (de (x1, y1) à (x2, y2), bombée vers le haut). */
  function curved(x1, y1, x2, y2, bend) {
    var mx = (x1 + x2) / 2, my = Math.min(y1, y2) - (bend || 18), ang = Math.atan2(y2 - my, x2 - mx);
    var hx = x2 - 8 * Math.cos(ang), hy = y2 - 8 * Math.sin(ang), px = -Math.sin(ang) * 4, py = Math.cos(ang) * 4;
    return '<g class="mk"><path d="M' + r1(x1) + ' ' + r1(y1) + 'Q' + r1(mx) + ' ' + r1(my) + ' ' + r1(hx) + ' ' + r1(hy) + '"/>' +
      '<path class="hd" d="M' + r1(x2) + ' ' + r1(y2) + 'L' + r1(hx + px) + ' ' + r1(hy + py) + 'L' + r1(hx - px) + ' ' + r1(hy - py) + 'Z"/></g>';
  }
  /** Concentration écrite en texte (figures) : 2,5 × 10⁻³ sous 0,01. */
  function cxt(x) {
    if (x !== 0 && Math.abs(x) < 0.01) {
      var e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), man = C.roundSig(x / Math.pow(10, e), 3);
      return C.fmtNum(man, 3) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; });
    }
    return C.fmtNum(x, 3);
  }

  /* =====================================================================
     Les dessins du chapitre
     ===================================================================== */
  var FIG = {};
  var PW = 160, PH = 178; // panneau d'une étape de protocole (grille 2 × 2)
  function panel(i, cap, body) {
    var x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    return '<g transform="translate(' + x0 + ' ' + y0 + ')">' + body + badge(14, 14, i + 1) + text(PW / 2, 146, cap, 'middle', 'cap') + '</g>';
  }
  /**
   * Dissolution (cours, partie III.1) : peser, introduire, eau aux 2/3 et agiter, compléter au trait de jauge et agiter.
   * o : { mass : texte affiché par la balance, a : teinte de la solution }
   */
  FIG.dissolution = function (o) {
    o = o || {};
    var a = o.a === undefined ? 0.45 : o.a, s = '';
    s += panel(0, 'Peser le solide\ndans une coupelle', balance(28, 120, o.mass || '0,508 g'));
    var f2 = fiole(80, 128, 25, { funnel: true });
    s += panel(1, 'L’introduire dans la\nfiole (entonnoir)', f2.s);
    var f3 = fiole(92, 128, 25, { level: 'deuxtiers', a: a });
    s += panel(2, 'Eau distillée aux\n2/3, puis agiter', pissette(16, 128) + f3.s + agiter(140, f3.cyc - 2, 11));
    var f4 = fiole(92, 128, 25, { level: 'jauge', a: a, stopper: true });
    s += panel(3, 'Compléter au trait\nde jauge, agiter', f4.s + eye(36, f4.tj) + '<path class="sight" d="M' + r1(49) + ' ' + r1(f4.tj) + 'H' + r1(92 - f4.a - 5) + '"/>' + agiter(140, f4.cyc - 2, 11));
    return svgLab(2 * PW, 2 * PH, o.label || 'Les quatre étapes d’une dissolution. 1 : peser la masse de solide dans une coupelle, sur une balance. 2 : l’introduire dans la fiole jaugée à l’aide d’un entonnoir. 3 : ajouter de l’eau distillée jusqu’aux deux tiers, puis agiter pour dissoudre le solide. 4 : compléter avec de l’eau distillée jusqu’au trait de jauge, l’œil à la hauteur du trait, boucher et agiter.', s);
  };
  /** Dilution (cours, partie III.2) : prélever à la pipette jaugée, verser, eau aux 2/3 et agiter, compléter et agiter. */
  FIG.dilution = function (o) {
    o = o || {};
    var am = o.am === undefined ? 0.62 : o.am, af = o.af === undefined ? 0.2 : o.af, s = '';
    var p1 = pipette(96, 10, { k: 0.74, full: true, a: am });
    s += panel(0, 'Prélever avec une\npipette jaugée', becher(62, 128, 66, 44, 0.62, am) + p1.s);
    var p2 = pipette(42, 12, { k: 0.66, rest: true, drop: true, a: am }), f2 = fiole(112, 128, 24, { level: 120, a: am });
    s += panel(1, 'Verser dans la\nfiole jaugée', p2.s + f2.s + curved(52, p2.tip - 4, 112, f2.top - 6, 16));
    var f3 = fiole(92, 128, 25, { level: 'deuxtiers', a: af });
    s += panel(2, 'Eau distillée aux\n2/3, puis agiter', pissette(16, 128) + f3.s + agiter(140, f3.cyc - 2, 11));
    var f4 = fiole(92, 128, 25, { level: 'jauge', a: af, stopper: true });
    s += panel(3, 'Compléter au trait\nde jauge, agiter', f4.s + eye(36, f4.tj) + '<path class="sight" d="M' + r1(49) + ' ' + r1(f4.tj) + 'H' + r1(92 - f4.a - 5) + '"/>' + agiter(140, f4.cyc - 2, 11));
    return svgLab(2 * PW, 2 * PH, o.label || 'Les quatre étapes d’une dilution. 1 : prélever le volume de solution mère avec une pipette jaugée munie d’une propipette. 2 : le verser dans la fiole jaugée. 3 : ajouter de l’eau distillée jusqu’aux deux tiers, puis agiter. 4 : compléter avec de l’eau distillée jusqu’au trait de jauge, l’œil à la hauteur du trait, boucher et agiter. La solution fille est plus claire que la solution mère : elle est moins concentrée.', s);
  };
  /** La verrerie : précise (fiole jaugée, pipette jaugée) ou approchée (éprouvette graduée, bécher). */
  FIG.verrerie = function () {
    var s = '', f = fiole(48, 150, 24, { level: 'jauge', a: 0.16 }), p = pipette(132, 26, { k: 0.8, full: true, a: 0.3 });
    s += f.s + p.s + eprouvette(220, 150, 112, 0.55, 0.16) + becher(276, 150, 62, 62, 0.5, 0.16);
    s += text(48, 174, 'fiole\njaugée', 'middle', 'cap') + text(132, 174, 'pipette\njaugée', 'middle', 'cap') + text(220, 174, 'éprouvette\ngraduée', 'middle', 'cap') + text(307, 174, 'bécher', 'middle', 'cap');
    s += text(48, 211, '✓ précis', 'middle', 'tag ok') + text(132, 211, '✓ précis', 'middle', 'tag ok') + text(220, 211, '≈ approché', 'middle', 'tag') + text(307, 211, '≈ approché', 'middle', 'tag');
    return svgLab(350, 220, 'La verrerie du chapitre. La fiole jaugée et la pipette jaugée donnent un volume précis, au trait de jauge. L’éprouvette graduée et le bécher ne donnent qu’un volume approché.', s);
  };
  /** Lire un trait de jauge : le bas du ménisque sur le trait, l'œil à sa hauteur. */
  FIG.menisque = function () {
    var cx = 166, a = 24, yj = 70, s = '';
    s += '<path class="liq"' + liqStyle(0.3) + ' d="M' + (cx - a) + ' ' + (yj - 8) + 'Q' + cx + ' ' + (yj + 8) + ' ' + (cx + a) + ' ' + (yj - 8) + 'V132H' + (cx - a) + 'Z"/>';
    s += '<path class="glass" d="M' + (cx - a) + ' 8V132M' + (cx + a) + ' 8V132"/>';
    s += '<path class="men" d="M' + (cx - a) + ' ' + (yj - 8) + 'Q' + cx + ' ' + (yj + 8) + ' ' + (cx + a) + ' ' + (yj - 8) + '"/>';
    s += '<path class="jauge" d="M' + (cx - a - 10) + ' ' + yj + 'H' + (cx + a + 10) + '"/>';
    s += '<path class="lead" d="M' + (cx + a + 12) + ' ' + (yj + 21) + 'L' + (cx + 3) + ' ' + (yj + 1.5) + '"/><circle class="dot" cx="' + cx + '" cy="' + yj + '" r="2.4"/>';
    s += eye(24, yj) + '<path class="sight" d="M38 ' + yj + 'H' + (cx - a - 12) + '"/>';
    s += text(8, yj + 30, 'œil à la hauteur\ndu trait', 'start', 'cap');
    s += text(cx + a + 14, yj - 14, 'trait de jauge', 'start', 'cap') + text(cx + a + 14, yj + 26, 'bas du\nménisque', 'start', 'cap');
    return svgLab(302, 140, 'Lecture du trait de jauge, vue de près : le bas du ménisque, la surface incurvée du liquide, est posé sur le trait de jauge. L’œil est à la hauteur du trait, pour ne pas lire trop haut ou trop bas.', s);
  };
  /**
   * Dilution en direct (« Manipuler ») : solution mère dans un bécher, pipette jaugée, fiole jaugée de la solution fille.
   * o : { c0, vp, vf, cf } (mol·L⁻¹, mL)
   */
  FIG.dilutionLive = function (o) {
    var c0 = o.c0, cf = o.cf, am = tint(c0, 0.02), af = tint(cf, 0.02), s = '';
    var r = Math.max(17, Math.min(38, 24 * Math.pow(o.vf / 100, 1 / 3)));
    s += becher(14, 170, 70, 72, 0.66, am);
    var p = pipette(126, 22, { k: 0.8, full: true, a: am });
    s += p.s + text(141, p.b1 + 12, o.vp + ' mL', 'start', 'lab');
    var f = fiole(232, 170, r, { level: 'jauge', a: af });
    s += f.s + text(232 + f.a + 9, f.tj + 5, o.vf + ' mL', 'start', 'lab');
    s += curved(134, p.tip, 232 - 6, f.top - 8, 22);
    s += text(6, 194, 'solution mère', 'start', 'cap') + text(6, 212, 'C = ' + cxt(c0) + ' mol/L', 'start', 'lab');
    s += text(314, 194, 'solution fille', 'end', 'cap') + text(314, 212, 'C = ' + cxt(cf) + ' mol/L', 'end', 'lab');
    return svgLab(320, 222, 'Dilution : on prélève ' + o.vp + ' mL de solution mère de concentration ' + cxt(c0) + ' mol par litre avec une pipette jaugée, et on complète à ' + o.vf +
      ' mL dans une fiole jaugée. La solution fille a une concentration ' + cxt(cf) + ' mol par litre : elle est ' + (cf < c0 ? 'plus claire' : 'aussi foncée') + '.', s);
  };
  /** Petit dessin d'un instrument (choix d'un QCM) : fiole, pipette, eprouvette, becher. */
  FIG.mini = function (kind) {
    var s = '', w = 64, h = 96;
    if (kind === 'fiole') s = fiole(32, 92, 18, { level: 'jauge', a: 0.18 }).s;
    else if (kind === 'pipette') s = pipette(32, 4, { k: 0.6, full: true, a: 0.3 }).s;
    else if (kind === 'eprouvette') s = eprouvette(32, 92, 84, 0.5, 0.18);
    else s = becher(12, 90, 40, 46, 0.5, 0.18);
    // décoratif : le nom de l'instrument est écrit à côté, dans le choix
    return '<svg class="fig verre mini" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + s + '</svg>';
  };

  /* =====================================================================
     Banque de questions
     ===================================================================== */
  // contextes réels pour la concentration massique (livre, exercice 14) : Cm en g·L⁻¹, volumes en mL
  var CM_CTX = [
    { s: 'NaCl', cm: 9, vols: [5, 250, 500, 1000], say: function (c) { return 'Le sérum physiologique est une solution de chlorure de sodium de concentration massique ' + c + '.'; } },
    { s: 'glucose', cm: 50, vols: [100, 250, 500], say: function (c) { return 'Une perfusion de glucose à 5 % est une solution de glucose de concentration massique ' + c + '.'; } },
    { s: 'saccharose', cm: 100, vols: [250, 330, 500], say: function (c) { return 'Dans une boisson sucrée, la concentration massique du saccharose (le sucre) est ' + c + '.'; } },
    { s: 'cafeine', cm: 0.32, vols: [250, 330, 500], say: function (c) { return 'Dans une boisson énergisante, la concentration massique de la caféine est ' + c + '.'; } },
    { s: 'glucose', cm: 15, vols: [500, 250, 1000], say: function (c) { return 'La concentration massique d’une solution de glucose est ' + c + '.'; } }
  ];

  function make(rng) {
    rng = rng || Math.random;
    function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function sig(x, n) { return C.roundSig(x, n || 3); }
    /** QCM : bonne réponse + distracteurs mélangés ; why = explication d'un distracteur. */
    function mcq(o, right, wrongs) {
      var all = shuffle([{ html: right, ok: true }].concat(wrongs.map(function (w) { return typeof w === 'string' ? { html: w } : w; })));
      o.choices = all.map(function (c) { return { html: c.html, why: c.why }; });
      o.answer = all.findIndex(function (c) { return c.ok; });
      o.ask = o.ask || 'Choisis la bonne réponse.';
      return o;
    }
    /** Concentration « ronde » (1, 2, 2,5, 4 ou 5 × 10ⁿ mol·L⁻¹) dans le domaine réaliste de l'espèce. */
    function niceConc(s) {
      var list = [];
      [1, 2, 2.5, 4, 5].forEach(function (k) { for (var e = -4; e <= 1; e++) { var v = sig(k * Math.pow(10, e), 3); if (v >= s.cmin - 1e-12 && v <= s.cmax + 1e-12) list.push(v); } });
      return pick(list);
    }
    function formula(s) { return m(mr(s.f)); }

    /* ---- masse molaire moléculaire (cours I.3 ; fiche, exercice 1.2) ---- */
    function molaire() {
      var s = pick(ALL), M = s.M, once = molarOnce(s.f), A = atoms(s.f), traps = [];
      if (s.f === 'I2') traps.push({ value: 127, msg: 'Une molécule de diiode ' + formula(s) + ' contient <b>deux</b> atomes d’iode : ' + m(QM + '(\\mathrm{I_2}) = 2 \\times ' + QM + '(\\mathrm{I})') + '.' });
      else if (once !== M) traps.push({ value: once, msg: 'Multiplie la masse molaire de chaque atome par le <b>nombre</b> de ces atomes dans la formule : c’est l’indice écrit en bas, à droite du symbole.' });
      // un élément oublié (le dernier, puis les autres) : chaque oubli a son explication
      if (A.length > 1) A.slice().reverse().forEach(function (a) {
        traps.push({ value: M - a[1] * MA[a[0]], msg: 'N’oublie aucun élément : la formule contient aussi ' + (a[1] > 1 ? a[1] + ' atomes' : 'un atome') + ' ' + m('\\mathrm{' + a[0] + '}') + '.' });
      });
      return {
        type: 'Masse molaire moléculaire', ask: ask('la masse molaire M', 'g·mol⁻¹'), unit: 'g·mol⁻¹', answer: M, traps: traps,
        html: '<p>' + cap(le(s)) + ' ' + formula(s) + ' est ' + s.use + '.</p><p>Calcule sa masse molaire moléculaire ' + m(QM) + '.</p>' + data(dataM(s.f)),
        solution: steps(['La masse molaire moléculaire est la somme des masses molaires de tous les atomes de la molécule.', molarLine(s.f) + '.'])
      };
    }

    /* ---- n = m / M, m = n × M, N = n × NA (cours I) ---- */
    var NS = [0.001, 0.002, 0.0025, 0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5];
    function quantite() {
      var v = pick(['n', 'n', 'm', 'N']);
      if (v === 'N') {
        var sN = pick(MOLEC), nN = pick([0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 2]), N = nN * NA;
        return {
          type: 'Nombre d’entités : N = n × NA', ask: 'Donne le nombre de molécules, à 3 chiffres significatifs (par exemple 1,2e21).', unit: 'molécules', answer: N, ref: 'c-mole',
          html: '<p>Un échantillon contient ' + m(Qn + ' = ' + mol(nN)) + ' ' + de(sN) + ' ' + formula(sN) + '.</p><p>Combien de molécules ' + de(sN) + ' contient-il ?</p>' + data([m('N_A = 6{,}0 \\times 10^{23}\\ \\mathrm{mol^{-1}}')]),
          traps: [{ value: nN / NA, msg: 'Une mole contient ' + m('6{,}0 \\times 10^{23}') + ' entités : on <b>multiplie</b> la quantité de matière par ' + m('N_A') + '.' },
            { value: NA / nN, msg: m('N = ' + Qn + ' \\times N_A') + ' : on multiplie, on ne divise pas.' }],
          solution: steps(['Une mole contient ' + m('N_A = 6{,}0 \\times 10^{23}') + ' entités, donc ' + m('N = ' + Qn + ' \\times N_A') + '.',
            m('N = ' + cx(nN) + ' \\times 6{,}0 \\times 10^{23} = ' + T(N, 3)) + ' molécules.'])
        };
      }
      var s = pick(ALL), M = s.M, once = molarOnce(s.f), traps;
      if (v === 'n') {
        var n0 = pick(NS), mass = sig(n0 * M, 3), mg = mass < 1 && rng() < 0.4, ans = mass / M;
        var shown = mg ? T(mass * 1000, 3) + '\\ \\mathrm{mg}' : g(mass);
        traps = [{ value: mass * M, msg: 'On <b>divise</b> la masse par la masse molaire : ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' },
          { value: M / mass, msg: 'C’est l’inverse : ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + ', la masse au numérateur.' }];
        if (mg) traps.unshift({ value: ans * 1000, msg: 'La masse molaire est en g·mol⁻¹ : convertis d’abord la masse en <b>grammes</b> (' + m(shown + ' = ' + g(mass)) + ').' });
        if (once !== M) traps.push({ value: mass / once, msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice. ' + molarLine(s.f) + '.' });
        return {
          type: 'Quantité de matière : n = m / M', ask: ask('la quantité de matière n', 'moles (mol)'), unit: 'mol', answer: ans, traps: traps, ref: 'c-masse-molaire',
          html: '<p>On pèse ' + m(Qm + ' = ' + shown) + ' ' + de(s) + ' ' + formula(s) + '.</p><p>Calcule la quantité de matière ' + m(Qn) + ' correspondante.</p>' + data(dataM(s.f)),
          solution: steps([molarLine(s.f) + '.', mg ? 'Masse en grammes : ' + m(shown + ' = ' + g(mass)) + '.' : null,
            m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + ', soit ' + m(Qn + ' = \\dfrac{' + cx(mass) + '}{' + T(M, 4) + '} = ' + mol(ans)) + '.'])
        };
      }
      var nm = pick(NS), mm = nm * M;
      traps = [{ value: nm / M, msg: m(Qm + ' = ' + Qn + ' \\times ' + QM) + ' : on <b>multiplie</b> la quantité de matière par la masse molaire.' },
        { value: M / nm, msg: m(Qm + ' = ' + Qn + ' \\times ' + QM) + ' : on multiplie, on ne divise pas.' }];
      if (once !== M) traps.push({ value: nm * once, msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice. ' + molarLine(s.f) + '.' });
      return {
        type: 'Masse : m = n × M', ask: ask('la masse m', 'grammes (g)'), unit: 'g', answer: mm, traps: traps, ref: 'c-masse-molaire',
        html: '<p>On veut prélever ' + m(Qn + ' = ' + mol(nm)) + ' ' + de(s) + ' ' + formula(s) + '.</p><p>Quelle masse ' + m(Qm) + ' faut-il peser ?</p>' + data(dataM(s.f)),
        solution: steps([molarLine(s.f) + '.', m(Qm + ' = ' + Qn + ' \\times ' + QM + ' = ' + cx(nm) + ' \\times ' + T(M, 4) + ' = ' + g(mm)) + '.'])
      };
    }

    /* ---- concentration massique Cm = m / V (cours II.2 ; livre, exercice 14) ---- */
    var MASSES = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 9, 10, 12.5, 15, 20, 25];
    function massique() {
      var v = pick(['Cm', 'Cm', 'm', 'V']);
      if (v === 'm' || v === 'V') {
        var ctx = pick(CM_CTX), s = SPECIES[ctx.s], Vm = pick(ctx.vols), cm = ctx.cm, mass = cm * Vm / 1000;
        var intro = ctx.say(m(QCm + ' = ' + cmass(cm, 3)));
        if (v === 'm') {
          return {
            type: 'Concentration massique : m = Cm × V', ask: ask('la masse m', 'grammes (g)'), unit: 'g', answer: mass, ref: 'c-cm',
            html: '<p>' + intro + '</p><p>Quelle masse ' + m(Qm) + ' ' + de(s) + ' contient un volume ' + m(QV + ' = ' + mL(Vm)) + ' de cette solution ?</p>',
            traps: [{ value: cm * Vm, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(Vm) + ' = ' + L(Vm / 1000)) + '.' },
              { value: cm / (Vm / 1000), msg: m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ' donne ' + m(Qm + ' = ' + QCm + ' \\times ' + QV) + ' : on multiplie.' },
              { value: (Vm / 1000) / cm, msg: m(Qm + ' = ' + QCm + ' \\times ' + QV) + ' : on multiplie la concentration par le volume.' }],
            solution: steps(['Conversion : ' + m(QV + ' = ' + mL(Vm) + ' = ' + L(Vm / 1000)) + '.',
              m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', donc ' + m(Qm + ' = ' + QCm + ' \\times ' + QV + ' = ' + T(cm, 3) + ' \\times ' + cx(Vm / 1000, 4) + ' = ' + g(mass)) + '.'])
          };
        }
        var mv = sig(mass, 3), Vans = mv / cm * 1000;
        return {
          type: 'Concentration massique : V = m / Cm', ask: ask('le volume V', 'millilitres (mL)'), unit: 'mL', answer: Vans, ref: 'c-cm',
          html: '<p>' + intro + '</p><p>Quel volume ' + m(QV) + ' de cette solution contient ' + m(Qm + ' = ' + g(mv)) + ' ' + de(s) + ' ?</p>',
          traps: [{ value: Vans / 1000, msg: 'Ce résultat est en litres : la consigne demande des <b>millilitres</b> (1 L = 1 000 mL).' },
            { value: mv * cm, msg: m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ' donne ' + m(QV + ' = \\dfrac{' + Qm + '}{' + QCm + '}') + ' : on divise.' },
            { value: cm / mv * 1000, msg: 'C’est l’inverse : ' + m(QV + ' = \\dfrac{' + Qm + '}{' + QCm + '}') + ', la masse au numérateur.' }],
          solution: steps([m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', donc ' + m(QV + ' = \\dfrac{' + Qm + '}{' + QCm + '}') + '.',
            m(QV + ' = \\dfrac{' + cx(mv) + '}{' + T(cm, 3) + '} = ' + L(Vans / 1000)) + ', soit ' + m(mL(Vans)) + '.'])
        };
      }
      var s2 = pick(SOLIDS), V = pick(FIOLES), mass2 = pick(MASSES), cm2 = mass2 / (V / 1000);
      return {
        type: 'Concentration massique : Cm = m / V', ask: ask('la concentration massique Cm', 'g·L⁻¹'), unit: 'g·L⁻¹', answer: cm2, ref: 'c-cm',
        html: '<p>On dissout ' + m(Qm + ' = ' + g(mass2)) + ' ' + de(s2) + ' ' + formula(s2) + ' dans de l’eau distillée. On obtient ' + m(QV + ' = ' + mL(V)) + ' de solution.</p><p>Calcule la concentration massique ' + m(QCm) + ' de la solution.</p>',
        traps: [{ value: mass2 / V, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(V) + ' = ' + L(V / 1000)) + '.' },
          { value: (V / 1000) / mass2, msg: 'C’est l’inverse : ' + m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', la masse au numérateur.' },
          { value: mass2 * V / 1000, msg: m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ' : on divise la masse par le volume.' }],
        solution: steps(['Conversion : ' + m(QV + ' = ' + mL(V) + ' = ' + L(V / 1000)) + '.',
          m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', soit ' + m(QCm + ' = \\dfrac{' + cx(mass2) + '}{' + cx(V / 1000, 4) + '} = ' + cmass(cm2)) + '.'])
      };
    }

    /* ---- concentration molaire C = n / V (cours II.3 ; livre, exercice 15) ---- */
    function cmol() {
      var s = pick(ALL), V = pick(FIOLES.concat([20, 50, 150])), c = niceConc(s), n = c * V / 1000;
      if (rng() < 0.55) {
        return {
          type: 'Concentration molaire : C = n / V', ask: ask('la concentration molaire C', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: c, ref: 'c-c',
          html: '<p>On dissout ' + m(Qn + ' = ' + mol(n)) + ' ' + de(s) + ' ' + formula(s) + ' dans de l’eau. Le volume de la solution obtenue est ' + m(QV + ' = ' + mL(V)) + '.</p><p>Calcule la concentration molaire ' + m(QC) + ' de la solution.</p>',
          traps: [{ value: n / V, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(V) + ' = ' + L(V / 1000)) + '.' },
            { value: (V / 1000) / n, msg: 'C’est l’inverse : ' + m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ', la quantité de matière au numérateur.' },
            { value: n * V / 1000, msg: m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ' : on divise par le volume.' }],
          solution: steps(['Conversion : ' + m(QV + ' = ' + mL(V) + ' = ' + L(V / 1000)) + '.',
            m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ', soit ' + m(QC + ' = \\dfrac{' + cx(n) + '}{' + cx(V / 1000, 4) + '} = ' + conc(c)) + '.'])
        };
      }
      return {
        type: 'Quantité de matière : n = C × V', ask: ask('la quantité de matière n', 'moles (mol)'), unit: 'mol', answer: n, ref: 'c-c',
        html: '<p>Une solution ' + de(s) + ' ' + formula(s) + ' a une concentration molaire ' + m(QC + ' = ' + conc(c)) + '.</p><p>Quelle quantité de matière ' + m(Qn) + ' contient un volume ' + m(QV + ' = ' + mL(V)) + ' de cette solution ?</p>',
        traps: [{ value: c * V, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(V) + ' = ' + L(V / 1000)) + '.' },
          { value: c / (V / 1000), msg: m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ' donne ' + m(Qn + ' = ' + QC + ' \\times ' + QV) + ' : on multiplie.' },
          { value: (V / 1000) / c, msg: m(Qn + ' = ' + QC + ' \\times ' + QV) + ' : on multiplie, on ne divise pas.' }],
        solution: steps(['Conversion : ' + m(QV + ' = ' + mL(V) + ' = ' + L(V / 1000)) + '.',
          m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ', donc ' + m(Qn + ' = ' + QC + ' \\times ' + QV + ' = ' + cx(c) + ' \\times ' + cx(V / 1000, 4) + ' = ' + mol(n)) + '.'])
      };
    }

    /* ---- relation Cm = C × M (cours II.4 ; fiche, exercice 4.3) ---- */
    function relation() {
      var ctxs = [{ s: SPECIES.NaCl, cm: 9, phrase: 'Le sérum physiologique est une solution de chlorure de sodium' }, { s: SPECIES.glucose, cm: 50, phrase: 'Une perfusion de glucose à 5 % est une solution de glucose' }];
      var toC = rng() < 0.45, giveM = rng() < 0.5, s, c, cm, html;
      if (toC && rng() < 0.4) { var cc = pick(ctxs); s = cc.s; cm = cc.cm; c = cm / s.M; html = '<p>' + cc.phrase + ' ' + formula(s) + ' de concentration massique ' + m(QCm + ' = ' + cmass(cm)) + '.</p>'; }
      else {
        s = pick(ALL); c = niceConc(s); cm = c * s.M;
        if (toC) { cm = sig(cm, 3); c = cm / s.M; html = '<p>Une solution ' + de(s) + ' ' + formula(s) + ' a une concentration massique ' + m(QCm + ' = ' + cmass(cm)) + '.</p>'; }
        else html = '<p>Une solution ' + de(s) + ' ' + formula(s) + ' a une concentration molaire ' + m(QC + ' = ' + conc(c)) + '.</p>';
      }
      var M = s.M, Mshown = giveM ? data([m(QM + '(' + mr(s.f) + ') = ' + gM(M))]) : data(dataM(s.f));
      var mline = giveM ? null : molarLine(s.f) + '.';
      if (toC) {
        var trC = [{ value: cm * M, msg: m(QCm + ' = ' + QC + ' \\times ' + QM) + ' donne ' + m(QC + ' = \\dfrac{' + QCm + '}{' + QM + '}') + ' : on divise.' },
          { value: M / cm, msg: 'C’est l’inverse : ' + m(QC + ' = \\dfrac{' + QCm + '}{' + QM + '}') + '.' }];
        if (s.f === 'I2') trC.push({ value: cm / 127, msg: 'La masse molaire du diiode ' + formula(s) + ' est ' + m('2 \\times 127 = 254' + UM) + ' : sa molécule contient deux atomes d’iode.' });
        else if (!giveM && molarOnce(s.f) !== M) trC.push({ value: cm / molarOnce(s.f), msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice.' });
        return {
          type: 'Relation entre Cm et C', ask: ask('la concentration molaire C', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: c, traps: trC, ref: 'c-relation',
          html: html + '<p>Calcule sa concentration molaire ' + m(QC) + '.</p>' + Mshown,
          solution: steps([mline, m(QCm + ' = ' + QC + ' \\times ' + QM) + ', donc ' + m(QC + ' = \\dfrac{' + QCm + '}{' + QM + '}') + '.',
            m(QC + ' = \\dfrac{' + T(cm, 3) + '}{' + T(M, 4) + '} = ' + conc(c)) + '.'])
        };
      }
      var trCm = [{ value: c / M, msg: m(QCm + ' = ' + QC + ' \\times ' + QM) + ' : on <b>multiplie</b> la concentration molaire par la masse molaire.' },
        { value: M / c, msg: m(QCm + ' = ' + QC + ' \\times ' + QM) + ' : on multiplie, on ne divise pas.' }];
      if (s.f === 'I2') trCm.unshift({ value: c * 127, msg: 'La masse molaire du diiode ' + formula(s) + ' est ' + m('2 \\times 127 = 254' + UM) + ' : sa molécule contient deux atomes d’iode.' });
      else if (!giveM && molarOnce(s.f) !== M) trCm.push({ value: c * molarOnce(s.f), msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice.' });
      return {
        type: 'Relation entre Cm et C', ask: ask('la concentration massique Cm', 'g·L⁻¹'), unit: 'g·L⁻¹', answer: c * M, traps: trCm, ref: 'c-relation',
        html: html + '<p>Calcule sa concentration massique ' + m(QCm) + '.</p>' + Mshown,
        solution: steps([mline, m(QCm + ' = ' + QC + ' \\times ' + QM + ' = ' + cx(c) + ' \\times ' + T(M, 4) + ' = ' + cmass(c * M)) + '.'])
      };
    }

    /* ---- dissolution : masse à peser (cours III.1 ; fiche, exercice 2) ---- */
    function dissolutionMasse() {
      var s, V, c, n, mass, k = 0;
      do { s = pick(SOLIDS); V = pick(FIOLES); c = niceConc(s); n = c * V / 1000; mass = n * s.M; } while ((mass < 0.05 || mass > 60) && ++k < 60);
      var once = molarOnce(s.f), traps = [{ value: mass * 1000, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(V) + ' = ' + L(V / 1000)) + '.' },
        { value: n, msg: 'Tu as calculé la quantité de matière ' + m(Qn + ' = ' + QC + ' \\times ' + QV) + '. Il reste à la convertir en masse : ' + m(Qm + ' = ' + Qn + ' \\times ' + QM) + '.' },
        { value: c * s.M, msg: m(QC + ' \\times ' + QM) + ' est la concentration massique. La masse à peser dépend aussi du volume : ' + m(Qm + ' = ' + QC + ' \\times ' + QV + ' \\times ' + QM) + '.' },
        { value: n / s.M, msg: m(Qm + ' = ' + Qn + ' \\times ' + QM) + ' : on multiplie par la masse molaire.' }];
      if (s.f === 'I2') traps.push({ value: n * 127, msg: 'La masse molaire du diiode est ' + m('2 \\times 127 = 254' + UM) + '.' });
      else if (once !== s.M) traps.push({ value: n * once, msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice. ' + molarLine(s.f) + '.' });
      return {
        type: 'Dissolution : masse à peser', ask: ask('la masse m', 'grammes (g)'), unit: 'g', answer: mass, traps: traps, ref: 'c-dissolution',
        html: '<p>On veut préparer un volume ' + m(QV + ' = ' + mL(V)) + ' d’une solution ' + de(s) + ' ' + formula(s) + ' de concentration molaire ' + m(QC + ' = ' + conc(c)) + ', à partir ' + de(s) + ' solide.</p>' +
          '<p>Calcule la masse ' + m(Qm) + ' ' + de(s) + ' à peser.</p>' + data(dataM(s.f)),
        solution: steps([molarLine(s.f) + '.',
          'Avec ' + m(QV + ' = ' + mL(V) + ' = ' + L(V / 1000)) + ' : ' + m(Qn + ' = ' + QC + ' \\times ' + QV + ' = ' + cx(c) + ' \\times ' + cx(V / 1000, 4) + ' = ' + mol(n)) + '.',
          m(Qm + ' = ' + Qn + ' \\times ' + QM + ' = ' + cx(n) + ' \\times ' + T(s.M, 4) + ' = ' + g(mass)) + '.',
          'On pèse ' + m(g(mass)) + ' dans une coupelle, puis on suit le protocole de dissolution dans une fiole jaugée de ' + m(mL(V)) + '.'])
      };
    }

    /* ---- dissolution : M, n puis C (fiche, exercice 1) ---- */
    function dissolutionC() {
      var s, V, mass, n, c, k = 0;
      do { s = pick(SOLIDS); V = pick([50, 100, 200, 250, 500]); mass = pick([0.1, 0.2, 0.25, 0.4, 0.5, 1, 1.5, 2, 2.5, 3, 5, 10]); n = mass / s.M; c = n / (V / 1000); }
      while ((c < s.cmin / 2 || c > s.cmax * 2) && ++k < 80);
      var target = pick(['M', 'n', 'C', 'C']), once = molarOnce(s.f);
      var html = '<p>On prélève ' + m(Qm + ' = ' + g(mass)) + ' ' + de(s) + ' ' + formula(s) + ' solide (' + s.look + ') à l’aide d’une balance. On introduit ce solide dans une fiole jaugée de ' + m(mL(V)) +
        ' et on complète avec de l’eau distillée jusqu’au trait de jauge.</p>';
      var sM = molarLine(s.f) + '.', sn = m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + ', soit ' + m(Qn + ' = \\dfrac{' + cx(mass) + '}{' + T(s.M, 4) + '} = ' + mol(n)) + '.';
      var sC = 'Avec ' + m(QV + ' = ' + L(V / 1000)) + ' : ' + m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ', soit ' + m(QC + ' = \\dfrac{' + cx(n) + '}{' + cx(V / 1000, 4) + '} = ' + conc(c)) + '.';
      var o;
      if (target === 'M') {
        o = { type: 'Dissolution : masse molaire', ask: ask('la masse molaire M', 'g·mol⁻¹'), unit: 'g·mol⁻¹', answer: s.M, sol: [sM], ref: 'c-masse-molaire',
          traps: once !== s.M ? [{ value: once, msg: 'Multiplie la masse molaire de chaque atome par son indice dans la formule.' }] : [{ value: s.M / 2, msg: 'Compte tous les atomes de la formule.' }] };
      } else if (target === 'n') {
        o = { type: 'Dissolution : quantité de matière', ask: ask('la quantité de matière n', 'moles (mol)'), unit: 'mol', answer: n, sol: [sM, sn], ref: 'c-masse-molaire',
          traps: [{ value: mass * s.M, msg: 'On <b>divise</b> la masse par la masse molaire : ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' },
            { value: s.M / mass, msg: 'C’est l’inverse : ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' },
            once !== s.M ? { value: mass / once, msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice.' } : null].filter(Boolean) };
      } else {
        o = { type: 'Dissolution : concentration molaire', ask: ask('la concentration molaire C', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: c, sol: [sM, sn, sC], ref: 'c-c', tol: Math.abs(c) * 0.01,
          traps: [{ value: n / V, msg: 'Le volume de la fiole doit être en <b>litres</b> : ' + m(mL(V) + ' = ' + L(V / 1000)) + '.' },
            { value: mass / (V / 1000), msg: 'Ça, c’est la concentration <b>massique</b> ' + m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + '. Pour la concentration molaire, on passe par ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' },
            { value: n * V / 1000, msg: m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ' : on divise par le volume.' },
            once !== s.M ? { value: mass / once / (V / 1000), msg: 'La masse molaire est fausse : multiplie chaque masse atomique par son indice.' } : null].filter(Boolean) };
      }
      return {
        type: o.type, ask: o.ask, unit: o.unit, answer: o.answer, traps: o.traps, ref: o.ref, tol: o.tol,
        html: html + '<p>Calcule ' + (target === 'M' ? 'la masse molaire ' + m(QM) + ' ' + du(s) : target === 'n' ? 'la quantité de matière ' + m(Qn) + ' ' + de(s) + ' introduite dans la fiole' : 'la concentration molaire ' + m(QC) + ' de la solution obtenue') + '.</p>' + data(dataM(s.f)),
        solution: steps(o.sol)
      };
    }

    /* ---- dilution : solution mère, pipette, fiole (cours III.2 ; fiche, exercices 3 et 4 ; livre, exercice 19) ---- */
    var DIL = ['I2', 'H2O2', 'KMnO4', 'CuSO4', 'NaCl', 'glucose', 'acide'];
    var C0S = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 1];
    /** Solution mère, pipette jaugée et fiole jaugée qui existent ; la concentration fille s'écrit exactement avec 3 chiffres significatifs. */
    function dilutionSetup() {
      var s = SPECIES[pick(DIL)], Vp, Vf, C0, Cf, k = 0, c0s = C0S.filter(function (x) { return x <= s.cmax * 1.0001 || s.key === 'I2'; });
      do { Vp = pick(PIPETTES); Vf = pick(FIOLES); C0 = pick(c0s); Cf = C0 * Vp / Vf; }
      while ((Vp >= Vf || Vf / Vp > 500 || Math.abs(sig(Cf, 3) - Cf) > 1e-9 * Cf) && ++k < 300);
      return { s: s, Vp: Vp, Vf: Vf, C0: C0, Cf: sig(Cf, 12), F: Vf / Vp };
    }
    function dilutionV() {
      var d = dilutionSetup(), s = d.s;
      var law = 'Lors d’une dilution, la quantité de matière de soluté ne varie pas : ' + m('\\q{n}{n_{\\text{mère prélevée}}} = \\q{n}{n_{\\text{fille}}}') + ', donc ' + m(Cmere + ' \\times ' + Vp + ' = ' + Cfille + ' \\times ' + Vf) + '.';
      if (rng() < 0.25) {
        return {
          type: 'Dilution : facteur de dilution', ask: 'Donne le facteur de dilution F (sans unité).', unit: '', answer: d.F, ref: 'c-dilution',
          html: '<p>On dilue une solution ' + de(s) + ' de concentration ' + m(Cmere + ' = ' + conc(d.C0)) + ' pour obtenir une solution fille de concentration ' + m(Cfille + ' = ' + conc(d.Cf)) + '.</p><p>Calcule le facteur de dilution ' + m('F = \\dfrac{' + Cmere + '}{' + Cfille + '}') + '.</p>',
          traps: [{ value: 1 / d.F, msg: 'C’est l’inverse : ' + m('F = \\dfrac{' + Cmere + '}{' + Cfille + '}') + ', toujours plus grand que 1 (la solution fille est moins concentrée).' },
            { value: d.C0 - d.Cf, msg: 'Le facteur de dilution est un <b>quotient</b>, pas une différence : ' + m('F = \\dfrac{' + Cmere + '}{' + Cfille + '}') + '.' }],
          solution: steps([m('F = \\dfrac{' + Cmere + '}{' + Cfille + '} = \\dfrac{' + cx(d.C0) + '}{' + cx(d.Cf) + '} = ' + T(d.F, 4)) + ' : la solution est diluée ' + T(d.F, 4) + ' fois.',
            'On peut vérifier avec les volumes : ' + m('F = \\dfrac{' + Vf + '}{' + Vp + '}') + ' : par exemple ' + m(mL(d.Vp)) + ' complétés à ' + m(mL(d.Vf)) + '.'])
        };
      }
      return {
        type: 'Dilution : volume à prélever', ask: ask('le volume à prélever', 'millilitres (mL)'), unit: 'mL', answer: d.Vp, ref: 'c-dilution',
        html: '<p>On dispose d’une solution mère ' + de(s) + ' ' + formula(s) + ' de concentration molaire ' + m(Cmere + ' = ' + conc(d.C0)) + '. On veut préparer, à partir de cette solution, un volume ' +
          m(Vf + ' = ' + mL(d.Vf)) + ' de solution fille de concentration ' + m(Cfille + ' = ' + conc(d.Cf)) + '.</p><p>Calcule le volume ' + m(Vp) + ' de solution mère à prélever.</p>',
        traps: [{ value: d.C0 * d.Vf / d.Cf, msg: 'Le volume prélevé est plus petit que le volume de la fiole : ' + m(Vp + ' = \\dfrac{' + Cfille + ' \\times ' + Vf + '}{' + Cmere + '}') + '.' },
          { value: d.Vp / 1000, msg: 'Ce résultat est en litres : la consigne demande des <b>millilitres</b>.' },
          { value: d.Cf * d.Vf, msg: 'Divise aussi par la concentration de la solution mère : ' + m(Vp + ' = \\dfrac{' + Cfille + ' \\times ' + Vf + '}{' + Cmere + '}') + '.' }],
        solution: steps([law, m(Vp + ' = \\dfrac{' + Cfille + ' \\times ' + Vf + '}{' + Cmere + '}') + ', soit ' + m(Vp + ' = \\dfrac{' + cx(d.Cf) + ' \\times ' + T(d.Vf, 4) + '}{' + cx(d.C0) + '} = ' + mL(d.Vp)) + '.',
          'On le prélève avec une pipette jaugée de ' + m(mL(d.Vp)) + ' et on le dilue dans une fiole jaugée de ' + m(mL(d.Vf)) + '.'])
      };
    }
    function dilutionC() {
      var d = dilutionSetup(), s = d.s, target = pick(['Cf', 'Cf', 'Cm', 'n']);
      var html = '<p>On prélève ' + m(Vp + ' = ' + mL(d.Vp)) + ' d’une solution ' + de(s) + ' ' + formula(s) + ' de concentration molaire ' + m(Cmere + ' = ' + conc(d.C0)) + '. On introduit ce prélèvement dans une fiole jaugée de ' +
        m(mL(d.Vf)) + ' et on complète avec de l’eau distillée jusqu’au trait de jauge.</p>';
      var sf = 'La quantité de matière se conserve : ' + m(Cmere + ' \\times ' + Vp + ' = ' + Cfille + ' \\times ' + Vf) + ', donc ' + m(Cfille + ' = \\dfrac{' + Cmere + ' \\times ' + Vp + '}{' + Vf + '}') + '.';
      var sfv = m(Cfille + ' = \\dfrac{' + cx(d.C0) + ' \\times ' + T(d.Vp, 4) + '}{' + T(d.Vf, 4) + '} = ' + conc(d.Cf)) + '.';
      if (target === 'n') {
        var n = d.C0 * d.Vp / 1000;
        return {
          type: 'Dilution : quantité de matière prélevée', ask: ask('la quantité de matière n', 'moles (mol)'), unit: 'mol', answer: n, ref: 'c-dilution',
          html: html + '<p>Calcule la quantité de matière ' + m(Qn) + ' ' + de(s) + ' prélevée. Combien y en a-t-il dans la fiole jaugée ?</p>',
          traps: [{ value: d.C0 * d.Vp, msg: 'Le volume doit être en <b>litres</b> : ' + m(mL(d.Vp) + ' = ' + L(d.Vp / 1000)) + '.' },
            { value: d.C0 * d.Vf / 1000, msg: 'La quantité de matière prélevée est dans le volume <b>prélevé</b> ' + m(Vp) + ', pas dans la fiole : l’eau ajoutée n’apporte pas de soluté.' },
            { value: d.C0 / (d.Vp / 1000), msg: m(Qn + ' = ' + QC + ' \\times ' + QV) + ' : on multiplie.' }],
          solution: steps([m(Qn + ' = ' + Cmere + ' \\times ' + Vp + ' = ' + cx(d.C0) + ' \\times ' + cx(d.Vp / 1000, 4) + ' = ' + mol(n)) + '.',
            'La fiole en contient autant : l’eau distillée ajoutée n’apporte pas de soluté. C’est pour cela que ' + m(Cmere + ' \\times ' + Vp + ' = ' + Cfille + ' \\times ' + Vf) + '.'])
        };
      }
      if (target === 'Cm') {
        var M = s.M, cmf = d.Cf * M, tr = [{ value: d.C0 * M, msg: 'Calcule d’abord la concentration de la solution <b>fille</b> : la dilution divise la concentration par ' + T(d.F, 4) + '.' },
          { value: d.Cf / M, msg: m(QCm + ' = ' + QC + ' \\times ' + QM) + ' : on multiplie par la masse molaire.' }];
        if (s.f === 'I2') tr.unshift({ value: d.Cf * 127, msg: 'La masse molaire du diiode ' + formula(s) + ' est ' + m('2 \\times 127 = 254' + UM) + '.' });
        return {
          type: 'Dilution : concentration massique', ask: ask('la concentration massique Cm de la solution fille', 'g·L⁻¹'), unit: 'g·L⁻¹', answer: cmf, traps: tr, ref: 'c-relation', tol: Math.abs(cmf) * 0.01,
          html: html + '<p>Calcule la concentration massique ' + m(QCm) + ' de la solution fille.</p>' + data(dataM(s.f)),
          solution: steps([sf, sfv, molarLine(s.f) + '.', m(QCm + ' = ' + Cfille + ' \\times ' + QM + ' = ' + cx(d.Cf) + ' \\times ' + T(M, 4) + ' = ' + cmass(cmf)) + '.'])
        };
      }
      return {
        type: 'Dilution : concentration de la solution fille', ask: ask('la concentration molaire de la solution fille', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: d.Cf, ref: 'c-dilution',
        html: html + '<p>Calcule la concentration molaire ' + m(Cfille) + ' de la solution fille.</p>',
        traps: [{ value: d.C0 * d.Vf / d.Vp, msg: 'Une dilution <b>diminue</b> la concentration : ' + m(Cfille + ' = \\dfrac{' + Cmere + ' \\times ' + Vp + '}{' + Vf + '}') + ', plus petite que ' + m(Cmere) + '.' },
          { value: d.C0 * d.Vp, msg: 'Divise par le volume de la fiole : ' + m(Cfille + ' = \\dfrac{' + Cmere + ' \\times ' + Vp + '}{' + Vf + '}') + '.' },
          { value: d.C0, msg: 'L’eau ajoutée dilue la solution : la concentration change, seule la quantité de matière de soluté se conserve.' }],
        solution: steps([sf, sfv, 'La solution est diluée ' + T(d.F, 4) + ' fois : ' + m('\\dfrac{' + T(d.Vf, 4) + '}{' + T(d.Vp, 4) + '} = ' + T(d.F, 4)) + '.'])
      };
    }

    /* ---- dissolution puis dilution (nouvel exercice, type DS) ---- */
    function deuxEtapes() {
      var s, V0, mass, C0, Vp, Vf, k = 0;
      do {
        s = pick(SOLIDS); V0 = pick([100, 200, 250, 500]); C0 = niceConc(s) * pick([1, 2, 4]); mass = sig(C0 * V0 / 1000 * s.M, 3); C0 = mass / s.M / (V0 / 1000);
        Vp = pick([5, 10, 20, 25]); Vf = pick([50, 100, 200, 250, 500]);
      } while ((Vp >= Vf || mass < 0.1 || mass > 60) && ++k < 80);
      var Cf = C0 * Vp / Vf, target = pick(['C0', 'C1', 'C1', 'Cm1']);
      var html = '<p>On dissout ' + m(Qm + ' = ' + g(mass)) + ' ' + de(s) + ' ' + formula(s) + ' dans une fiole jaugée de ' + m(mL(V0)) + ' : c’est la solution ' + m('S_0') + '. On prélève ensuite ' + m(mL(Vp)) +
        ' de ' + m('S_0') + ', que l’on dilue dans une fiole jaugée de ' + m(mL(Vf)) + ' : c’est la solution ' + m('S_1') + '.</p>';
      var s0 = molarLine(s.f) + '.', s1 = m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '} = \\dfrac{' + cx(mass) + '}{' + T(s.M, 4) + '} = ' + mol(mass / s.M)) + '.';
      var s2 = m('\\q{C}{C_0} = \\dfrac{' + Qn + '}{' + QV + '} = \\dfrac{' + cx(mass / s.M) + '}{' + cx(V0 / 1000, 4) + '} = ' + conc(C0)) + '.';
      var s3 = 'Dilution : ' + m('\\q{C}{C_1} = \\dfrac{\\q{C}{C_0} \\times ' + Vp + '}{' + Vf + '} = \\dfrac{' + cx(C0) + ' \\times ' + Vp + '}{' + Vf + '} = ' + conc(Cf)) + '.';
      var o;
      if (target === 'C0') o = { ask: ask('la concentration molaire de S₀', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: C0, what: m('\\q{C}{C_0}') + ', concentration molaire de ' + m('S_0'), sol: [s0, s1, s2], ref: 'c-c',
        traps: [{ value: mass / (V0 / 1000), msg: 'Ça, c’est la concentration <b>massique</b>. Passe par la quantité de matière ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' }, { value: C0 / 1000, msg: 'Le volume doit être en <b>litres</b>.' }, { value: C0 * Vp / Vf, msg: 'Ça, c’est la concentration de ' + m('S_1') + ', après la dilution.' }] };
      else if (target === 'C1') o = { ask: ask('la concentration molaire de S₁', 'mol·L⁻¹'), unit: 'mol·L⁻¹', answer: Cf, what: m('\\q{C}{C_1}') + ', concentration molaire de ' + m('S_1'), sol: [s0, s1, s2, s3], ref: 'c-dilution',
        traps: [{ value: C0, msg: 'Ça, c’est la concentration de ' + m('S_0') + ' : il reste la dilution, qui la divise par ' + T(Vf / Vp, 4) + '.' }, { value: C0 * Vf / Vp, msg: 'Une dilution <b>diminue</b> la concentration : ' + m('\\q{C}{C_1} = \\dfrac{\\q{C}{C_0} \\times ' + Vp + '}{' + Vf + '}') + '.' }, { value: mass / (V0 / 1000) * Vp / Vf, msg: 'Ça, c’est une concentration <b>massique</b> : passe par ' + m(Qn + ' = \\dfrac{' + Qm + '}{' + QM + '}') + '.' }] };
      else o = { ask: ask('la concentration massique de S₁', 'g·L⁻¹'), unit: 'g·L⁻¹', answer: Cf * s.M, what: m('\\q{Cm}{C_{m1}}') + ', concentration massique de ' + m('S_1'), sol: [s0, s1, s2, s3, m('\\q{Cm}{C_{m1}} = \\q{C}{C_1} \\times ' + QM + ' = ' + cx(Cf) + ' \\times ' + T(s.M, 4) + ' = ' + cmass(Cf * s.M)) + '. On retrouve ' + m('\\dfrac{' + cx(mass) + '}{' + cx(V0 / 1000, 4) + '} \\times \\dfrac{' + Vp + '}{' + Vf + '}') + '.'], ref: 'c-relation',
        traps: [{ value: mass / (V0 / 1000), msg: 'Ça, c’est la concentration massique de ' + m('S_0') + ' : il reste la dilution.' }, { value: Cf, msg: 'Ça, c’est la concentration <b>molaire</b> de ' + m('S_1') + ' : multiplie-la par ' + m(QM) + '.' }, { value: Cf / s.M, msg: m(QCm + ' = ' + QC + ' \\times ' + QM) + ' : on multiplie.' }] };
      return {
        type: 'Dissolution puis dilution', ask: o.ask, unit: o.unit, answer: o.answer, traps: o.traps, ref: o.ref, tol: Math.abs(o.answer) * 0.01,
        html: html + '<p>Calcule ' + o.what + '.</p>' + data(dataM(s.f)), solution: steps(o.sol)
      };
    }

    /* ---- protocoles et verrerie (cours III ; fiche, exercices 1.1, 2.2, 3.2, 4.1 ; livre, exercice 19) ---- */
    function instr(kind, label) { return '<span class="instr">' + FIG.mini(kind) + '<span>' + label + '</span></span>'; }
    var STEPS_DISS = ['Peser la masse de solide dans une coupelle, sur une balance', 'Introduire le solide dans la fiole jaugée à l’aide d’un entonnoir', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter avec de l’eau distillée jusqu’au trait de jauge, puis agiter'];
    var STEPS_DIL = ['Prélever le volume de solution mère avec une pipette jaugée', 'Introduire ce prélèvement dans la fiole jaugée', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter avec de l’eau distillée jusqu’au trait de jauge, puis agiter'];
    function protocole() {
      var t = pick(['type', 'type', 'prelever', 'contenir', 'suivante', 'erreur', 'menisque']);
      if (t === 'type') {
        var s = pick(SOLIDS), diss = rng() < 0.5, V = pick([50, 100, 250]), Vp2 = pick([5, 10, 20]);
        var html = diss ? '<p>On pèse ' + m(g(pick([0.25, 0.5, 1, 2.5]))) + ' ' + de(s) + ' solide (' + s.look + '), on introduit ce solide dans une fiole jaugée de ' + m(mL(V)) + ' et on complète avec de l’eau distillée jusqu’au trait de jauge.</p>'
          : '<p>On prélève ' + m(mL(Vp2)) + ' d’une solution ' + de(s) + ' avec une pipette jaugée, on les verse dans une fiole jaugée de ' + m(mL(V)) + ' et on complète avec de l’eau distillée jusqu’au trait de jauge.</p>';
        return mcq({
          type: 'Dissolution ou dilution ?', ref: diss ? 'c-dissolution' : 'c-dilution', html: html + '<p>A-t-on réalisé une dissolution ou une dilution ?</p>',
          solution: diss ? '<p>Une <b>dissolution</b> : on part d’un <b>solide</b>, que l’on dissout dans l’eau.</p>' : '<p>Une <b>dilution</b> : on part d’une <b>solution</b> déjà préparée (la solution mère), et on ajoute de l’eau. La quantité de matière de soluté ne change pas, la concentration diminue.</p>'
        }, diss ? 'une dissolution' : 'une dilution', [
          { html: diss ? 'une dilution' : 'une dissolution', why: diss ? 'Une dilution part d’une solution déjà préparée. Ici, on part d’un solide : c’est une dissolution.' : 'Une dissolution part d’un solide. Ici, on prélève une solution déjà préparée et on y ajoute de l’eau : c’est une dilution.' },
          { html: 'une réaction chimique', why: 'L’espèce chimique reste la même : on la ' + (diss ? 'dissout' : 'dilue') + ' seulement dans l’eau, sans la transformer.' }
        ]);
      }
      if (t === 'prelever' || t === 'contenir') {
        var Vx = t === 'prelever' ? pick([5, 10, 20, 25]) : pick([50, 100, 250, 500]), vol = mL(Vx).replace('\\ \\mathrm{mL}', '') + ' mL';
        var lab = function (k) { return { fiole: 'une fiole jaugée de ', pipette: 'une pipette jaugée de ', eprouvette: 'une éprouvette graduée de ', becher: 'un bécher de ' }[k] + vol.replace('\\,', ' '); };
        if (t === 'prelever') {
          return mcq({
            type: 'Choisir la verrerie', ref: 'c-verrerie', html: '<p>Pour une dilution, on doit prélever <b>précisément</b> ' + m(mL(Vx)) + ' de solution mère. Quelle verrerie utilise-t-on ?</p>',
            solution: '<p>Une <b>pipette jaugée</b> de ' + m(mL(Vx)) + ', munie d’une propipette : on remplit jusqu’au trait de jauge, et elle délivre exactement ce volume.</p>'
          }, instr('pipette', lab('pipette')), [
            { html: instr('eprouvette', lab('eprouvette')), why: 'Une éprouvette graduée ne donne qu’un volume <b>approché</b> : pas assez précise pour une dilution.' },
            { html: instr('becher', lab('becher')), why: 'Un bécher sert à contenir un liquide ; ses graduations sont très approximatives.' },
            { html: instr('fiole', lab('fiole')), why: 'La fiole jaugée contient la solution <b>finale</b> ; pour prélever un volume précis, on utilise une pipette jaugée.' }
          ]);
        }
        return mcq({
          type: 'Choisir la verrerie', ref: 'c-verrerie', html: '<p>On veut préparer ' + m(mL(Vx)) + ' de solution, de volume <b>précis</b>. Dans quelle verrerie la prépare-t-on ?</p>',
          solution: '<p>Dans une <b>fiole jaugée</b> de ' + m(mL(Vx)) + ' : remplie jusqu’au trait de jauge, elle contient exactement ce volume de solution.</p>'
        }, instr('fiole', lab('fiole')), [
          { html: instr('becher', lab('becher')), why: 'Un bécher ne donne qu’un volume approché : la concentration serait fausse.' },
          { html: instr('eprouvette', lab('eprouvette')), why: 'Une éprouvette graduée est moins précise qu’une fiole jaugée, et on ne peut pas y agiter la solution.' },
          { html: instr('pipette', 'une pipette jaugée de ' + (Vx >= 100 ? '50 mL' : '25 mL')), why: 'Une pipette jaugée sert à <b>prélever</b> un volume, pas à préparer la solution.' }
        ]);
      }
      if (t === 'suivante') {
        var dil = rng() < 0.5, list = dil ? STEPS_DIL : STEPS_DISS, i = pick([0, 1, 2]);
        var wrongs = list.filter(function (x, j) { return j !== i + 1 && j !== i; }).map(function (x) {
          var j = list.indexOf(x);
          return { html: x, why: j < i ? 'Cette étape est déjà faite : elle vient avant.' : 'Pas encore : ' + (j === 3 ? 'on dissout ou on mélange d’abord dans un peu d’eau (aux 2/3), puis on ajuste le volume au trait de jauge.' : 'il y a une étape avant.') };
        });
        if (i === 1) wrongs.push({ html: 'Compléter avec de l’eau distillée jusqu’au trait de jauge, sans agiter', why: 'On ajoute d’abord de l’eau aux 2/3 et on agite : ' + (dil ? 'la solution se mélange' : 'le solide se dissout') + ' avant d’ajuster le volume.' });
        return mcq({
          type: 'Protocole : l’étape suivante', ref: dil ? 'c-dilution' : 'c-dissolution',
          html: '<p>On prépare une solution par ' + (dil ? 'dilution' : 'dissolution') + '. On vient de faire l’étape : « ' + list[i] + ' ».</p><p>Quelle est l’étape suivante ?</p>',
          solution: '<p>Le protocole de la ' + (dil ? 'dilution' : 'dissolution') + ' :</p>' + steps(list.map(function (x, j) { return j === i + 1 ? '<b>' + x + '</b>' : x; }))
        }, list[i + 1], wrongs.slice(0, 3));
      }
      if (t === 'erreur') {
        var cases = [
          { steps: ['Peser 0,50 g de solide dans une coupelle', 'Le verser dans un bécher', 'Ajouter 100 mL d’eau distillée mesurés avec une éprouvette graduée', 'Agiter jusqu’à dissolution'], bad: 2,
            why: 'On veut 100 mL de <b>solution</b>, pas 100 mL d’eau : le solide occupe aussi un peu de volume, et l’éprouvette est peu précise. On prépare la solution dans une fiole jaugée de 100,0 mL.', ref: 'c-dissolution' },
          { steps: ['Prélever 10 mL de solution mère avec une éprouvette graduée', 'Les verser dans une fiole jaugée de 100,0 mL', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter jusqu’au trait de jauge, puis agiter'], bad: 0,
            why: 'Pour une dilution, le volume prélevé doit être précis : on utilise une <b>pipette jaugée</b> de 10,0 mL, pas une éprouvette.', ref: 'c-verrerie' },
          { steps: ['Prélever 20,0 mL de solution mère avec une pipette jaugée', 'Les verser dans une fiole jaugée de 100,0 mL', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Remplir la fiole un peu au-dessus du trait de jauge, puis agiter'], bad: 3,
            why: 'Au-dessus du trait de jauge, le volume est trop grand : la solution fille est trop diluée. On complète <b>jusqu’au</b> trait de jauge, le bas du ménisque sur le trait.', ref: 'c-verrerie' },
          { steps: ['Peser la masse de solide dans une coupelle', 'L’introduire dans la fiole jaugée avec un entonnoir', 'Ajouter de l’eau distillée aux 2/3, puis agiter', 'Compléter jusqu’à ce que le haut du ménisque touche le trait de jauge'], bad: 3,
            why: 'C’est le <b>bas</b> du ménisque qui doit être sur le trait de jauge, l’œil à la hauteur du trait.', ref: 'c-verrerie' }
        ];
        var c = pick(cases);
        return mcq({
          type: 'Protocole : trouver l’erreur', ref: c.ref, html: '<p>Un élève écrit ce protocole :</p>' + steps(c.steps) + '<p>Quelle étape est fausse ?</p>',
          solution: '<p>L’étape ' + (c.bad + 1) + ' : ' + c.why + '</p>'
        }, 'l’étape ' + (c.bad + 1), [0, 1, 2, 3].filter(function (j) { return j !== c.bad; }).map(function (j) {
          return { html: 'l’étape ' + (j + 1), why: 'L’étape ' + (j + 1) + ' est correcte. Regarde la verrerie utilisée et le volume obtenu à chaque étape.' };
        }));
      }
      return mcq({
        type: 'Lire un trait de jauge', ref: 'c-verrerie', html: '<p>On complète une fiole jaugée avec de l’eau distillée. Quand le volume est-il exactement le bon ?</p>',
        solution: '<p>Quand le <b>bas du ménisque</b> (la surface incurvée du liquide) est sur le trait de jauge, l’œil à la hauteur du trait.</p>'
      }, 'quand le bas du ménisque est sur le trait de jauge, l’œil à la hauteur du trait', [
        { html: 'quand le haut du ménisque est sur le trait de jauge', why: 'On lit le <b>bas</b> du ménisque : sinon, il manque un peu de liquide.' },
        { html: 'quand le liquide dépasse un peu le trait de jauge, par précaution', why: 'Au-dessus du trait, le volume est trop grand et la concentration trop petite.' },
        { html: 'quand le trait de jauge est sous le ménisque, vu d’au-dessus', why: 'Vu d’au-dessus, on lit mal (erreur de parallaxe) : l’œil doit être à la hauteur du trait.' }
      ]);
    }

    /* ---- vocabulaire et énoncés du cours ---- */
    var CONCEPTS = [
      function () { return mcq({ type: 'Solution, soluté, solvant', ref: 'c-solution', html: '<p>Dans le sérum physiologique, solution de chlorure de sodium dans l’eau, l’eau est :</p>', solution: '<p>Le <b>solvant</b> : le liquide majoritaire, dans lequel le soluté (le chlorure de sodium) est dissous. Comme le solvant est l’eau, c’est une solution <b>aqueuse</b>.</p>' },
        'le solvant', [{ html: 'le soluté', why: 'Le soluté est l’espèce dissoute, minoritaire : ici, le chlorure de sodium.' }, { html: 'la solution', why: 'La solution, c’est le mélange homogène du soluté et du solvant.' }]); },
      function () { return mcq({ type: 'Solution, soluté, solvant', ref: 'c-solution', html: '<p>Une solution aqueuse est une solution dont :</p>', solution: '<p>Le <b>solvant est l’eau</b>.</p>' },
        'le solvant est l’eau', [{ html: 'le soluté est l’eau', why: 'L’eau est majoritaire : c’est le solvant. Le soluté est l’espèce dissoute.' }, { html: 'le soluté est un liquide', why: 'Le soluté peut être solide, liquide ou gazeux. « Aqueuse » veut dire que le solvant est l’eau.' }]); },
      function () { return mcq({ type: 'La mole', ref: 'c-mole', html: '<p>Une mole d’entités (atomes, ions, molécules) contient :</p>', solution: '<p>' + m('N_A = 6{,}0 \\times 10^{23}') + ' entités : c’est la constante d’Avogadro.</p>' },
        m('6{,}0 \\times 10^{23}') + ' entités', [{ html: '12 entités', why: '12,0 g, c’est la masse d’une mole d’atomes de carbone, pas un nombre d’entités.' }, { html: m('6{,}0 \\times 10^{-23}') + ' entités', why: 'Une mole est un très grand paquet : l’exposant est positif, ' + m('10^{23}') + '.' }]); },
      function () { return mcq({ type: 'Unités', ref: 'c-cm', html: '<p>La concentration massique ' + m(QCm) + ' s’exprime en :</p>', solution: '<p>En <b>grammes par litre</b> (g·L⁻¹) : ' + m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', une masse en g divisée par un volume en L.</p>' },
        'g·L⁻¹', [{ html: 'mol·L⁻¹', why: 'C’est l’unité de la concentration <b>molaire</b> ' + m(QC) + '.' }, { html: 'g·mol⁻¹', why: 'C’est l’unité de la <b>masse molaire</b> ' + m(QM) + '.' }]); },
      function () { return mcq({ type: 'Unités', ref: 'c-c', html: '<p>La concentration molaire ' + m(QC) + ' s’exprime en :</p>', solution: '<p>En <b>moles par litre</b> (mol·L⁻¹) : ' + m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + '.</p>' },
        'mol·L⁻¹', [{ html: 'g·L⁻¹', why: 'C’est l’unité de la concentration <b>massique</b> ' + m(QCm) + '.' }, { html: 'mol', why: 'La mole est l’unité de la quantité de matière ' + m(Qn) + ' ; une concentration est rapportée au volume.' }]); },
      function () { return mcq({ type: 'Le volume de la solution', ref: 'c-cm', html: '<p>Dans ' + m(QCm + ' = \\dfrac{' + Qm + '}{' + QV + '}') + ', le volume ' + m(QV) + ' est :</p>', solution: '<p>Le volume de la <b>solution</b> (soluté + solvant), pas seulement celui du solvant.</p>' },
        'le volume de la solution', [{ html: 'le volume d’eau ajouté', why: 'Attention : le soluté occupe aussi du volume. On utilise le volume de la solution obtenue.' }, { html: 'le volume du soluté', why: 'C’est le volume total de la solution, soluté et solvant ensemble.' }]); },
      function () { return mcq({ type: 'Dilution', ref: 'c-dilution', html: '<p>Lors d’une dilution, quelle grandeur ne change pas ?</p>', solution: '<p>La <b>quantité de matière</b> de soluté : l’eau ajoutée n’apporte pas de soluté. D’où ' + m(Cmere + ' \\times ' + Vp + ' = ' + Cfille + ' \\times ' + Vf) + '.</p>' },
        'la quantité de matière de soluté', [{ html: 'la concentration', why: 'La concentration diminue : le même soluté est réparti dans un plus grand volume.' }, { html: 'le volume de la solution', why: 'Le volume augmente : on ajoute de l’eau.' }]); },
      function () { return mcq({ type: 'Dilution', ref: 'c-dilution', html: '<p>Pour diluer une solution 10 fois, on peut :</p>', solution: '<p>Prélever ' + m(mL(10)) + ' de solution mère à la pipette jaugée et compléter à ' + m(mL(100)) + ' dans une fiole jaugée : ' + m('F = \\dfrac{100}{10} = 10') + '.</p>' },
        'prélever 10,0 mL et compléter à 100,0 mL', [{ html: 'prélever 10,0 mL et ajouter 100 mL d’eau', why: 'On obtiendrait 110 mL de solution : la solution serait diluée 11 fois. On complète <b>jusqu’à</b> 100,0 mL.' }, { html: 'prélever 100,0 mL et compléter à 10,0 mL', why: 'Une dilution augmente le volume : on complète jusqu’à un volume plus grand que le volume prélevé.' }]); },
      function () { return mcq({ type: 'Masse molaire', ref: 'c-masse-molaire', html: '<p>La masse molaire atomique d’un élément est :</p>', solution: '<p>La masse d’<b>une mole d’atomes</b> de cet élément, en g·mol⁻¹ ; on la lit dans la classification périodique.</p>' },
        'la masse d’une mole d’atomes de cet élément', [{ html: 'la masse d’un seul atome', why: 'Un atome a une masse minuscule (environ ' + m('10^{-23}') + ' g). La masse molaire, c’est la masse de ' + m('6{,}0 \\times 10^{23}') + ' atomes.' }, { html: 'le nombre d’atomes dans une mole', why: 'Ça, c’est la constante d’Avogadro ' + m('N_A') + '.' }]); },
      function () { return mcq({ type: 'Concentrations', ref: 'c-relation', html: '<p>Comment passe-t-on de la concentration molaire ' + m(QC) + ' à la concentration massique ' + m(QCm) + ' ?</p>', solution: '<p>' + m(QCm + ' = ' + QC + ' \\times ' + QM) + ' : on multiplie par la masse molaire du soluté.</p>' },
        m(QCm + ' = ' + QC + ' \\times ' + QM), [{ html: m(QCm + ' = \\dfrac{' + QC + '}{' + QM + '}'), why: 'Vérifie les unités : (mol·L⁻¹) × (g·mol⁻¹) = g·L⁻¹. On multiplie.' }, { html: m(QCm + ' = ' + QC + ' \\times ' + QV), why: m(QC + ' \\times ' + QV) + ' donne une quantité de matière, en mol.' }]); },
      function () { return mcq({ type: 'Dissolution', ref: 'c-dissolution', html: '<p>On dissout deux fois plus de soluté dans le même volume de solution. La concentration :</p>', solution: '<p>Elle <b>double</b> : ' + m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ' est proportionnelle à la quantité de soluté.</p>' },
        'double', [{ html: 'est divisée par deux', why: 'Plus de soluté dans le même volume : la solution est plus concentrée.' }, { html: 'ne change pas', why: m(QC + ' = \\dfrac{' + Qn + '}{' + QV + '}') + ' : si ' + m(Qn) + ' double à volume égal, ' + m(QC) + ' double.' }]); }
    ];
    function concept() { return pick(CONCEPTS)(); }

    /* ---- tirage ---- */
    var RAW = { molaire: molaire, quantite: quantite, cmass: massique, cmol: cmol, relation: relation, dissolutionMasse: dissolutionMasse, dissolutionC: dissolutionC,
      dilutionV: dilutionV, dilutionC: dilutionC, deuxEtapes: deuxEtapes, protocole: protocole, concept: concept };
    // carte du cours à revoir pour chaque type de question (lien « À revoir » après l'évaluation)
    var REF = { molaire: 'c-masse-molaire', quantite: 'c-masse-molaire', cmass: 'c-cm', cmol: 'c-c', relation: 'c-relation', dissolutionMasse: 'c-dissolution', dissolutionC: 'c-dissolution',
      dilutionV: 'c-dilution', dilutionC: 'c-dilution', deuxEtapes: 'c-dilution', protocole: 'c-verrerie', concept: 'c-solution' };
    /**
     * Type, carte du cours à revoir, et pièges exploitables : une erreur fréquente à moins de 3 % de la
     * bonne réponse se confondrait avec un simple arrondi, on ne la signale pas.
     */
    function tag(kind, o) {
      o.kind = kind; o.ref = o.ref || REF[kind];
      if (o.tol === undefined) delete o.tol;
      if (o.traps) {
        var seen = [];
        o.traps = o.traps.filter(function (t) {
          if (!t || !isFinite(t.value) || Math.abs(t.value - o.answer) <= 0.03 * Math.abs(o.answer) + (o.tol || 0)) return false;
          if (seen.some(function (v) { return Math.abs(v - t.value) <= 0.015 * Math.abs(v) + 1e-12; })) return false;
          seen.push(t.value);
          return true;
        });
      }
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { molaire: 2, quantite: 2, cmass: 3, cmol: 3, relation: 2, dissolutionMasse: 3, dissolutionC: 3, dilutionV: 3, dilutionC: 3, deuxEtapes: 2, protocole: 3, concept: 2 };
    var last = null;
    function training() {
      var keys = Object.keys(WEIGHTS).filter(function (k) { return k !== last; });
      var total = keys.reduce(function (s, k) { return s + WEIGHTS[k]; }, 0), r = rng() * total, choice = keys[0];
      for (var i = 0; i < keys.length; i++) { r -= WEIGHTS[keys[i]]; if (r < 0) { choice = keys[i]; break; } }
      last = choice;
      return KINDS[choice]();
    }
    /** Copie d'évaluation : 8 questions, 20 points. */
    function exam() {
      function pts(kind, p) { var o = KINDS[kind](); o.points = p; return o; }
      return [
        pts('molaire', 2), pts(pick(['quantite', 'cmol', 'cmass']), 2), pts('relation', 2), pts('dissolutionMasse', 3),
        pts('dissolutionC', 2), pts('dilutionV', 3), pts(pick(['dilutionC', 'deuxEtapes']), 3), pts(pick(['protocole', 'concept']), 3)
      ];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return { make: make, EXAM_QUESTIONS: 8, FIG: FIG, MA: MA, SPECIES: SPECIES, PIPETTES: PIPETTES, FIOLES: FIOLES, atoms: atoms, molar: molar, tint: tint, cx: cx };
});
