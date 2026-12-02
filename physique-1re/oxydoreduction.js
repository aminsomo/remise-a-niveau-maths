/* ==========================================================================
   Chapitre 9 — Oxydoréduction et piles : chimie des demi-équations, schémas de
   piles (SVG) et banque de questions paramétrées.
   Inspirée du cours (oxydant, réducteur, couple Ox/Red, demi-équation
   Ox + n e⁻ = Red et sa méthode en 4 étapes, réaction d'oxydoréduction, méthode
   d'écriture de l'équation, piles : anode, cathode, électrolyte, pile Daniell) et
   des exercices : fiche du chapitre 9 (exercices 1 à 5 ; types DS 6, 7 et 8 : Al
   et Cu²⁺, MnO₄⁻ et Fe²⁺, zinc et acide chlorhydrique avec les tests
   d'identification, pile à combustible) et feuille « Pour s'entraîner » (mercure et
   ions argent, demi-équations de IO₃⁻/I₂, HClO/Cl₂…, I₂ et SO₂, NO₃⁻ et Zn, Br₂ et
   S₂O₃²⁻, Au³⁺ et Mg, PbO₂/PbO, eau de Javel, acide nitrique et cuivre).

   La chimie suit la méthode du cours : une demi-équation s'écrit en conservant
   les éléments autres que O et H, puis O (molécules d'eau), puis H (ions H⁺), puis
   la charge (électrons, du côté de l'oxydant) ; l'équation de la réaction combine
   deux demi-équations qui échangent autant d'électrons, puis se simplifie.
   Chaque générateur de question renvoie { type, ask, html, answer, unit, traps, solution },
   un QCM { type, ask, html, choices, answer, solution }, ou une équation à compléter
   { type, ask, html, equation: { left, right, arrow }, answer: [nombres], answerTex,
   diagnose(valeurs), solution }.
   Utilisé par la page (window.ChapterBank) et par les tests (node --test).
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../assets/core.js'));
  else root.ChapterBank = factory(root.CourseCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  /* =====================================================================
     Espèces chimiques : formule, charge, écriture
     ===================================================================== */
  var SUPN = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBN = '₀₁₂₃₄₅₆₇₈₉';
  var CACHE = {};
  /**
   * Une espèce à partir de son code : 'MnO4^-', 'Cr2O7^2-', 'Fe^3+', 'H^+', 'H2O', 'e^-'.
   * → { code, el: { Mn: 1, O: 4 }, order: ['Mn', 'O'], z, tex, txt }
   */
  function sp(code) {
    if (CACHE[code]) return CACHE[code];
    var o;
    if (code === 'e^-') o = { code: code, el: {}, order: [], z: -1, e: true, tex: '\\mathrm{e^{-}}', txt: 'e⁻' };
    else {
      var parts = code.split('^'), f = parts[0], ch = parts[1] || '', z = 0, mm;
      if (ch) { mm = /^(\d*)([+-])$/.exec(ch); z = (mm[1] ? +mm[1] : 1) * (mm[2] === '+' ? 1 : -1); }
      var el = {}, order = [], re = /([A-Z][a-z]?)(\d*)/g;
      while ((mm = re.exec(f))) { if (!(mm[1] in el)) { el[mm[1]] = 0; order.push(mm[1]); } el[mm[1]] += mm[2] ? +mm[2] : 1; }
      var chTex = z === 0 ? '' : '^{' + (Math.abs(z) > 1 ? Math.abs(z) : '') + (z > 0 ? '+' : '-') + '}';
      var chTxt = z === 0 ? '' : (Math.abs(z) > 1 ? String(Math.abs(z)).replace(/\d/g, function (d) { return SUPN[d]; }) : '') + (z > 0 ? '⁺' : '⁻');
      o = { code: code, el: el, order: order, z: z, tex: '\\mathrm{' + f.replace(/(\d+)/g, '_{$1}') + chTex + '}', txt: f.replace(/\d/g, function (d) { return SUBN[d]; }) + chTxt };
    }
    CACHE[code] = o;
    return o;
  }
  /** Noms des espèces (énoncés), comme sur les fiches. */
  var NAMES = {
    'Cu^2+': 'ions cuivre', 'Cu': 'cuivre', 'Zn^2+': 'ions zinc', 'Zn': 'zinc', 'Fe^2+': 'ions fer(II)', 'Fe^3+': 'ions fer(III)', 'Fe': 'fer',
    'Ag^+': 'ions argent', 'Ag': 'argent', 'Al^3+': 'ions aluminium', 'Al': 'aluminium', 'Mg^2+': 'ions magnésium', 'Mg': 'magnésium',
    'Au^3+': 'ions or', 'Au': 'or', 'Ni^2+': 'ions nickel', 'Ni': 'nickel', 'Cd^2+': 'ions cadmium', 'Cd': 'cadmium', 'Pb^2+': 'ions plomb', 'Pb': 'plomb',
    'H^+': 'ions hydrogène', 'H2': 'dihydrogène', 'I2': 'diiode', 'I^-': 'ions iodure', 'Br2': 'dibrome', 'Br^-': 'ions bromure', 'Cl2': 'dichlore', 'Cl^-': 'ions chlorure',
    'S4O6^2-': 'ions tétrathionate', 'S2O3^2-': 'ions thiosulfate', 'MnO4^-': 'ions permanganate', 'Mn^2+': 'ions manganèse', 'Cr2O7^2-': 'ions dichromate', 'Cr^3+': 'ions chrome(III)',
    'H2O2': 'peroxyde d’hydrogène', 'H2O': 'eau', 'O2': 'dioxygène', 'NO3^-': 'ions nitrate', 'NO': 'monoxyde d’azote', 'SO4^2-': 'ions sulfate', 'SO2': 'dioxyde de soufre',
    'IO3^-': 'ions iodate', 'HClO': 'acide hypochloreux', 'ClO^-': 'ions hypochlorite', 'PbO2': 'dioxyde de plomb', 'PbO': 'oxyde de plomb', 'CO2': 'dioxyde de carbone',
    'H2C2O4': 'acide oxalique', 'C2H4O': 'éthanal', 'C2H6O': 'éthanol', 'C2H4O2': 'acide éthanoïque', 'Hg2^2+': 'ions mercure(I)', 'Hg': 'mercure'
  };
  function name(code) { return NAMES[code] || sp(code).txt; }
  /** « les ions cuivre Cu²⁺ », « le zinc Zn » (LaTeX) : nom + formule. */
  function named(code) { return name(code) + ' \\(' + sp(code).tex + '\\)'; }

  /* =====================================================================
     Demi-équations (méthode du cours) et équations de réaction
     ===================================================================== */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  /** Ajoute (code, k) à une liste de termes [[code, k]…], en regroupant une espèce déjà présente. */
  function put(list, code, k) {
    if (!k) return list;
    for (var i = 0; i < list.length; i++) if (list[i][0] === code) { list[i][1] += k; return list; }
    list.push([code, k]);
    return list;
  }
  function reduce(sides) {
    var g = 0;
    sides.forEach(function (side) { side.forEach(function (t) { g = gcd(g, t[1]); }); });
    if (g > 1) sides.forEach(function (side) { side.forEach(function (t) { t[1] /= g; }); });
    return g || 1;
  }
  /**
   * Demi-équation du couple ox/red, écrite Ox + … + n e⁻ = Red + … , avec les plus petits entiers.
   * Renvoie { ox, red, L, R, n, steps } ; steps garde les étapes de la méthode du cours
   * (élément principal, O par H₂O, H par H⁺, charges par e⁻) pour la correction.
   */
  function half(oxCode, redCode) {
    var ox = sp(oxCode), red = sp(redCode);
    var main = ox.order.filter(function (e) { return e !== 'O' && e !== 'H'; })[0] || red.order.filter(function (e) { return e !== 'O' && e !== 'H'; })[0] || null;
    var a = 1, b = 1;
    if (main) { var cO = ox.el[main] || 0, cR = red.el[main] || 0, g = gcd(cO, cR); a = cR / g; b = cO / g; }
    var w = a * (ox.el.O || 0) - b * (red.el.O || 0);                          // molécules d'eau : à droite si w > 0
    var h = b * (red.el.H || 0) + (w > 0 ? 2 * w : 0) - a * (ox.el.H || 0) - (w < 0 ? -2 * w : 0); // ions H⁺ : à gauche si h > 0
    var qL = a * ox.z + (h > 0 ? h : 0), qR = b * red.z + (h < 0 ? -h : 0), n = qL - qR;
    if (n <= 0) throw new Error('couple ' + oxCode + '/' + redCode + ' : ' + n + ' électron(s) du côté de l’oxydant');
    var L = put([], oxCode, a), R = put([], redCode, b);
    if (w < 0) put(L, 'H2O', -w);
    if (h > 0) put(L, 'H^+', h);
    put(L, 'e^-', n);
    if (w > 0) put(R, 'H2O', w);
    if (h < 0) put(R, 'H^+', -h);
    var k = reduce([L, R]);
    return { ox: oxCode, red: redCode, L: L, R: R, n: n / k, steps: { main: main, a: a, b: b, w: w, h: h, qL: qL, qR: qR, n: n, k: k } };
  }
  function coefOf(list, code) { for (var i = 0; i < list.length; i++) if (list[i][0] === code) return list[i][1]; return 0; }
  function scaled(list, k, skipE) { return list.filter(function (t) { return !(skipE && t[0] === 'e^-'); }).map(function (t) { return [t[0], t[1] * k]; }); }
  /**
   * Équation de la réaction entre l'oxydant du couple c1 et le réducteur du couple c2 (couples [Ox, Red]).
   * Méthode du cours : multiplier les demi-équations pour échanger autant d'électrons, additionner,
   * simplifier les espèces des deux côtés (H⁺, H₂O), regrouper, plus petits entiers.
   */
  function reaction(c1, c2) {
    var h1 = half(c1[0], c1[1]), h2 = half(c2[0], c2[1]), Lc = lcm(h1.n, h2.n), k1 = Lc / h1.n, k2 = Lc / h2.n;
    var reac = [], prod = [];
    // ordre : l'oxydant, le réducteur, puis H⁺ ou H₂O ; produits : le réducteur et l'oxydant formés, puis H₂O ou H⁺
    put(reac, c1[0], k1 * coefOf(h1.L, c1[0])); put(reac, c2[1], k2 * coefOf(h2.R, c2[1]));
    put(prod, c1[1], k1 * coefOf(h1.R, c1[1])); put(prod, c2[0], k2 * coefOf(h2.L, c2[0]));
    scaled(h1.L, k1, true).forEach(function (t) { if (t[0] !== c1[0]) put(reac, t[0], t[1]); });
    scaled(h2.R, k2).forEach(function (t) { if (t[0] !== c2[1]) put(reac, t[0], t[1]); });
    scaled(h1.R, k1).forEach(function (t) { if (t[0] !== c1[1]) put(prod, t[0], t[1]); });
    scaled(h2.L, k2, true).forEach(function (t) { if (t[0] !== c2[0]) put(prod, t[0], t[1]); });
    var raw = { reac: reac.map(function (t) { return t.slice(); }), prod: prod.map(function (t) { return t.slice(); }) };
    // simplification : une espèce présente des deux côtés
    var cancelled = [];
    reac.forEach(function (t) {
      var j = prod.findIndex(function (u) { return u[0] === t[0]; });
      if (j < 0) return;
      var m = Math.min(t[1], prod[j][1]);
      cancelled.push([t[0], m]);
      t[1] -= m; prod[j][1] -= m;
    });
    reac = reac.filter(function (t) { return t[1] > 0; }); prod = prod.filter(function (t) { return t[1] > 0; });
    var g = reduce([reac, prod]);
    return { c1: c1, c2: c2, h1: h1, h2: h2, k1: k1, k2: k2, e: Lc / g, g: g, reac: reac, prod: prod, raw: raw, cancelled: cancelled };
  }

  /* ---------- écriture LaTeX d'une équation ---------- */
  function coefTex(k) { return k === 1 ? '' : k + '\\,'; }
  function sideTex(list) { return list.map(function (t) { return coefTex(t[1]) + sp(t[0]).tex; }).join(' + '); }
  function eqTex(L, R, arrow) { return sideTex(L) + (arrow === '=' ? ' = ' : ' \\longrightarrow ') + sideTex(R); }
  function halfTex(hh, oxidation) { return oxidation ? eqTex(hh.R, hh.L, '=') : eqTex(hh.L, hh.R, '='); }
  function m(t) { return '\\(' + t + '\\)'; }
  /** Charge écrite avec son signe : +3, −1, 0. */
  function qtxt(q) { return q === 0 ? '0' : (q > 0 ? '+' : '−') + Math.abs(q); }

  /**
   * Bilan d'une équation (termes et nombres de l'élève) : atomes de chaque élément et charges, de chaque côté.
   */
  function balanceOf(L, R, coefs) {
    var at = {}, q = [0, 0], order = [];
    function add(code, k, s) {
      var o = sp(code);
      o.order.forEach(function (e) { if (!(e in at)) { at[e] = [0, 0]; order.push(e); } at[e][s] += k * o.el[e]; });
      q[s] += k * o.z;
    }
    L.forEach(function (code, i) { add(code, coefs[i], 0); });
    R.forEach(function (code, i) { add(code, coefs[L.length + i], 1); });
    // ordre de la méthode : éléments autres que O et H, puis O, puis H
    order.sort(function (x, y) { var r = function (e) { return e === 'O' ? 1 : e === 'H' ? 2 : 0; }; return r(x) - r(y); });
    return { at: at, q: q, order: order };
  }
  /**
   * Diagnostic des nombres de l'élève pour une équation à compléter :
   * électrons échangés (équation de réaction), éléments, charges, puis plus petits entiers.
   * o : { L, R : codes du modèle, answer, half : true pour une demi-équation, ox, red (réaction : codes de l'oxydant et du réducteur), h1, h2 }
   */
  function diagnose(o, coefs) {
    var ans = o.answer;
    if (coefs.length !== ans.length || coefs.every(function (c, j) { return c === ans[j]; })) return null;
    if (o.ox) {
      // autant d'électrons captés par l'oxydant que cédés par le réducteur
      // (seulement si l'oxydant et le réducteur restent dans l'équation : l'eau oxydée peut s'être simplifiée)
      var a1 = coefOf(o.h1.L, o.ox), b2 = coefOf(o.h2.R, o.red), iOx = o.L.indexOf(o.ox), iRed = o.L.indexOf(o.red);
      var cOx = coefs[iOx], cRed = coefs[iRed], capt = cOx * o.h1.n / a1, ced = cRed * o.h2.n / b2;
      if (iOx >= 0 && iRed >= 0 && Math.abs(capt - ced) > 1e-9) {
        return '<p>Les électrons ne sont pas équilibrés : ' + cOx + ' ' + m(sp(o.ox).tex) + ' captent ' + C.fmtNum(capt, 4) + ' électron' + (capt > 1 ? 's' : '') + ', ' +
          cRed + ' ' + m(sp(o.red).tex) + ' en cèdent ' + C.fmtNum(ced, 4) + '. Multiplie les demi-équations pour que l’oxydant capte autant d’électrons que le réducteur en cède.</p>';
      }
    }
    var b = balanceOf(o.L, o.R, coefs);
    for (var i = 0; i < b.order.length; i++) {
      var e = b.order[i], v = b.at[e];
      if (v[0] !== v[1]) {
        var how = e === 'O' ? (o.half ? ' On équilibre l’oxygène avec des molécules d’eau ' + m('\\mathrm{H_2O}') + '.' : '') : e === 'H' ? (o.half ? ' On équilibre l’hydrogène avec des ions ' + m('\\mathrm{H^{+}}') + '.' : '') : (o.half ? ' On commence par les éléments autres que O et H.' : '');
        return '<p>Les atomes ' + m('\\mathrm{' + e + '}') + ' ne sont pas conservés : ' + v[0] + ' à gauche, ' + v[1] + ' à droite.' + how + '</p>';
      }
    }
    if (b.q[0] !== b.q[1]) {
      return '<p>La charge n’est pas conservée : ' + m(qtxt(b.q[0])) + ' à gauche, ' + m(qtxt(b.q[1])) + ' à droite.' +
        (o.half ? ' Ce sont les électrons, du côté de l’oxydant, qui équilibrent les charges.' : '') + '</p>';
    }
    // tout est conservé : un multiple de la bonne réponse ?
    var k = coefs[0] / ans[0];
    if (k > 1 && coefs.every(function (c, j) { return Math.abs(c - k * ans[j]) < 1e-9; })) {
      return '<p>Ton équation est équilibrée, mais pas avec les plus petits nombres entiers : divise tous les nombres par ' + C.fmtNum(k, 3) + '.</p>';
    }
    return '<p>Les atomes et les charges sont conservés, mais ce n’est pas l’équation attendue : repars des deux demi-équations du cours.</p>';
  }

  /* =====================================================================
     Couples et réactions des fiches
     ===================================================================== */
  var COUPLES = {
    Cu: ['Cu^2+', 'Cu'], Zn: ['Zn^2+', 'Zn'], Fe: ['Fe^2+', 'Fe'], Fe3: ['Fe^3+', 'Fe^2+'], Ag: ['Ag^+', 'Ag'], Al: ['Al^3+', 'Al'], Mg: ['Mg^2+', 'Mg'],
    Au: ['Au^3+', 'Au'], Ni: ['Ni^2+', 'Ni'], Cd: ['Cd^2+', 'Cd'], Pb: ['Pb^2+', 'Pb'], H: ['H^+', 'H2'], I2: ['I2', 'I^-'], Br2: ['Br2', 'Br^-'], Cl2: ['Cl2', 'Cl^-'],
    S4O6: ['S4O6^2-', 'S2O3^2-'], MnO4: ['MnO4^-', 'Mn^2+'], Cr2O7: ['Cr2O7^2-', 'Cr^3+'], H2O2: ['H2O2', 'H2O'], O2: ['O2', 'H2O'], O2H2O2: ['O2', 'H2O2'],
    NO3: ['NO3^-', 'NO'], SO4: ['SO4^2-', 'SO2'], IO3: ['IO3^-', 'I2'], HClO: ['HClO', 'Cl2'], ClO: ['ClO^-', 'Cl^-'], ClOCl2: ['ClO^-', 'Cl2'], PbO2: ['PbO2', 'PbO'],
    CO2: ['CO2', 'H2C2O4'], ethanal: ['C2H4O', 'C2H6O'], acide: ['C2H4O2', 'C2H4O'], Hg: ['Hg2^2+', 'Hg']
  };
  // demi-équations à écrire (fiche 2, « Pour s'entraîner » 2 et 5, cours) : au moins un nombre différent de 1
  var HALF_POOL = ['Cu', 'Zn', 'Fe', 'Al', 'Mg', 'Au', 'Ni', 'H', 'I2', 'Br2', 'Cl2', 'S4O6', 'MnO4', 'Cr2O7', 'H2O2', 'O2', 'O2H2O2', 'NO3', 'SO4', 'IO3', 'HClO', 'ClO', 'ClOCl2', 'PbO2', 'CO2', 'ethanal', 'acide', 'Hg'];
  // les demi-équations qui demandent H₂O et H⁺ (méthode complète)
  var ACID_POOL = ['MnO4', 'Cr2O7', 'H2O2', 'O2', 'O2H2O2', 'NO3', 'SO4', 'IO3', 'HClO', 'ClO', 'ClOCl2', 'PbO2', 'CO2', 'ethanal', 'acide'];
  /**
   * Réactions des fiches (l'oxydant du couple ox réagit avec le réducteur du couple red), avec leur contexte.
   * Toutes ont lieu spontanément.
   */
  var REACTIONS = [
    { ox: 'Ag', red: 'Zn', ctx: 'On plonge une lame de zinc dans une solution de nitrate d’argent (ions argent).' },
    { ox: 'Cu', red: 'Zn', ctx: 'On plonge une lame de zinc dans une solution bleue de sulfate de cuivre : un dépôt rouge de cuivre apparaît.' },
    { ox: 'Cu', red: 'Al', ctx: 'On plonge une feuille d’aluminium dans une solution d’ions cuivre.' },
    { ox: 'Cu', red: 'Fe', ctx: 'On plonge un clou en fer dans une solution de sulfate de cuivre : il se couvre de cuivre.' },
    { ox: 'Ag', red: 'Cu', ctx: 'On plonge un fil de cuivre dans une solution de nitrate d’argent : des cristaux d’argent apparaissent et la solution bleuit.' },
    { ox: 'Au', red: 'Mg', ctx: 'Les ions or réagissent avec le magnésium : un dépôt d’or métallique se forme.' },
    { ox: 'H', red: 'Zn', ctx: 'On plonge une lame de zinc dans de l’acide chlorhydrique : un gaz se dégage.' },
    { ox: 'H', red: 'Fe', ctx: 'De la paille de fer est attaquée par l’acide chlorhydrique : un gaz se dégage.' },
    { ox: 'H', red: 'Mg', ctx: 'Un ruban de magnésium est attaqué par l’acide chlorhydrique.' },
    { ox: 'H', red: 'Al', ctx: 'Une feuille d’aluminium est attaquée par l’acide chlorhydrique.' },
    { ox: 'Ag', red: 'Hg', ctx: 'Le mercure réagit avec les ions argent.' },
    { ox: 'Fe3', red: 'I2', ctx: 'On mélange une solution d’ions fer(III) et une solution d’ions iodure : la solution brunit (diiode).' },
    { ox: 'Cl2', red: 'Fe3', ctx: 'On fait barboter du dichlore dans une solution d’ions fer(II).' },
    { ox: 'I2', red: 'SO4', ctx: 'Le diiode réagit avec le dioxyde de soufre dissous.' },
    { ox: 'I2', red: 'S4O6', ctx: 'On verse une solution de thiosulfate dans une solution de diiode : la couleur brune disparaît.' },
    { ox: 'Br2', red: 'S4O6', ctx: 'Le dibrome réagit avec les ions thiosulfate.' },
    { ox: 'NO3', red: 'Zn', ctx: 'Les ions nitrate, en milieu acide, réagissent avec le zinc métallique.' },
    { ox: 'NO3', red: 'Cu', ctx: 'Le cuivre métallique réagit avec l’acide nitrique : la solution bleuit et un gaz se dégage.' },
    { ox: 'MnO4', red: 'Fe3', ctx: 'On verse une solution violette de permanganate de potassium dans une solution d’ions fer(II), en milieu acide.' },
    { ox: 'MnO4', red: 'O2H2O2', ctx: 'On verse de l’eau oxygénée dans une solution violette de permanganate de potassium acidifiée : elle se décolore.' },
    { ox: 'H2O2', red: 'I2', ctx: 'L’eau oxygénée réagit avec les ions iodure en milieu acide.' },
    { ox: 'ClOCl2', red: 'Cl2', ctx: 'On mélange de l’eau de Javel (ions hypochlorite) et un détartrant acide (ions chlorure) : un gaz toxique se dégage.' },
    { ox: 'ClO', red: 'O2', ctx: 'Les ions hypochlorite de l’eau de Javel oxydent lentement l’eau.' },
    { ox: 'Cr2O7', red: 'ethanal', ctx: 'Dans un éthylotest, les ions dichromate orange oxydent l’éthanol en éthanal et deviennent verts (ions chrome(III)).' },
    { ox: 'O2', red: 'H', ctx: 'Dans une pile à combustible, le dioxygène réagit avec le dihydrogène.' },
    { ox: 'IO3', red: 'I2', ctx: 'Les ions iodate réagissent avec les ions iodure en milieu acide : du diiode se forme.' }
  ];
  REACTIONS.forEach(function (r) { r.c1 = COUPLES[r.ox]; r.c2 = COUPLES[r.red]; r.eq = reaction(r.c1, r.c2); });

  /* =====================================================================
     Schémas (SVG) : pile à deux compartiments, pile à combustible
     ===================================================================== */
  function r1(x) { return String(Math.round(x * 10) / 10); }
  function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function text(x, y, s, anchor, cls) {
    var lines = String(s).split('\n');
    var body = xml(lines[0]) + lines.slice(1).map(function (l, i) { return '<tspan x="' + r1(x) + '" y="' + r1(y + 16 * (i + 1)) + '">' + xml(l) + '</tspan>'; }).join('');
    return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor && anchor !== 'start' ? ' text-anchor="' + anchor + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</text>';
  }
  function svg(w, h, label, body, cls) {
    return '<svg class="fig verre' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + xml(label) + '">' + body + '</svg>';
  }
  /** Flèche horizontale (x1 → x2) au niveau y, de la classe cls (e : électrons, i : courant), étiquette au-dessus. */
  function harrow(x1, x2, y, cls, lab) {
    var d = x2 > x1 ? 1 : -1, hx = x2 - d * 8;
    return '<g class="flow ' + cls + '"><path d="M' + r1(x1) + ' ' + r1(y) + 'H' + r1(hx) + '"/><path class="hd" d="M' + r1(x2) + ' ' + r1(y) + 'L' + r1(hx) + ' ' + r1(y - 4.5) + 'L' + r1(hx) + ' ' + r1(y + 4.5) + 'Z"/>' +
      (lab ? text((x1 + x2) / 2, y - 8, lab, 'middle', 'flow-t') : '') + '</g>';
  }
  function varrow(x, y1, y2, cls, dash) {
    var d = y2 > y1 ? 1 : -1, hy = y2 - d * 8;
    return '<g class="flow ' + cls + '"><path' + (dash ? ' class="dash"' : '') + ' d="M' + r1(x) + ' ' + r1(y1) + 'V' + r1(hy) + '"/><path class="hd" d="M' + r1(x) + ' ' + r1(y2) + 'L' + r1(x - 4.5) + ' ' + r1(hy) + 'L' + r1(x + 4.5) + ' ' + r1(hy) + 'Z"/></g>';
  }
  /** Lampe (cercle barré d'une croix). */
  function lamp(x, y, r) {
    var k = r * 0.7;
    return '<circle class="lamp" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '"/><path class="wire" d="M' + r1(x - k) + ' ' + r1(y - k) + 'L' + r1(x + k) + ' ' + r1(y + k) + 'M' + r1(x + k) + ' ' + r1(y - k) + 'L' + r1(x - k) + ' ' + r1(y + k) + '"/>';
  }
  function signBadge(x, y, sgn) { return '<circle class="sign" cx="' + r1(x) + '" cy="' + r1(y) + '" r="9.5"/>' + text(x, y + 5, sgn === '+' ? '+' : '−', 'middle', 'sign-t'); }
  var METALS = {
    Zn: { ion: 'Zn^2+', n: 'zinc', sol: 'Zn²⁺ + SO₄²⁻', solName: 'sulfate de zinc' },
    Cu: { ion: 'Cu^2+', n: 'cuivre', sol: 'Cu²⁺ + SO₄²⁻', solName: 'sulfate de cuivre' },
    Ag: { ion: 'Ag^+', n: 'argent', sol: 'Ag⁺ + NO₃⁻', solName: 'nitrate d’argent' },
    Fe: { ion: 'Fe^2+', n: 'fer', sol: 'Fe²⁺ + SO₄²⁻', solName: 'sulfate de fer(II)' },
    Al: { ion: 'Al^3+', n: 'aluminium', sol: 'Al³⁺ + 3 Cl⁻', solName: 'chlorure d’aluminium' },
    Pb: { ion: 'Pb^2+', n: 'plomb', sol: 'Pb²⁺ + 2 NO₃⁻', solName: 'nitrate de plomb' }
  };
  function elideDe(n) { return /^[aeéiouh]/i.test(n) ? 'd’' + n : 'de ' + n; }
  /** « le zinc », « l’aluminium » ; cap : « Le zinc », « L’aluminium ». */
  function elideLe(n, cap) { return (/^[aeéiouh]/i.test(n) ? 'l’' : 'le ').replace(/^l/, cap ? 'L' : 'l') + n; }
  var FIG = {};
  /**
   * Pile à deux compartiments reliés par un pont salin, circuit extérieur avec une lampe.
   * o : { left, right : métaux (Zn, Cu…) ; anode : 'left' | 'right' ; show : { e, I, signs, roles } ;
   *       tint : { left, right } (part de bleu, 0 à 1) ; wl, wr : épaisseur des lames ; label }
   */
  FIG.pile = function (o) {
    o = o || {};
    var L = METALS[o.left || 'Zn'], R = METALS[o.right || 'Cu'], show = o.show || {}, anodeLeft = (o.anode || 'left') === 'left';
    var s = '', yTop = 128, yLiq = 150, yBot = 236, xl = 70, xr = 290, wl = o.wl || 18, wr = o.wr || 18, tl = o.tint ? o.tint.left : 0.06, tr = o.tint ? o.tint.right : (o.right === 'Cu' || !o.right ? 0.55 : 0.06);
    function beaker(x0, x1, p) {
      return '<path class="liq" style="--p: ' + Math.round(p * 100) + '%" d="M' + x0 + ' ' + yLiq + 'V' + (yBot - 5) + 'Q' + x0 + ' ' + yBot + ' ' + (x0 + 5) + ' ' + yBot + 'H' + (x1 - 5) + 'Q' + x1 + ' ' + yBot + ' ' + x1 + ' ' + (yBot - 5) + 'V' + yLiq + 'Z"/>' +
        '<path class="glass" d="M' + (x0 - 5) + ' ' + (yTop - 4) + 'Q' + x0 + ' ' + (yTop - 3) + ' ' + x0 + ' ' + (yTop + 4) + 'V' + (yBot - 5) + 'Q' + x0 + ' ' + yBot + ' ' + (x0 + 5) + ' ' + yBot + 'H' + (x1 - 5) + 'Q' + x1 + ' ' + yBot + ' ' + x1 + ' ' + (yBot - 5) + 'V' + yTop + '"/>';
    }
    s += beaker(24, 150, tl) + beaker(210, 336, tr);
    // pont salin : tube en U renversé
    s += '<path class="bridge" d="M123 176V99H237V176M133 176V109H227V176"/>';
    s += text(180, 124, 'pont salin', 'middle', 'cap');
    // lames métalliques
    s += '<rect class="plate" x="' + r1(xl - wl / 2) + '" y="84" width="' + r1(wl) + '" height="130" rx="2"/>';
    s += '<rect class="plate" x="' + r1(xr - wr / 2) + '" y="84" width="' + r1(wr) + '" height="130" rx="2"/>';
    s += text(xl, 116, o.left || 'Zn', 'middle', 'metal') + text(xr, 116, o.right || 'Cu', 'middle', 'metal');
    // circuit extérieur et lampe
    s += '<path class="wire" d="M' + xl + ' 84V40H' + 167 + 'M' + 193 + ' 40H' + xr + 'V84"/>' + lamp(180, 40, 13);
    s += '<circle class="dot" cx="' + xl + '" cy="84" r="3"/><circle class="dot" cx="' + xr + '" cy="84" r="3"/>';
    if (show.e) s += anodeLeft ? harrow(92, 150, 40, 'e', 'e⁻') : harrow(268, 210, 40, 'e', 'e⁻');
    if (show.I) s += anodeLeft ? harrow(268, 210, 40, 'i', 'I') : harrow(92, 150, 40, 'i', 'I');
    if (show.signs) s += signBadge(xl - 24, 62, anodeLeft ? '-' : '+') + signBadge(xr + 24, 62, anodeLeft ? '+' : '-');
    if (show.roles) s += text(xl - 24, 26, anodeLeft ? 'anode' : 'cathode', 'middle', 'role') + text(xr + 24, 26, anodeLeft ? 'cathode' : 'anode', 'middle', 'role');
    s += text(87, 256, 'lame ' + elideDe(L.n), 'middle', 'cap') + text(87, 274, L.sol, 'middle', 'lab');
    s += text(273, 256, 'lame ' + elideDe(R.n), 'middle', 'cap') + text(273, 274, R.sol, 'middle', 'lab');
    var label = o.label || ('Pile : à gauche, une lame ' + elideDe(L.n) + ' dans une solution de ' + L.solName + ' ; à droite, une lame ' + elideDe(R.n) + ' dans une solution de ' + R.solName +
      ' ; les deux solutions sont reliées par un pont salin, les deux lames par des fils et une lampe.' +
      (show.roles ? ' La lame ' + elideDe(anodeLeft ? L.n : R.n) + ' est l’anode, la lame ' + elideDe(anodeLeft ? R.n : L.n) + ' la cathode.' : '') +
      (show.signs ? ' La borne moins est la lame ' + elideDe(anodeLeft ? L.n : R.n) + ', la borne plus la lame ' + elideDe(anodeLeft ? R.n : L.n) + '.' : '') +
      (show.e ? ' Dans les fils, les électrons vont de la lame ' + elideDe(anodeLeft ? L.n : R.n) + ' vers la lame ' + elideDe(anodeLeft ? R.n : L.n) + '.' : '') +
      (show.I ? ' Le courant circule dans l’autre sens.' : ''));
    return svg(360, 284, label, s, 'pile');
  };
  /**
   * Pile à combustible (fiche, exercice 8). o : { answers : réactifs, produit, bornes, anode, cathode et courant indiqués }
   */
  FIG.pac = function (o) {
    o = o || {};
    var A = !!o.answers, s = '';
    s += '<rect class="plate" x="196" y="78" width="140" height="40" rx="3"/><rect class="elyte" x="196" y="118" width="140" height="44"/><rect class="plate" x="196" y="162" width="140" height="40" rx="3"/>';
    s += text(266, 103, A ? 'électrode 1 : anode' : 'électrode 1', 'middle', 'in') + text(250, 145, 'électrolyte', 'middle', 'in') + text(266, 187, A ? 'électrode 2 : cathode' : 'électrode 2', 'middle', 'in');
    s += varrow(318, 124, 156, 'h', true) + text(306, 145, 'H⁺', 'end', 'flow-h');
    s += '<path class="wire" d="M196 98H46V116M196 182H46V148"/>' + lamp(46, 132, 16);
    s += harrow(150, 96, 98, 'e', 'e⁻') + harrow(96, 150, 182, 'e', 'e⁻');
    if (A) s += harrow(96, 150, 98 + 18, 'i', null) + text(123, 134, 'I', 'middle', 'flow-it') + harrow(150, 96, 182 - 16, 'i', null);
    if (A) s += signBadge(180, 80, '-') + signBadge(180, 200, '+');
    s += '<rect class="box" x="208" y="16" width="104" height="30" rx="4"/>' + text(260, 36, A ? 'réactif 1 : H₂' : 'réactif 1', 'middle', 'in') + varrow(260, 46, 77, 'g');
    s += '<rect class="box" x="196" y="236" width="88" height="30" rx="4"/>' + text(240, 256, A ? 'réactif 2 : O₂' : 'réactif 2', 'middle', 'in') + varrow(240, 236, 203, 'g');
    s += '<rect class="box" x="290" y="236" width="64" height="30" rx="4"/>' + text(322, 256, A ? 'H₂O' : 'produit', 'middle', 'in') + varrow(322, 203, 235, 'g');
    var label = 'Pile à combustible : en haut, l’électrode 1 reçoit le réactif 1' + (A ? ', le dihydrogène' : '') + ' ; au milieu, l’électrolyte, que traversent les ions H⁺ de l’électrode 1 vers l’électrode 2 ; en bas, l’électrode 2 reçoit le réactif 2' +
      (A ? ', le dioxygène, et rejette le produit, l’eau' : ' et rejette le produit') + '. Les électrons quittent l’électrode 1 par le fil du haut, traversent la lampe et reviennent à l’électrode 2.' +
      (A ? ' L’électrode 1 est l’anode, borne moins ; l’électrode 2 est la cathode, borne plus ; le courant circule de l’électrode 2 vers l’électrode 1 à travers la lampe.' : '');
    return svg(360, 272, label, s, 'pac');
  };

  /* =====================================================================
     Correction : la méthode du cours, étape par étape
     ===================================================================== */
  function steps(list) { return '<ol class="steps-list">' + list.filter(Boolean).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; }
  /** Les 4 étapes du cours pour écrire la demi-équation d'un couple. */
  function halfSteps(hh) {
    var st = hh.steps, ox = hh.ox, red = hh.red, L = put([], ox, st.a), R = put([], red, st.b), out = [];
    out.push(st.main ? 'Conservation des éléments autres que O et H (' + m('\\mathrm{' + st.main + '}') + ') : ' + m(eqTex(L, R, '=')) + '.' : 'Pas d’élément autre que O et H : on part de ' + m(eqTex(L, R, '=')) + '.');
    if (st.w > 0) put(R, 'H2O', st.w); else if (st.w < 0) put(L, 'H2O', -st.w);
    out.push(st.w ? 'Conservation de O avec des molécules d’eau : ' + m(eqTex(L, R, '=')) + '.' : 'L’oxygène est déjà conservé : pas de molécule d’eau à ajouter.');
    if (st.h > 0) put(L, 'H^+', st.h); else if (st.h < 0) put(R, 'H^+', -st.h);
    out.push(st.h ? 'Conservation de H avec des ions ' + m('\\mathrm{H^{+}}') + ' : ' + m(eqTex(L, R, '=')) + '.' : 'L’hydrogène est déjà conservé : pas d’ion ' + m('\\mathrm{H^{+}}') + ' à ajouter.');
    put(L, 'e^-', st.n);
    out.push('Conservation de la charge : ' + m(qtxt(st.qL)) + ' à gauche, ' + m(qtxt(st.qR)) + ' à droite. On ajoute ' + st.n + ' électron' + (st.n > 1 ? 's' : '') + ' du côté de l’oxydant : ' + m(eqTex(L, R, '=')) + '.');
    if (st.k > 1) out.push('On simplifie par ' + st.k + ' : ' + m(halfTex(hh)) + '.');
    return out;
  }
  /** Correction d'une équation de réaction : les deux demi-équations, les multiplications, la somme, la simplification. */
  function reactionSteps(r) {
    var eq = r.eq, h1 = eq.h1, h2 = eq.h2, out = [];
    out.push('Réduction de l’oxydant ' + m(sp(r.c1[0]).tex) + ' : ' + m(halfTex(h1)) + (eq.k1 > 1 ? ', multipliée par ' + eq.k1 : '') + '.');
    out.push('Oxydation du réducteur ' + m(sp(r.c2[1]).tex) + ' : ' + m(halfTex(h2, true)) + (eq.k2 > 1 ? ', multipliée par ' + eq.k2 : '') + '.');
    out.push('Autant d’électrons captés que cédés : ' + (eq.k1 * h1.n) + ' électrons. On additionne' + (eq.cancelled.length ? ' : ' + m(eqTex(eq.raw.reac, eq.raw.prod)) : '') + '.');
    if (eq.cancelled.length) out.push('On simplifie ' + eq.cancelled.map(function (t) { return m(coefTex(t[1]) + sp(t[0]).tex); }).join(' et ') + ', présents des deux côtés' + (eq.g > 1 ? ', puis on divise par ' + eq.g : '') + '.');
    else if (eq.g > 1) out.push('On divise par ' + eq.g + ' : plus petits nombres entiers.');
    out.push('Équation : ' + m(eqTex(eq.reac, eq.prod)) + '.');
    return out;
  }
  /** Question « équation à compléter » : modèle (espèces de chaque côté), nombres attendus, diagnostic. */
  function fillQ(o, Lst, Rst, arrow, extra) {
    var L = Lst.map(function (t) { return t[0]; }), R = Rst.map(function (t) { return t[0]; }), ans = Lst.concat(Rst).map(function (t) { return t[1]; });
    o.equation = {
      left: L.map(function (c) { return { tex: sp(c).tex, name: sp(c).txt }; }),
      right: R.map(function (c) { return { tex: sp(c).tex, name: sp(c).txt }; }),
      arrow: arrow
    };
    o.answer = ans;
    o.answerTex = eqTex(Lst, Rst, arrow);
    o.ask = o.ask || 'Complète avec les plus petits nombres entiers. Une case vide compte pour 1.';
    var d = Object.assign({ L: L, R: R, answer: ans }, extra || {});
    o.diagnose = function (vals) { return diagnose(d, vals); };
    return o;
  }

  /* =====================================================================
     Banque de questions
     ===================================================================== */
  function make(rng) {
    rng = rng || Math.random;
    function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function mcq(o, right, wrongs) {
      var seen = {};
      seen[right] = 1;
      wrongs = wrongs.filter(function (w) { if (seen[w.html]) return false; seen[w.html] = 1; return true; });
      var all = shuffle([{ html: right, ok: true }].concat(wrongs));
      o.choices = all.map(function (c) { return { html: c.html, why: c.why }; });
      o.answer = all.findIndex(function (c) { return c.ok; });
      o.ask = o.ask || 'Choisis la bonne réponse.';
      return o;
    }
    function coupleTex(c) { return m(sp(c[0]).tex + '/' + sp(c[1]).tex); }
    function halfOf(key) { return half(COUPLES[key][0], COUPLES[key][1]); }

    /* ---- reconnaître un couple (fiche, exercice 1.2) ---- */
    function couple() {
      var key = pick(Object.keys(COUPLES)), c = COUPLES[key], hh = half(c[0], c[1]), ox = rng() < 0.4;
      var wrongs = [{ html: m(sp(c[1]).tex + '/' + sp(c[0]).tex), why: 'On écrit toujours l’<b>oxydant en premier</b> : c’est l’espèce qui capte les électrons, ici ' + m(sp(c[0]).tex) + '.' }];
      var kOx = coefOf(hh.L, c[0]), kRed = coefOf(hh.R, c[1]);
      if (kOx > 1 || kRed > 1) wrongs.push({ html: m(coefTex(kOx) + sp(c[0]).tex + '/' + coefTex(kRed) + sp(c[1]).tex), why: 'Un couple s’écrit sans les nombres stœchiométriques : seulement les deux espèces.' });
      wrongs.push({ html: m(sp(c[0]).tex + '/\\mathrm{e^{-}}'), why: 'L’électron n’est pas une espèce du couple : il est échangé entre l’oxydant et le réducteur.' });
      return mcq({
        type: 'Couple oxydant/réducteur', ref: 'c-couple',
        html: '<p>Quel couple oxydant/réducteur intervient dans la demi-équation suivante ?</p><p class="formula-line">' + m(halfTex(hh, ox)) + '</p>',
        solution: '<p>L’espèce qui capte les électrons, ' + m(sp(c[0]).tex) + ', est l’oxydant ; ' + m(sp(c[1]).tex) + ' est le réducteur. On écrit Ox/Red : ' + coupleTex(c) + '.</p>' +
          (ox ? '<p class="note">La demi-équation est écrite dans le sens de l’oxydation : les électrons sont à droite, du côté de l’oxydant formé.</p>' : '')
      }, coupleTex(c), wrongs.slice(0, 3));
    }
    /* ---- l'oxydant d'une demi-équation (fiche, exercice 1.1) ---- */
    function oxydant() {
      var key = pick(Object.keys(COUPLES)), c = COUPLES[key], hh = half(c[0], c[1]), ox = rng() < 0.4;
      var wrongs = [{ html: m(sp(c[1]).tex), why: m(sp(c[1]).tex) + ' est du côté sans électrons : il peut en <b>céder</b>, c’est le réducteur.' },
        { html: m('\\mathrm{e^{-}}'), why: 'Les électrons sont échangés ; l’oxydant est l’espèce qui les <b>capte</b>.' }];
      if (coefOf(hh.L, 'H^+') || coefOf(hh.R, 'H^+')) wrongs.push({ html: m('\\mathrm{H^{+}}'), why: 'Les ions ' + m('\\mathrm{H^{+}}') + ' servent à équilibrer l’hydrogène ; l’oxydant est ' + m(sp(c[0]).tex) + '.' });
      return mcq({
        type: 'Repérer l’oxydant', ref: 'c-couple',
        html: '<p>Dans la demi-équation suivante, quelle espèce est l’oxydant ?</p><p class="formula-line">' + m(halfTex(hh, ox)) + '</p>',
        solution: '<p>L’oxydant est l’espèce qui <b>capte</b> des électrons : elle est du même côté que les électrons quand on écrit ' + m('\\mathrm{Ox} + n\\,\\mathrm{e^{-}} = \\mathrm{Red}') + '. Ici, ' + m(sp(c[0]).tex) + ' (couple ' + coupleTex(c) + ').</p>'
      }, m(sp(c[0]).tex), wrongs);
    }
    /* ---- oxydé ou réduit ? (« Pour s'entraîner », exercices 1.b, 3.b et 4.d) ---- */
    function role() {
      var r = pick(REACTIONS), eq = r.eq, oxS = r.c1[0], redS = r.c2[1];
      if (eq.reac.every(function (t) { return t[0] !== redS; })) redS = null; // réducteur simplifié (l'eau)
      var target = redS && rng() < 0.5 ? redS : oxS, isOx = target === oxS;
      var right = isOx ? 'réduit : c’est l’oxydant, il capte des électrons' : 'oxydé : c’est le réducteur, il cède des électrons';
      var other = isOx ? r.c1[1] : r.c2[0];
      return mcq({
        type: 'Espèce oxydée, espèce réduite', ref: 'c-reaction',
        html: '<p>' + r.ctx + ' L’équation de la réaction est :</p><p class="formula-line">' + m(eqTex(eq.reac, eq.prod)) + '</p><p>Dans cette réaction, ' + m(sp(target).tex) + ' est :</p>',
        solution: '<p>' + m(sp(target).tex) + ' devient ' + m(sp(other).tex) + ' : ' + (isOx ? 'il capte des électrons (' + m(halfTex(eq.h1)) + '), il est <b>réduit</b> ; c’est l’oxydant.' : 'il cède des électrons (' + m(halfTex(eq.h2, true)) + '), il est <b>oxydé</b> ; c’est le réducteur.') + '</p>'
      }, right, [
        { html: isOx ? 'oxydé : c’est le réducteur, il cède des électrons' : 'réduit : c’est l’oxydant, il capte des électrons', why: m(sp(target).tex) + ' devient ' + m(sp(other).tex) + ' : ' + (isOx ? 'il gagne des électrons, c’est une réduction.' : 'il perd des électrons, c’est une oxydation.') },
        { html: 'ni oxydé ni réduit : il ne fait que réagir', why: 'Dans une réaction d’oxydoréduction, l’oxydant est réduit et le réducteur est oxydé : ' + m(sp(target).tex) + ' échange des électrons.' }
      ]);
    }
    /* ---- écrire une demi-équation (fiche 2, « Pour s'entraîner » 2 et 5, cours) ---- */
    function demiFill() {
      var key = rng() < 0.7 ? pick(ACID_POOL) : pick(HALF_POOL), c = COUPLES[key], hh = half(c[0], c[1]), acid = ACID_POOL.indexOf(key) >= 0;
      return fillQ({
        type: 'Écrire une demi-équation', ref: 'c-methode-demi',
        html: '<p>Écris la demi-équation électronique du couple ' + coupleTex(c) + (acid ? ', en milieu acide' : '') + '.</p>',
        solution: steps(halfSteps(hh))
      }, hh.L, hh.R, '=', { half: true });
    }
    /* ---- nombres d'électrons, d'ions H⁺, de molécules d'eau ---- */
    function nombre() {
      var key = pick(ACID_POOL.concat(['Cu', 'Al', 'Au', 'I2', 'S4O6'])), c = COUPLES[key], hh = half(c[0], c[1]);
      var nH = coefOf(hh.L, 'H^+'), nW = coefOf(hh.R, 'H2O'), what = pick(nH && nW ? ['e', 'e', 'H', 'W'] : ['e']);
      var o = { e: { ans: hh.n, w: 'd’électrons', u: 'électrons' }, H: { ans: nH, w: 'd’ions H⁺', u: 'ions H⁺' }, W: { ans: nW, w: 'de molécules d’eau', u: 'molécules d’eau' } }[what];
      var st = hh.steps, traps = [];
      if (what === 'e') {
        if (nH) traps.push({ value: Math.abs(st.a * sp(c[0]).z - st.b * sp(c[1]).z) / st.k, msg: 'Compte aussi la charge des ' + nH + ' ions ' + m('\\mathrm{H^{+}}') + ' : la charge à gauche vaut ' + m(qtxt(st.qL)) + ', à droite ' + m(qtxt(st.qR)) + '.' });
        if (nH) traps.push({ value: nH, msg: 'Ça, c’est le nombre d’ions ' + m('\\mathrm{H^{+}}') + '. Les électrons équilibrent la <b>charge</b>.' });
        if (sp(c[0]).z) traps.push({ value: Math.abs(sp(c[0]).z), msg: 'La charge de l’oxydant ne suffit pas : on compare la charge totale des deux côtés.' });
      } else if (what === 'H') traps.push({ value: nW, msg: 'Ça, c’est le nombre de molécules d’eau. Chaque molécule ' + m('\\mathrm{H_2O}') + ' contient 2 atomes H : il faut ' + m('2 \\times ' + nW + ' = ' + (2 * nW)) + ' ions ' + m('\\mathrm{H^{+}}') + '.' }, { value: hh.n, msg: 'Ça, c’est le nombre d’électrons.' });
      else traps.push({ value: nH, msg: 'Ça, c’est le nombre d’ions ' + m('\\mathrm{H^{+}}') + '. L’eau équilibre l’<b>oxygène</b>.' }, { value: hh.n, msg: 'Ça, c’est le nombre d’électrons. L’eau équilibre l’oxygène.' });
      return {
        type: 'Demi-équation : les nombres', ask: 'Donne un nombre entier (demi-équation écrite avec les plus petits entiers).', unit: o.u, answer: o.ans, traps: traps, ref: 'c-methode-demi',
        html: '<p>On écrit la demi-équation électronique du couple ' + coupleTex(c) + (nH ? ' en milieu acide' : '') + ', avec les plus petits nombres entiers.</p><p>Combien ' + o.w + ' y apparaissent ?</p>',
        solution: steps(halfSteps(hh))
      };
    }
    /* ---- choisir la bonne demi-équation ---- */
    function demiChoix() {
      var key = pick(ACID_POOL), c = COUPLES[key], hh = half(c[0], c[1]), L = hh.L, R = hh.R;
      var codesL = L.map(function (t) { return t[0]; }), codesR = R.map(function (t) { return t[0]; }), ans = L.concat(R).map(function (t) { return t[1]; });
      function variant(f) { var l2 = L.map(function (t) { return t.slice(); }), r2 = R.map(function (t) { return t.slice(); }); f(l2, r2); return [l2, r2]; }
      function why(l2, r2) { return diagnose({ L: l2.map(function (t) { return t[0]; }), R: r2.map(function (t) { return t[0]; }), answer: l2.concat(r2).map(function () { return 0; }), half: true }, l2.concat(r2).map(function (t) { return t[1]; })) || ''; }
      var vs = [];
      vs.push(variant(function (l2) { l2.forEach(function (t) { if (t[0] === 'e^-') t[1] = t[1] + (t[1] > 2 ? -2 : 1); }); }));
      if (codesR.indexOf('H2O') >= 0) vs.push(variant(function (l2, r2) { r2.forEach(function (t) { if (t[0] === 'H2O') t[1] += 1; }); }));
      if (codesL.indexOf('H^+') >= 0) vs.push(variant(function (l2, r2) { var w = coefOf(r2, 'H2O'); l2.forEach(function (t) { if (t[0] === 'H^+' && w && w !== t[1]) t[1] = w; else if (t[0] === 'H^+') t[1] += 2; }); }));
      // électrons du mauvais côté : Ox + … = Red + … + n e⁻
      vs.push((function () { var l2 = L.filter(function (t) { return t[0] !== 'e^-'; }).map(function (t) { return t.slice(); }), r2 = R.map(function (t) { return t.slice(); }).concat([['e^-', hh.n]]); return [l2, r2]; })());
      var wrongs = vs.map(function (v) { return { html: m(eqTex(v[0], v[1], '=')), why: why(v[0], v[1]) }; }).filter(function (w) { return w.why && w.html !== m(halfTex(hh)); });
      return mcq({
        type: 'Choisir la demi-équation', ref: 'c-methode-demi',
        html: '<p>Quelle est la demi-équation électronique du couple ' + coupleTex(c) + ' en milieu acide ?</p>',
        solution: steps(halfSteps(hh))
      }, m(halfTex(hh)), shuffle(wrongs).slice(0, 3));
    }
    /* ---- établir l'équation d'une réaction (cours II.2 ; fiche 3, 4, 5, 6 ; « Pour s'entraîner » 3, 4, 6, 7) ---- */
    function equationFill() {
      var r = pick(REACTIONS), eq = r.eq;
      var html = '<p>' + r.ctx + '</p><p>Établis l’équation de la réaction entre ' + named(r.c1[0]) + ' et ' + named(r.c2[1]) + '.</p>' +
        '<p class="note">Couples mis en jeu : ' + coupleTex(r.c1) + ' et ' + coupleTex(r.c2) + '.</p>';
      return fillQ({ type: 'Équation d’oxydoréduction', ref: 'c-methode-eq', html: html, solution: steps(reactionSteps(r)) }, eq.reac, eq.prod, '→',
        { ox: r.c1[0], red: r.c2[1], h1: eq.h1, h2: eq.h2 });
    }
    /* ---- choisir la bonne équation ---- */
    function equationChoix() {
      var r = pick(REACTIONS), eq = r.eq, right = m(eqTex(eq.reac, eq.prod)), wrongs = [];
      wrongs.push({ html: m(eqTex(eq.prod, eq.reac)), why: 'Les réactifs sont ' + m(sp(r.c1[0]).tex) + ' et ' + m(sp(r.c2[1]).tex) + ' : ils s’écrivent à gauche de la flèche. Cette équation décrit la réaction inverse.' });
      if (eq.k1 !== 1 || eq.k2 !== 1) {
        // sans multiplier les demi-équations
        var l = put([], r.c1[0], coefOf(eq.h1.L, r.c1[0])); put(l, r.c2[1], coefOf(eq.h2.R, r.c2[1]));
        var p = put([], r.c1[1], coefOf(eq.h1.R, r.c1[1])); put(p, r.c2[0], coefOf(eq.h2.L, r.c2[0]));
        eq.h1.L.forEach(function (t) { if (t[0] !== r.c1[0] && t[0] !== 'e^-') put(l, t[0], t[1]); });
        eq.h1.R.forEach(function (t) { if (t[0] !== r.c1[1]) put(p, t[0], t[1]); });
        eq.h2.L.forEach(function (t) { if (t[0] !== r.c2[0] && t[0] !== 'e^-') put(p, t[0], t[1]); });
        eq.h2.R.forEach(function (t) { if (t[0] !== r.c2[1]) put(l, t[0], t[1]); });
        wrongs.push({ html: m(eqTex(l, p)), why: 'Les demi-équations n’ont pas été multipliées : ' + m(sp(r.c1[0]).tex) + ' capte ' + eq.h1.n + ' électron' + (eq.h1.n > 1 ? 's' : '') + ' et ' + m(sp(r.c2[1]).tex) + ' en cède ' + eq.h2.n + '. Il faut autant d’électrons des deux côtés.' });
      }
      // avec des électrons restants
      var le = eq.reac.map(function (t) { return t.slice(); }).concat([['e^-', eq.e]]);
      wrongs.push({ html: m(eqTex(le, eq.prod)), why: 'Les électrons ne doivent pas apparaître dans l’équation de la réaction : ils sont cédés par le réducteur et captés par l’oxydant.' });
      return mcq({
        type: 'Choisir l’équation', ref: 'c-methode-eq',
        html: '<p>' + r.ctx + '</p><p>Quelle est l’équation de la réaction ? Couples : ' + coupleTex(r.c1) + ' et ' + coupleTex(r.c2) + '.</p>',
        solution: steps(reactionSteps(r))
      }, right, wrongs);
    }
    /* ---- nombres de l'équation : électrons échangés, nombre stœchiométrique ---- */
    function coefficient() {
      var r = pick(REACTIONS.filter(function (x) { return x.eq.reac.concat(x.eq.prod).some(function (t) { return t[1] > 1; }); })), eq = r.eq;
      if (rng() < 0.35) {
        var tr = [];
        if (eq.h1.n * eq.h2.n !== eq.e) tr.push({ value: eq.h1.n * eq.h2.n, msg: 'On prend le plus petit multiple commun de ' + eq.h1.n + ' et ' + eq.h2.n + ', pas leur produit.' });
        if (eq.h1.n !== eq.e) tr.push({ value: eq.h1.n, msg: 'Ça, c’est le nombre d’électrons d’<b>une</b> demi-équation de l’oxydant. Il faut l’équilibrer avec ceux cédés par le réducteur.' });
        if (eq.h2.n !== eq.e) tr.push({ value: eq.h2.n, msg: 'Ça, c’est le nombre d’électrons d’<b>une</b> demi-équation du réducteur.' });
        if (!tr.length) tr.push({ value: eq.e + 1, msg: 'Compte les électrons captés par l’oxydant dans l’équation ajustée.' });
        return {
          type: 'Électrons échangés', ask: 'Donne un nombre entier.', unit: 'électrons', answer: eq.e, traps: tr, ref: 'c-methode-eq',
          html: '<p>' + r.ctx + '</p><p>Dans l’équation de la réaction, écrite avec les plus petits nombres entiers, combien d’électrons sont échangés entre l’oxydant et le réducteur ?</p><p class="note">Couples : ' + coupleTex(r.c1) + ' et ' + coupleTex(r.c2) + '.</p>',
          solution: steps(reactionSteps(r).concat([eq.e + ' électrons sont échangés.']))
        };
      }
      var all = eq.reac.map(function (t) { return [t, 'r']; }).concat(eq.prod.map(function (t) { return [t, 'p']; })).filter(function (x) { return x[0][1] > 1; }), sel = pick(all), code = sel[0][0], k = sel[0][1];
      var tr2 = [], h = code === r.c1[0] || code === r.c1[1] ? eq.h1 : eq.h2, base = coefOf(h.L, code) || coefOf(h.R, code);
      if (base && base !== k) tr2.push({ value: base, msg: 'Ça, c’est le nombre de la demi-équation seule. Elle est multipliée pour échanger autant d’électrons que l’autre.' });
      tr2.push({ value: 1, msg: 'Écris d’abord les deux demi-équations, puis multiplie-les pour que les électrons s’équilibrent.' });
      var raw = coefOf(sel[1] === 'r' ? eq.raw.reac : eq.raw.prod, code);
      if (raw && raw !== k) tr2.push({ value: raw, msg: 'Pense à simplifier : ' + eq.cancelled.map(function (t) { return m(sp(t[0]).tex); }).join(' et ') + ' apparaissent des deux côtés de l’équation.' });
      return {
        type: 'Nombre stœchiométrique', ask: 'Donne un nombre entier (équation écrite avec les plus petits entiers).', unit: '', answer: k, traps: tr2, ref: 'c-methode-eq',
        html: '<p>' + r.ctx + '</p><p>On écrit l’équation de la réaction entre ' + named(r.c1[0]) + ' et ' + named(r.c2[1]) + ', avec les plus petits nombres entiers. Quel nombre stœchiométrique est placé devant ' + m(sp(code).tex) + ' ?</p><p class="note">Couples : ' + coupleTex(r.c1) + ' et ' + coupleTex(r.c2) + '.</p>',
        solution: steps(reactionSteps(r))
      };
    }
    /* ---- réactifs et produits : un métal dans l'acide chlorhydrique (fiche, exercices 3 et 7) ---- */
    var ACIDMET = [{ c: 'Zn', s: 'une lame de zinc' }, { c: 'Fe', s: 'de la paille de fer' }, { c: 'Mg', s: 'un ruban de magnésium' }, { c: 'Al', s: 'une feuille d’aluminium' }];
    function reactifs() {
      var x = pick(ACIDMET), cp = COUPLES[x.c], ion = m(sp(cp[0]).tex), met = m(sp(cp[1]).tex), prodQ = rng() < 0.5, r = reaction(COUPLES.H, cp);
      var html = '<p>On plonge ' + x.s + ' dans de l’acide chlorhydrique ' + m('(\\mathrm{H^{+}} + \\mathrm{Cl^{-}})') + '. On observe un dégagement de dihydrogène ' + m('\\mathrm{H_2}') + ' et la formation d’ions ' + ion + '.</p><p>Quels sont les ' + (prodQ ? 'produits' : 'réactifs') + ' de la réaction ?</p>';
      var sol = '<p>Les ions chlorure ' + m('\\mathrm{Cl^{-}}') + ' ne réagissent pas : ce sont des ions spectateurs. Réactifs : ' + met + ' et ' + m('\\mathrm{H^{+}}') + ' ; produits : ' + ion + ' et ' + m('\\mathrm{H_2}') + '.</p><p>' + m(eqTex(r.reac, r.prod)) + '</p>';
      return mcq({ type: prodQ ? 'Les produits de la réaction' : 'Les réactifs de la réaction', ref: 'c-reaction', html: html, solution: sol },
        prodQ ? ion + ' et ' + m('\\mathrm{H_2}') : met + ' et ' + m('\\mathrm{H^{+}}'), [
          { html: prodQ ? met + ' et ' + m('\\mathrm{H^{+}}') : ion + ' et ' + m('\\mathrm{H_2}'), why: prodQ ? 'Ce sont les réactifs : ils disparaissent.' : 'Ce sont les produits : ils apparaissent pendant la réaction.' },
          { html: prodQ ? ion + ', ' + m('\\mathrm{H_2}') + ' et ' + m('\\mathrm{Cl^{-}}') : met + ', ' + m('\\mathrm{H^{+}}') + ' et ' + m('\\mathrm{Cl^{-}}'), why: 'Les ions chlorure ' + m('\\mathrm{Cl^{-}}') + ' ne réagissent pas : ce sont des ions spectateurs, ni réactifs ni produits.' }
        ]);
    }
    /* ---- tests d'identification (fiche, exercice 7) ---- */
    var TESTS = [
      { test: 'On approche une flamme du gaz recueilli : on entend une légère détonation.', right: 'du dihydrogène ' + m('\\mathrm{H_2}'), w: [['du dioxygène ' + m('\\mathrm{O_2}'), 'Le dioxygène ravive une bûchette incandescente ; il ne détone pas.'], ['du dichlore ' + m('\\mathrm{Cl_2}'), 'Le dichlore se reconnaît à la décoloration de l’indigo.']], sol: 'La légère détonation près d’une flamme caractérise le <b>dihydrogène</b>.' },
      { test: 'On ajoute quelques gouttes de soude à la solution : il se forme un précipité blanc.', right: 'des ions zinc ' + m('\\mathrm{Zn^{2+}}'), w: [['des ions cuivre ' + m('\\mathrm{Cu^{2+}}'), 'Avec la soude, les ions cuivre donnent un précipité <b>bleu</b>.'], ['des ions fer(III) ' + m('\\mathrm{Fe^{3+}}'), 'Avec la soude, les ions fer(III) donnent un précipité <b>rouille</b>.']], sol: 'Le précipité blanc avec la soude caractérise les <b>ions zinc</b> (tableau de la fiche).' },
      { test: 'On ajoute quelques gouttes de soude à la solution : il se forme un précipité bleu.', right: 'des ions cuivre ' + m('\\mathrm{Cu^{2+}}'), w: [['des ions zinc ' + m('\\mathrm{Zn^{2+}}'), 'Avec la soude, les ions zinc donnent un précipité <b>blanc</b>.'], ['des ions fer(II) ' + m('\\mathrm{Fe^{2+}}'), 'Avec la soude, les ions fer(II) donnent un précipité <b>vert</b>.']], sol: 'Le précipité bleu avec la soude caractérise les <b>ions cuivre</b>.' },
      { test: 'On ajoute quelques gouttes de soude à la solution : il se forme un précipité vert.', right: 'des ions fer(II) ' + m('\\mathrm{Fe^{2+}}'), w: [['des ions fer(III) ' + m('\\mathrm{Fe^{3+}}'), 'Avec la soude, les ions fer(III) donnent un précipité <b>rouille</b>.'], ['des ions cuivre ' + m('\\mathrm{Cu^{2+}}'), 'Avec la soude, les ions cuivre donnent un précipité <b>bleu</b>.']], sol: 'Le précipité vert avec la soude caractérise les <b>ions fer(II)</b>.' },
      { test: 'Le gaz qui se dégage décolore une solution d’indigo.', right: 'du dichlore ' + m('\\mathrm{Cl_2}'), w: [['du dihydrogène ' + m('\\mathrm{H_2}'), 'Le dihydrogène se reconnaît à une légère détonation près d’une flamme.'], ['du dioxygène ' + m('\\mathrm{O_2}'), 'Le dioxygène ravive une bûchette incandescente.']], sol: 'La décoloration de l’indigo caractérise le <b>dichlore</b> (tableau de la fiche).' },
      { test: 'Le gaz recueilli ravive une bûchette incandescente.', right: 'du dioxygène ' + m('\\mathrm{O_2}'), w: [['du dihydrogène ' + m('\\mathrm{H_2}'), 'Le dihydrogène détone légèrement près d’une flamme.'], ['du dichlore ' + m('\\mathrm{Cl_2}'), 'Le dichlore décolore l’indigo.']], sol: 'Une bûchette incandescente qui se ravive caractérise le <b>dioxygène</b>.' }
    ];
    function tests() {
      var t = pick(TESTS);
      return mcq({ type: 'Test d’identification', ref: 'c-tests', html: '<p>' + t.test + ' Quelle espèce a-t-on mise en évidence ?</p>', solution: '<p>' + t.sol + '</p>' },
        t.right, t.w.map(function (w) { return { html: w[0], why: w[1] }; }));
    }
    /* ---- piles (cours III) ---- */
    var PILES = [{ a: 'Zn', c: 'Cu' }, { a: 'Zn', c: 'Ag' }, { a: 'Fe', c: 'Cu' }, { a: 'Cu', c: 'Ag' }, { a: 'Zn', c: 'Pb' }, { a: 'Al', c: 'Cu' }];
    function pile() {
      var p = pick(PILES), left = rng() < 0.5, A = METALS[p.a], K = METALS[p.c], t = pick(['anode', 'plus', 'electrons', 'courant', 'cathodeEq', 'anodeEq', 'pont']);
      var cpA = COUPLES[p.a], cpC = COUPLES[p.c], hA = half(cpA[0], cpA[1]), hC = half(cpC[0], cpC[1]);
      var fig = '<figure class="fig-wrap">' + FIG.pile({ left: left ? p.a : p.c, right: left ? p.c : p.a, anode: left ? 'left' : 'right', tint: { left: left ? 0.06 : (p.c === 'Cu' ? 0.55 : 0.06), right: left ? (p.c === 'Cu' ? 0.55 : 0.06) : 0.06 } }) + '</figure>';
      var obs = '<p>On réalise la pile ci-dessous. Quand elle débite, la lame ' + elideDe(A.n) + ' s’use et un dépôt ' + elideDe(K.n) + ' se forme sur la lame ' + elideDe(K.n) + '.</p>';
      var aN = 'la lame ' + elideDe(A.n), cN = 'la lame ' + elideDe(K.n);
      var reac = reaction(cpC, cpA), sol0 = elideLe(A.n, true) + ' est oxydé à la lame ' + elideDe(A.n) + ' : ' + m(halfTex(hA, true)) + '. Les ions ' + K.n + ' sont réduits sur la lame ' + elideDe(K.n) + ' : ' + m(halfTex(hC)) + '.';
      if (t === 'anode') return mcq({ type: 'Pile : l’anode', ref: 'c-pile', html: obs + fig + '<p>Quelle électrode est l’anode ?</p>', solution: '<p>' + sol0 + ' L’anode est le siège de l’oxydation : c’est ' + aN + '.</p>' },
        aN, [{ html: cN, why: 'Sur ' + cN + ', les ions ' + K.n + ' captent des électrons : c’est une réduction, donc la cathode.' }, { html: 'le pont salin', why: 'Le pont salin n’est pas une électrode : il relie les deux solutions et laisse circuler des ions.' }]);
      if (t === 'plus') return mcq({ type: 'Pile : les bornes', ref: 'c-pile', html: obs + fig + '<p>Quelle est la borne positive (+) de la pile ?</p>', solution: '<p>' + sol0 + ' La cathode, siège de la réduction, est la borne positive : ' + cN + '. L’anode, ' + aN + ', est la borne négative.</p>' },
        cN, [{ html: aN, why: aN.charAt(0).toUpperCase() + aN.slice(1) + ' est l’anode (oxydation) : c’est la borne <b>négative</b>.' }, { html: 'cela dépend de la lampe', why: 'Les bornes de la pile dépendent des réactions à chaque électrode, pas du circuit extérieur.' }]);
      if (t === 'electrons') return mcq({ type: 'Pile : les électrons', ref: 'c-pile', html: obs + fig + '<p>Dans les fils et la lampe, les électrons circulent :</p>', solution: '<p>' + sol0 + ' Les électrons, cédés à l’anode, passent par le circuit extérieur jusqu’à la cathode : de ' + aN + ' vers ' + cN + '.</p>' },
        'de ' + aN + ' vers ' + cN, [{ html: 'de ' + cN + ' vers ' + aN, why: 'C’est le sens du <b>courant</b> : les électrons circulent en sens inverse, de l’anode vers la cathode.' }, { html: 'à travers le pont salin', why: 'Les électrons ne traversent pas les solutions ni le pont salin : ils passent par les fils.' }]);
      if (t === 'courant') return mcq({ type: 'Pile : le courant', ref: 'c-pile', html: obs + fig + '<p>À l’extérieur de la pile, le courant électrique circule :</p>', solution: '<p>' + sol0 + ' Le courant sort par la borne + (la cathode, ' + cN + ') et rentre par la borne − (l’anode) : il circule dans le sens inverse des électrons.</p>' },
        'de ' + cN + ' vers ' + aN, [{ html: 'de ' + aN + ' vers ' + cN, why: 'C’est le sens des <b>électrons</b>. Le courant circule en sens inverse : de la borne + vers la borne −.' }, { html: 'dans les deux sens, à tour de rôle', why: 'Une pile débite un courant continu, toujours dans le même sens : de la borne + vers la borne −, à l’extérieur.' }]);
      if (t === 'cathodeEq' || t === 'anodeEq') {
        var cat = t === 'cathodeEq', right = m(cat ? halfTex(hC) : halfTex(hA, true));
        return mcq({ type: cat ? 'Pile : la réaction à la cathode' : 'Pile : la réaction à l’anode', ref: 'c-pile', html: obs + fig + '<p>Quelle demi-équation a lieu ' + (cat ? 'à la cathode' : 'à l’anode') + ' ?</p>', solution: '<p>' + sol0 + '</p>' },
          right, [{ html: m(cat ? halfTex(hA, true) : halfTex(hC)), why: 'Cette demi-équation a lieu ' + (cat ? 'à l’anode : c’est l’oxydation' : 'à la cathode : c’est la réduction') + '.' },
            { html: m(cat ? halfTex(hC, true) : halfTex(hA)), why: (cat ? 'À la cathode, les ions ' + K.n + ' sont <b>réduits</b> : ils captent des électrons et forment le métal.' : 'À l’anode, ' + elideLe(A.n) + ' est <b>oxydé</b> : il cède des électrons et passe en solution.') }]);
      }
      return mcq({ type: 'Pile : le pont salin', ref: 'c-pile', html: '<p>Une pile est formée de deux compartiments reliés par un pont salin.</p>' + fig + '<p>Quel est le rôle du pont salin ?</p>', solution: '<p>Le pont salin (ou une membrane poreuse) laisse circuler des <b>ions</b> entre les deux compartiments : chaque solution reste électriquement neutre. Les électrons, eux, passent par les fils.</p><p class="note">Équation de la pile : ' + m(eqTex(reac.reac, reac.prod)) + '.</p>' },
        'laisser circuler des ions pour que chaque solution reste électriquement neutre', [
          { html: 'laisser passer les électrons d’une solution à l’autre', why: 'Les électrons ne circulent pas dans les solutions : ils passent par les fils du circuit extérieur.' },
          { html: 'fournir les réactifs de la pile', why: 'Les réactifs sont dans les compartiments (le métal de l’anode, les ions de la cathode). Le pont salin assure l’électroneutralité.' }]);
    }
    /* ---- pile à combustible (fiche, exercice 8) ---- */
    function combustible() {
      var t = pick(['oxyde', 'eq1', 'eq2', 'moins', 'bilan', 'bilan']), fig = '<figure class="fig-wrap">' + FIG.pac() + '</figure>';
      var intro = '<p>Dans la pile à combustible ci-dessous, le dihydrogène ' + m('\\mathrm{H_2}') + ' arrive à l’électrode 1 et le dioxygène ' + m('\\mathrm{O_2}') + ' à l’électrode 2. Couples : ' + coupleTex(COUPLES.O2) + ' et ' + coupleTex(COUPLES.H) + '.</p>' + fig;
      var hH = halfOf('H'), hO = halfOf('O2'), r = reaction(COUPLES.O2, COUPLES.H);
      var sol = '<p>Électrode 1 : le dihydrogène est oxydé, ' + m(halfTex(hH, true)) + ' (anode, borne −). Électrode 2 : le dioxygène est réduit, ' + m(halfTex(hO)) + ' (cathode, borne +). Bilan : ' + m(eqTex(r.reac, r.prod)) + '.</p>';
      if (t === 'bilan') return fillQ({ type: 'Pile à combustible : le bilan', ref: 'c-pile', html: intro + '<p>Écris l’équation de la réaction qui se produit quand la pile fonctionne.</p>', solution: steps(reactionSteps({ c1: COUPLES.O2, c2: COUPLES.H, eq: r })) },
        r.reac, r.prod, '→', { ox: 'O2', red: 'H2', h1: r.h1, h2: r.h2 });
      if (t === 'oxyde') return mcq({ type: 'Pile à combustible', ref: 'c-pile', html: intro + '<p>À l’électrode 1, le dihydrogène :</p>', solution: sol },
        'est oxydé : il cède des électrons', [{ html: 'est réduit : il capte des électrons', why: 'Les électrons <b>quittent</b> l’électrode 1 (flèche e⁻) : le dihydrogène en cède, il est oxydé.' }, { html: 'ne réagit pas : il traverse l’électrolyte', why: 'Ce sont les ions ' + m('\\mathrm{H^{+}}') + ', formés à l’électrode 1, qui traversent l’électrolyte.' }]);
      if (t === 'moins') return mcq({ type: 'Pile à combustible : les bornes', ref: 'c-pile', html: intro + '<p>Quelle électrode est la borne négative (−) de la pile ?</p>', solution: sol },
        'l’électrode 1 : c’est l’anode', [{ html: 'l’électrode 2 : c’est la cathode', why: 'L’électrode 2 reçoit les électrons : le dioxygène y est réduit. C’est la cathode, borne +.' }, { html: 'l’électrolyte', why: 'L’électrolyte n’est pas une électrode : il laisse passer les ions ' + m('\\mathrm{H^{+}}') + '.' }]);
      var one = t === 'eq1';
      return mcq({ type: 'Pile à combustible : les demi-équations', ref: 'c-pile', html: intro + '<p>Quelle demi-équation a lieu à l’électrode ' + (one ? '1' : '2') + ' ?</p>', solution: sol },
        m(one ? halfTex(hH, true) : halfTex(hO)), [
          { html: m(one ? halfTex(hO) : halfTex(hH, true)), why: 'Cette demi-équation a lieu à l’électrode ' + (one ? '2' : '1') + ', où arrive ' + (one ? 'le dioxygène' : 'le dihydrogène') + '.' },
          { html: m(one ? halfTex(hH) : halfTex(hO, true)), why: one ? 'À l’électrode 1, les électrons partent : le dihydrogène est <b>oxydé</b>, les électrons sont du côté des produits.' : 'À l’électrode 2, les électrons arrivent : le dioxygène est <b>réduit</b>, il capte les électrons.' }]);
    }
    /* ---- vocabulaire du cours ---- */
    var CONCEPTS = [
      function () { return mcq({ type: 'Oxydant et réducteur', ref: 'c-couple', html: '<p>Un oxydant est une espèce capable :</p>', solution: '<p>De <b>capter</b> un ou des électrons. Un réducteur est capable d’en céder.</p>' }, 'de capter un ou des électrons', [{ html: 'de céder un ou des électrons', why: 'Ça, c’est un <b>réducteur</b>.' }, { html: 'de capter des atomes d’oxygène', why: 'En chimie, l’oxydant se définit par l’échange d’<b>électrons</b>, pas d’oxygène.' }]); },
      function () { return mcq({ type: 'Oxydation et réduction', ref: 'c-oxydation', html: '<p>Une oxydation est :</p>', solution: '<p>Une <b>perte</b> d’électrons ; une réduction est un <b>gain</b> d’électrons. Le réducteur s’oxyde, l’oxydant se réduit.</p>' }, 'une perte d’électrons', [{ html: 'un gain d’électrons', why: 'Un gain d’électrons, c’est une <b>réduction</b>.' }, { html: 'une perte d’ions H⁺', why: 'Une oxydation se définit par une perte d’<b>électrons</b>.' }]); },
      function () { return mcq({ type: 'Oxydation et réduction', ref: 'c-oxydation', html: '<p>Dans une réaction d’oxydoréduction, le réducteur :</p>', solution: '<p>Cède des électrons : il est <b>oxydé</b>.</p>' }, 'cède des électrons : il est oxydé', [{ html: 'capte des électrons : il est réduit', why: 'C’est l’oxydant qui capte des électrons et qui est réduit.' }, { html: 'cède des électrons : il est réduit', why: 'Céder des électrons, c’est une oxydation : le réducteur est oxydé.' }]); },
      function () { return mcq({ type: 'Écrire un couple', ref: 'c-couple', html: '<p>Un couple oxydant/réducteur s’écrit :</p>', solution: '<p>' + m('\\mathrm{Ox}/\\mathrm{Red}') + ' : l’oxydant d’abord, par exemple ' + coupleTex(COUPLES.Cu) + '.</p>' }, m('\\mathrm{Ox}/\\mathrm{Red}') + ', l’oxydant en premier', [{ html: m('\\mathrm{Red}/\\mathrm{Ox}') + ', le réducteur en premier', why: 'Par convention, on écrit l’oxydant en premier : ' + coupleTex(COUPLES.Cu) + '.' }, { html: 'dans n’importe quel ordre', why: 'L’ordre est fixé : Ox/Red.' }]); },
      function () { return mcq({ type: 'Équation de réaction', ref: 'c-methode-eq', html: '<p>Dans l’équation d’une réaction d’oxydoréduction, les électrons :</p>', solution: '<p>N’apparaissent <b>pas</b> : on multiplie les demi-équations pour que les électrons cédés par le réducteur soient tous captés par l’oxydant.</p>' }, 'n’apparaissent pas : il y en a autant de cédés que de captés', [{ html: 'apparaissent du côté des produits', why: 'Les électrons cédés par le réducteur sont captés par l’oxydant : ils ne restent pas dans l’équation.' }, { html: 'apparaissent du côté des réactifs', why: 'Les électrons ne sont jamais libres en solution : ils ne figurent pas dans l’équation.' }]); },
      function () { return mcq({ type: 'Les piles', ref: 'c-pile-def', html: '<p>Une pile convertit :</p>', solution: '<p>De l’énergie <b>chimique</b> en énergie <b>électrique</b>, grâce à une réaction d’oxydoréduction.</p>' }, 'de l’énergie chimique en énergie électrique', [{ html: 'de l’énergie électrique en énergie chimique', why: 'C’est ce qui se passe quand on <b>recharge</b> un accumulateur. Une pile fournit de l’énergie électrique.' }, { html: 'de l’énergie thermique en énergie électrique', why: 'Une pile utilise une réaction chimique, pas de la chaleur.' }]); },
      function () { return mcq({ type: 'Les piles', ref: 'c-pile', html: '<p>L’anode d’une pile est :</p>', solution: '<p>Le siège d’une <b>oxydation</b> : c’est la borne <b>négative</b>. La cathode, siège d’une réduction, est la borne positive.</p>' }, 'le siège d’une oxydation, la borne −', [{ html: 'le siège d’une réduction, la borne +', why: 'Ça, c’est la <b>cathode</b>.' }, { html: 'le siège d’une oxydation, la borne +', why: 'L’anode cède les électrons au circuit : c’est la borne <b>négative</b>.' }]); },
      function () { return mcq({ type: 'Les piles', ref: 'c-pile', html: '<p>Dans le circuit extérieur d’une pile, les électrons circulent :</p>', solution: '<p>De l’<b>anode</b> (borne −) vers la <b>cathode</b> (borne +). Le courant circule dans l’autre sens.</p>' }, 'de l’anode vers la cathode', [{ html: 'de la cathode vers l’anode', why: 'C’est le sens du <b>courant</b>. Les électrons vont de la borne − vers la borne +.' }, { html: 'à travers le pont salin', why: 'Dans le pont salin, ce sont des <b>ions</b> qui circulent. Les électrons passent par les fils.' }]); }
    ];
    function concept() { return pick(CONCEPTS)(); }

    /* ---- tirage ---- */
    var RAW = { couple: couple, oxydant: oxydant, role: role, demiFill: demiFill, nombre: nombre, demiChoix: demiChoix, equationFill: equationFill,
      equationChoix: equationChoix, coefficient: coefficient, reactifs: reactifs, tests: tests, pile: pile, combustible: combustible, concept: concept };
    var REF = { couple: 'c-couple', oxydant: 'c-couple', role: 'c-reaction', demiFill: 'c-methode-demi', nombre: 'c-methode-demi', demiChoix: 'c-methode-demi', equationFill: 'c-methode-eq',
      equationChoix: 'c-methode-eq', coefficient: 'c-methode-eq', reactifs: 'c-reaction', tests: 'c-tests', pile: 'c-pile', combustible: 'c-pile', concept: 'c-couple' };
    function tag(kind, o) {
      o.kind = kind; o.ref = o.ref || REF[kind];
      if (o.traps) {
        var seen = [];
        o.traps = o.traps.filter(function (t) {
          if (!t || !isFinite(t.value) || t.value === o.answer || Math.abs(t.value - o.answer) <= 0.03 * Math.abs(o.answer)) return false;
          if (seen.indexOf(t.value) >= 0) return false;
          seen.push(t.value);
          return true;
        });
      }
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { couple: 2, oxydant: 2, role: 2, demiFill: 4, nombre: 2, demiChoix: 2, equationFill: 4, equationChoix: 2, coefficient: 2, reactifs: 2, tests: 1, pile: 3, combustible: 2, concept: 2 };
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
        pts(pick(['couple', 'oxydant', 'concept']), 2), pts('role', 2), pts('demiFill', 3), pts(pick(['nombre', 'demiChoix']), 2),
        pts('equationFill', 3), pts(pick(['equationChoix', 'coefficient']), 3), pts(pick(['reactifs', 'tests']), 2), pts(pick(['pile', 'combustible']), 3)
      ];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return {
    make: make, EXAM_QUESTIONS: 8, FIG: FIG, sp: sp, half: half, reaction: reaction, eqTex: eqTex, halfTex: halfTex, diagnose: diagnose,
    balanceOf: balanceOf, COUPLES: COUPLES, REACTIONS: REACTIONS, HALF_POOL: HALF_POOL, ACID_POOL: ACID_POOL, METALS: METALS
  };
});
