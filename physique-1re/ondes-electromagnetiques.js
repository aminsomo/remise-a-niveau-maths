/* ==========================================================================
   Banque de questions et figures du chapitre 12 de physique-chimie 1re STI2D :
   « Ondes électromagnétiques » (cours « Différentes sources lumineuses »).

   Parties du cours : I. domaines des ondes électromagnétiques, visible 400 – 800 nm, célérité
   c = 3,00 × 10⁸ m·s⁻¹, λ = c / ν ; II. solide chaud (spectre continu, loi de Wien λmax = B / T),
   gaz chaud (spectre de raies), risques des sources lumineuses ; III. laser : irradiance I = P / S,
   lumière pratiquement monochromatique, faisceau directif, classes.
   Exercices des PDF repris : exercices d'application 1 et 2 (pointeur laser, identiques), fiche :
   exercice 1 (spectres halogène et fluocompacte), 2 (loi de Wien), 3 (laser de chirurgie),
   4 (laser d'ophtalmologie), « exercice 4 » panneaux solaires (rendement).

   Chaque générateur renvoie { type, ask, html, answer, unit, traps, solution, ref } ou un QCM
   { type, ask, html, choices, answer, solution, ref }. Les figures SVG (spectre électromagnétique,
   courbes de Wien, spectres de raies, étiquette laser) sont construites ici et exportées dans FIG.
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
  function ask(what, unit, sci) {
    return 'Donne ' + what + ' en ' + unit + ', à 3 chiffres significatifs' + (sci ? ' (écriture 5,64.10^14 acceptée).' : '.');
  }

  /* ---------- constantes du cours ---------- */
  var CEL = 3.00e8;          // célérité dans le vide (et dans l'air), m·s⁻¹
  var B_WIEN = 2.90e-3;      // constante de la loi de Wien, m·K
  var HCK = 1.4388e-2;       // h·c / k (loi de Planck, pour dessiner les courbes), m·K
  var VIS = [400, 800];      // limites du visible retenues par le cours, nm

  /** Unités : facteur vers l'unité SI. */
  var UNIT = {
    pm: 1e-12, nm: 1e-9, '\\mu m': 1e-6, mm: 1e-3, cm: 1e-2, m: 1, km: 1e3,
    Hz: 1, kHz: 1e3, MHz: 1e6, GHz: 1e9,
    mW: 1e-3, W: 1, kW: 1e3, s: 1, ms: 1e-3, J: 1, K: 1, A: 1, V: 1
  };
  var UNIT_TXT = { '\\mu m': 'µm' };
  function utxt(u) { return UNIT_TXT[u] || u; }
  /** « \Qlambda = 532\ \mathrm{nm} » (le nombre écrit par texNum). */
  function qty(macro, v, u, sig) { return m(macro + ' = ' + T(v, sig || 4) + '\\ \\mathrm{' + u + '}'); }
  function val(v, u, sig) { return T(v, sig || 4) + '\\ \\mathrm{' + u + '}'; }
  var CEL_TEX = '3{,}00\\times 10^{8}\\ \\mathrm{m\\cdot s^{-1}}';
  var B_TEX = '2{,}90\\times 10^{-3}\\ \\mathrm{m\\cdot K}';
  var IRR = '\\mathrm{W\\cdot m^{-2}}';

  /* ---------- grandeurs colorées (macros de assets/app.js) ---------- */
  var Ql = '\\Qlambda', Qnu = '\\Qnu', Qc = '\\Qcel', Qlm = '\\Qlmax', QT = '\\QT', QI = '\\QIr', QS = '\\QS', QP = '\\QP',
    QE = '\\QE', Qt = '\\Qt', Qd = '\\Qdist', Qr = '\\Qr', Qeta = '\\Qeta', QPel = '\\QPel', QPlum = '\\QPlum';

  /* ---------- domaines des ondes électromagnétiques (longueurs d'onde dans le vide, en m) ---------- */
  var DOMAINES = [
    { id: 'gamma', n: 'rayons γ (gamma)', short: 'γ', min: 0, max: 1e-11, lim: 'λ < 10 pm' },
    { id: 'X', n: 'rayons X', short: 'X', min: 1e-11, max: 1e-8, lim: '10 pm < λ < 10 nm' },
    { id: 'UV', n: 'ultraviolets (UV)', short: 'UV', min: 1e-8, max: 400e-9, lim: '10 nm < λ < 400 nm' },
    { id: 'vis', n: 'visible', short: 'visible', min: 400e-9, max: 800e-9, lim: '400 nm < λ < 800 nm' },
    { id: 'IR', n: 'infrarouges (IR)', short: 'IR', min: 800e-9, max: 1e-3, lim: '800 nm < λ < 1 mm' },
    { id: 'mo', n: 'micro-ondes', short: 'micro-ondes', min: 1e-3, max: 1, lim: '1 mm < λ < 1 m' },
    { id: 'radio', n: 'ondes radio', short: 'radio', min: 1, max: Infinity, lim: 'λ > 1 m' }
  ];
  function domaine(lambdaM) {
    for (var i = 0; i < DOMAINES.length; i++) if (lambdaM >= DOMAINES[i].min && lambdaM < DOMAINES[i].max) return DOMAINES[i];
    return null;
  }
  /** Couleur perçue d'une radiation visible (nom), d'après les bornes usuelles. */
  var COULEURS = [[400, 'violet'], [450, 'bleu'], [500, 'vert'], [570, 'jaune'], [590, 'orange'], [620, 'rouge'], [800, null]];
  function couleur(nm) {
    if (nm < VIS[0] || nm >= VIS[1]) return null;
    for (var i = COULEURS.length - 2; i >= 0; i--) if (nm >= COULEURS[i][0]) return COULEURS[i][1];
    return null;
  }
  /** Couleur RVB approchée d'une longueur d'onde visible (algorithme de Bruton), atténuée aux bords du visible. */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm >= 580 && nm < 645) { r = 1; g = (645 - nm) / 65; }
    else if (nm >= 645 && nm <= 800) { r = 1; }
    var f = nm < 380 || nm > 800 ? 0 : nm < 420 ? 0.35 + 0.65 * (nm - 380) / 40 : nm > 700 ? 0.35 + 0.65 * (800 - nm) / 100 : 1;
    function c(x) { return Math.round(255 * Math.pow(x * f, 0.8)); }
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }

  /** Loi de Planck (forme seulement), ramenée à 1 au maximum de la courbe. */
  function planck(nm, Tk) { var l = nm * 1e-9; return 1 / (Math.pow(l, 5) * (Math.exp(HCK / (l * Tk)) - 1)); }
  function planckNorm(nm, Tk) { return planck(nm, Tk) / planck(2.898e-3 / Tk * 1e9, Tk); }
  /** Loi de Wien du cours : λmax = B / T (λmax en nm). */
  function lmaxNm(Tk) { return B_WIEN / Tk * 1e9; }

  /* ======================================================================
     FIGURES SVG (classes .chrono de assets/style.css)
     ====================================================================== */
  function r1(x) { return Math.round(x * 10) / 10; }
  function svgOpen(w, h, cls, label, extra) {
    return '<svg class="fig chrono ' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '"' + (extra || '') + '>';
  }
  function arrowHead(x, y, dir) {
    // dir : 'r' (vers la droite) ou 'u' (vers le haut)
    return dir === 'r' ? '<path class="axis hd" d="M' + x + ' ' + y + 'l-9 -4.5v9z"/>' : '<path class="axis hd" d="M' + x + ' ' + y + 'l-4.5 9h9z"/>';
  }
  function txt(x, y, s, cls, anchor, extra) {
    return '<text class="' + (cls || '') + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + s + '</text>';
  }
  function nfr(x) { return C.fmt(x, 0).replace(/ /g, ' '); }
  /** Dégradé du visible (400 → 800 nm). */
  function rainbow(id) {
    var s = '<linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0">';
    for (var nm = 400; nm <= 800; nm += 20) s += '<stop offset="' + ((nm - 400) / 400).toFixed(3) + '" stop-color="' + wlRGB(nm) + '"/>';
    return s + '</linearGradient>';
  }

  /** Spectre des ondes électromagnétiques : échelle logarithmique de λ, puis zoom sur le visible. */
  function figSpectre() {
    var W = 460, H = 226, x0 = 20, x1 = 440, e0 = -12, e1 = 3;
    function X(lm) { return x0 + (Math.log10(lm) - e0) / (e1 - e0) * (x1 - x0); }
    var s = svgOpen(W, H, 'spectre', 'Spectre des ondes électromagnétiques : rayons gamma, rayons X, ultraviolets, visible de 400 à 800 nanomètres, infrarouges, micro-ondes et ondes radio, de la plus petite à la plus grande longueur d’onde', ' data-e0="' + e0 + '" data-e1="' + e1 + '" data-x0="' + x0 + '" data-x1="' + x1 + '"');
    s += '<defs>' + rainbow('rb-spectre') + '</defs>';
    var y0 = 24, y1 = 62;
    DOMAINES.forEach(function (d, i) {
      var a = X(Math.max(d.min, Math.pow(10, e0))), b = X(Math.min(d.max, Math.pow(10, e1)));
      var fill = d.id === 'vis' ? 'url(#rb-spectre)' : 'color-mix(in srgb, var(--accent) ' + (8 + 4 * (i % 2)) + '%, transparent)';
      s += '<rect class="dom" data-dom="' + d.id + '" data-from="' + d.min + '" data-to="' + d.max + '" x="' + r1(a) + '" y="' + y0 + '" width="' + r1(b - a) + '" height="' + (y1 - y0) + '" style="fill: ' + fill + '; stroke: var(--plot-axis); stroke-width: .8"/>';
      if (d.id !== 'vis') s += txt((a + b) / 2, (y0 + y1) / 2 + 5, d.short, 'lab', 'middle', d.id === 'mo' ? ' style="font-size: 12px"' : '');
    });
    // graduations : 1 pm, 1 nm, 1 µm, 1 mm, 1 m, 1 km
    var TICKS = [[-12, '1 pm'], [-9, '1 nm'], [-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [3, '1 km']];
    TICKS.forEach(function (t, i) {
      var x = X(Math.pow(10, t[0]));
      s += '<path class="axis" d="M' + r1(x) + ' ' + y1 + 'v6"/>' + txt(x + (i === 0 ? 6 : i === TICKS.length - 1 ? -6 : 0), y1 + 22, t[1], 'tk', i === 0 ? 'start' : i === TICKS.length - 1 ? 'end' : 'middle');
    });
    // sens de variation de λ et de ν
    s += '<path class="axis" d="M120 104H330"/>' + arrowHead(340, 104, 'r') + txt(235, 99, 'λ augmente', 'ax', 'middle');
    s += '<path class="axis" d="M130 124H340"/><path class="axis hd" d="M120 124l9 -4.5v9z"/>' + txt(235, 142, 'ν augmente', 'ax', 'middle');
    // zoom sur le visible
    var va = X(400e-9), vb = X(800e-9), z0 = 70, z1 = 390, zy = 162, zh = 28;
    s += '<path class="gd" d="M' + r1(va) + ' ' + y1 + 'L' + z0 + ' ' + zy + 'M' + r1(vb) + ' ' + y1 + 'L' + z1 + ' ' + zy + '"/>';
    s += '<rect class="vis" x="' + z0 + '" y="' + zy + '" width="' + (z1 - z0) + '" height="' + zh + '" style="fill: url(#rb-spectre)"/>';
    [400, 500, 600, 700, 800].forEach(function (nm) {
      var x = z0 + (nm - 400) / 400 * (z1 - z0);
      s += '<path class="axis" d="M' + r1(x) + ' ' + (zy + zh) + 'v5"/>' + txt(x, zy + zh + 20, String(nm), 'tk', 'middle');
    });
    s += txt(z0 - 8, zy + 19, 'UV', 'lab', 'end') + txt(z1 + 8, zy + 19, 'IR', 'lab', 'start') + txt(z1 + 22, zy + zh + 20, 'nm', 'tk', 'start');
    return s + '</svg>';
  }

  /**
   * Repère « intensité en fonction de λ » commun aux figures de spectres.
   * o : { xmin, xmax, ticks, xlabel, label, W, H, visible (bande colorée), cls }
   */
  function frame(o) {
    var W = o.W || 460, H = (o.H || 250) + (o.title ? 22 : 0), L = 30, R = 20, Tp = 34 + (o.title ? 22 : 0), Bm = 42;
    var f = {
      W: W, H: H, L: L, R: R, Tp: Tp, Bm: Bm,
      X: function (nm) { return L + (nm - o.xmin) / (o.xmax - o.xmin) * (W - L - R - 12); },
      Y: function (v) { return H - Bm - v * (H - Bm - Tp); }
    };
    var s = svgOpen(W, H, o.cls || 'planck', o.label, ' data-xmin="' + o.xmin + '" data-xmax="' + o.xmax + '" data-left="' + L + '" data-right="' + (W - R - 12) + '" data-top="' + Tp + '" data-bottom="' + (H - Bm) + '"');
    if (o.defs) s += '<defs>' + o.defs + '</defs>';
    if (o.title) s += txt(L - 22, 18, o.title, 'lab', 'start');
    if (o.visible) {
      var a = f.X(Math.max(400, o.xmin)), b = f.X(Math.min(800, o.xmax));
      s += '<rect class="vis" x="' + r1(a) + '" y="' + Tp + '" width="' + r1(b - a) + '" height="' + (H - Bm - Tp) + '" style="fill: url(#' + o.visible + '); opacity: .26"/>';
    }
    o.ticks.forEach(function (nm) {
      var x = f.X(nm);
      s += '<path class="g1" d="M' + r1(x) + ' ' + Tp + 'V' + (H - Bm) + '"/>' + txt(x, H - Bm + 18, nfr(nm), 'tk', 'middle');
    });
    var ya = H - Bm;
    s += '<path class="axis" d="M' + L + ' ' + ya + 'H' + (W - R) + 'M' + L + ' ' + ya + 'V' + (Tp - 14) + '"/>' + arrowHead(W - R + 8, ya, 'r') + arrowHead(L, Tp - 22, 'u');
    s += txt(L + 8, Tp - 12, o.ylabel || 'Intensité (unité arbitraire)', 'ax', 'start') + txt(W - R, H - 6, o.xlabel || 'λ (nm)', 'ax', 'end') + txt(L - 6, ya + 5, '0', 'tk', 'end');
    f.s = s;
    return f;
  }
  function curvePath(f, fn, a, b) {
    var d = '';
    for (var i = 0; i <= 240; i++) {
      var nm = a + (b - a) * i / 240;
      d += (i ? 'L' : 'M') + r1(f.X(nm)) + ' ' + r1(f.Y(fn(nm)));
    }
    return d;
  }

  /**
   * Courbes d'intensité de corps chauds (loi de Planck).
   * curves : [{ T, k (échelle), tone (variable CSS), name }] ; marks : tracer λmax en pointillés.
   */
  function figPlanck(o) {
    var f = frame({ xmin: o.xmin, xmax: o.xmax, ticks: o.ticks, label: o.label, visible: o.visible ? 'rb-' + o.id : null, defs: o.visible ? rainbow('rb-' + o.id) : '', cls: 'planck' });
    var s = f.s;
    if (o.visible) s += txt(f.X(800) + 6, f.H - f.Bm - 10, 'visible', 'sub', 'start');
    o.curves.forEach(function (c, i) {
      s += '<g class="sig" style="--c: var(' + c.tone + ')"><path data-T="' + c.T + '" data-k="' + c.k + '" d="' + curvePath(f, function (nm) { return c.k * planckNorm(nm, c.T); }, o.xmin + 1, o.xmax) + '"/></g>';
      if (o.marks) {
        var lm = lmaxNm(c.T), x = f.X(lm), y = f.Y(c.k);
        s += '<g class="dim" style="--c: var(--q-lambda)"><path data-lmax="' + r1(lm) + '" d="M' + r1(x) + ' ' + r1(y) + 'V' + (f.H - f.Bm) + '" stroke-dasharray="5 4"/></g>';
      }
      // légende en haut à droite
      var ly = f.Tp + 6 + 20 * i, lx = f.W - f.R - 150;
      s += '<g class="sig" style="--c: var(' + c.tone + ')"><path d="M' + lx + ' ' + ly + 'h22"/></g>' + txt(lx + 28, ly + 5, c.name, 'lab', 'start');
    });
    return s + '</svg>';
  }

  /** Spectre d'émission dessiné (continu : liste de points ; raies : liste [λ, hauteur]). */
  function figEmission(o) {
    var f = frame({ xmin: o.xmin, xmax: o.xmax, ticks: o.ticks, label: o.label, cls: 'emission', xlabel: 'Longueur d’onde (nm)', title: o.title });
    var s = f.s, base = f.Y(0);
    if (o.continu) {
      var pts = o.continu;
      var interp = function (nm) {
        for (var i = 1; i < pts.length; i++) if (nm <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (nm - a[0]) / (b[0] - a[0]); }
        return pts[pts.length - 1][1];
      };
      for (var nm = pts[0][0]; nm < pts[pts.length - 1][0]; nm += 4) {
        var x = f.X(nm), xb = f.X(nm + 4);
        s += '<path class="slice" d="M' + r1(x) + ' ' + r1(base) + 'L' + r1(x) + ' ' + r1(f.Y(interp(nm))) + 'L' + r1(xb) + ' ' + r1(f.Y(interp(nm + 4))) + 'L' + r1(xb) + ' ' + r1(base) + 'Z" style="fill: ' + wlRGB(nm + 2) + '"/>';
      }
      s += '<g class="sig" style="--c: var(--text)"><path class="env" d="' + curvePath(f, interp, pts[0][0], pts[pts.length - 1][0]) + '" style="stroke-width: 1.4"/></g>';
    }
    (o.raies || []).forEach(function (r) {
      var x = f.X(r[0]), y = f.Y(r[1]), w = 3.2;
      s += '<path class="raie" data-nm="' + r[0] + '" data-h="' + r[1] + '" d="M' + r1(x - w) + ' ' + r1(base) + 'L' + r1(x) + ' ' + r1(y) + 'L' + r1(x + w) + ' ' + r1(base) + 'Z" style="fill: ' + (wlRGB(r[0]) === 'rgb(0,0,0)' ? 'var(--muted)' : wlRGB(r[0])) + '; stroke: var(--text); stroke-width: .6"/>';
    });
    return s + '</svg>';
  }

  /** Bandes colorées : spectre continu, spectre de raies, raie unique d'un laser. */
  function figBandes() {
    var W = 460, H = 214, x0 = 140, x1 = 434;
    function X(nm) { return x0 + (nm - 400) / 400 * (x1 - x0); }
    var s = svgOpen(W, H, 'bandes', 'Trois spectres : spectre continu d’un solide chaud, spectre de raies d’une lampe à vapeur de mercure, raie unique d’un laser vert à 532 nanomètres');
    s += '<defs>' + rainbow('rb-bandes') + '</defs>';
    var rows = [
      { y: 14, name: 'Solide chaud', sub: 'continu' },
      { y: 74, name: 'Gaz (mercure)', sub: 'raies', raies: [405, 436, 546, 577, 579] },
      { y: 134, name: 'Laser vert', sub: '1 raie', raies: [532] }
    ];
    rows.forEach(function (r) {
      s += txt(x0 - 10, r.y + 18, r.name, 'lab', 'end') + txt(x0 - 10, r.y + 34, r.sub, 'sub', 'end');
      if (!r.raies) s += '<rect x="' + x0 + '" y="' + r.y + '" width="' + (x1 - x0) + '" height="40" style="fill: url(#rb-bandes)"/>';
      else {
        s += '<rect x="' + x0 + '" y="' + r.y + '" width="' + (x1 - x0) + '" height="40" style="fill: #07080b"/>';
        r.raies.forEach(function (nm) { s += '<rect class="raie" data-nm="' + nm + '" x="' + r1(X(nm) - 1.6) + '" y="' + r.y + '" width="3.2" height="40" style="fill: ' + wlRGB(nm) + '"/>'; });
      }
    });
    [400, 500, 600, 700, 800].forEach(function (nm) {
      s += '<path class="axis" d="M' + r1(X(nm)) + ' 176v5"/>' + txt(X(nm), 198, String(nm), 'tk', 'middle');
    });
    s += '<path class="axis" d="M' + x0 + ' 176H' + x1 + '"/>' + txt(x0 - 10, 198, 'λ (nm)', 'tk', 'end');
    return s + '</svg>';
  }

  /** Étiquette réglementaire d'un laser (classe, puissance, longueur d'onde). */
  function figEtiquette(o) {
    o = o || { classe: '3B', P: '200 mW', l: '532 nm' };
    var W = 460, H = 150;
    var s = svgOpen(W, H, 'etiquette', 'Étiquette d’un laser : triangle jaune de danger, rayonnement laser, éviter l’exposition directe au faisceau, appareil à laser de classe ' + o.classe + ', puissance maximale ' + o.P + ', longueur d’onde ' + o.l);
    s += '<rect x="2" y="2" width="456" height="146" rx="10" style="fill: #f6c445; stroke: #1b1b1b; stroke-width: 2.5"/>';
    s += '<path d="M70 24L122 116H18Z" style="fill: #f6c445; stroke: #1b1b1b; stroke-width: 5; stroke-linejoin: round"/>';
    s += '<circle cx="70" cy="88" r="9" style="fill: #1b1b1b"/>';
    [0, 45, 90, 135, 180, 225, 270, 315].forEach(function (a) {
      var rad = a * Math.PI / 180, r0 = 13, rr = a === 0 ? 40 : 20;
      s += '<path d="M' + r1(70 + r0 * Math.cos(rad)) + ' ' + r1(88 - r0 * Math.sin(rad)) + 'L' + r1(70 + rr * Math.cos(rad)) + ' ' + r1(88 - rr * Math.sin(rad)) + '" style="stroke: #1b1b1b; stroke-width: 3"/>';
    });
    var t = 'style="fill: #1b1b1b; font-weight: 700"', u = 'style="fill: #1b1b1b"';
    s += '<text x="146" y="40" ' + t + ' font-size="17">RAYONNEMENT LASER</text>';
    s += '<text x="146" y="64" ' + u + ' font-size="14">Éviter l’exposition au faisceau</text>';
    s += '<text x="146" y="92" ' + t + ' font-size="16">Appareil à laser de classe ' + o.classe + '</text>';
    s += '<text x="146" y="118" ' + u + ' font-size="14">P max : ' + o.P + ' · λ : ' + o.l + '</text>';
    return s + '</svg>';
  }

  /* --- les figures des documents du professeur, redessinées --- */
  /** Cours : rayonnement de deux solides chauds (6 000 K et 3 000 K, ce dernier agrandi 10 fois). */
  function figWienCours() {
    // au maximum, λ·T est le même pour les deux courbes : le rapport des maxima vaut (3 000 / 6 000)⁵ = 1/32
    var r = Math.pow(3000 / 6000, 5);
    return figPlanck({
      id: 'wc', xmin: 0, xmax: 2200, ticks: [400, 800, 1200, 1600, 2000], visible: true, marks: true,
      label: 'Intensité émise par deux corps chauds en fonction de la longueur d’onde : à 6 000 kelvins le maximum est vers 483 nanomètres, à 3 000 kelvins vers 967 nanomètres, dans l’infrarouge',
      curves: [{ T: 6000, k: 1, tone: '--q-T', name: '6 000 K' }, { T: 3000, k: Number((10 * r).toFixed(4)), tone: '--q-E', name: '3 000 K (× 10)' }]
    });
  }
  /** Exercice 2 : corps chauds (1) et (2) (maxima vers 725 nm et 967 nm). */
  function figWienEx(marks) {
    return figPlanck({
      id: marks ? 'wx2' : 'wx', xmin: 200, xmax: 1400, ticks: [200, 400, 600, 800, 1000, 1200, 1400], visible: false, marks: marks,
      label: 'Intensité émise par deux corps chauds (1) et (2) en fonction de la longueur d’onde, de 200 à 1 400 nanomètres' + (marks ? ' : maximum du corps 1 vers 725 nanomètres, du corps 2 vers 967 nanomètres' : ''),
      curves: [{ T: 4000, k: 1, tone: '--q-T', name: 'corps (1)' }, { T: 3000, k: 0.55, tone: '--q-E', name: 'corps (2)' }]
    });
  }
  /** Cours : spectre de raies d'un gaz chaud (raies relevées sur le document du cours). */
  var RAIES_COURS = [[426, 0.22], [497, 0.12], [562, 0.1], [672, 0.92], [770, 0.4], [806, 0.34]];
  function figRaiesCours() {
    return figEmission({ xmin: 380, xmax: 830, ticks: [400, 500, 600, 700, 800], raies: RAIES_COURS, label: 'Spectre de raies d’un gaz chaud : raies fines vers 426, 497, 562, 672, 770 et 806 nanomètres, intensité nulle entre les raies' });
  }
  /** Exercice 1 : ampoule halogène (spectre continu) et fluocompacte (raies). */
  var HALOGENE = [[400, 0.04], [440, 0.07], [480, 0.12], [520, 0.2], [560, 0.3], [590, 0.38], [605, 0.42], [630, 0.37], [680, 0.34], [720, 0.33], [750, 0.27], [770, 0.18], [790, 0.07], [800, 0.04]];
  var FLUO = [[405, 0.24], [436, 0.36], [490, 0.1], [545, 0.74], [580, 0.12], [612, 1], [632, 0.1], [710, 0.06]];
  function figHalogene() {
    return figEmission({ xmin: 380, xmax: 830, ticks: [400, 500, 600, 700, 800], continu: HALOGENE, title: 'Ampoule halogène', label: 'Ampoule halogène : spectre continu, intensité non nulle de 400 à 800 nanomètres, maximum vers 600 nanomètres' });
  }
  function figFluo() {
    return figEmission({ xmin: 380, xmax: 830, ticks: [400, 500, 600, 700, 800], raies: FLUO, title: 'Ampoule fluocompacte', label: 'Ampoule fluocompacte : spectre de raies, raies vers 405, 436, 490, 545, 580, 612, 632 et 710 nanomètres, les plus hautes à 545 et 612 nanomètres' });
  }

  /** Nouvel exercice : LED blanche (pic bleu étroit + large bande jaune, émise par le luminophore). */
  var LED = [[400, 0.01], [425, 0.05], [440, 0.45], [450, 0.95], [458, 0.7], [470, 0.22], [485, 0.12], [500, 0.16], [530, 0.32], [560, 0.44], [585, 0.46], [610, 0.4], [650, 0.25], [700, 0.11], [750, 0.04], [800, 0.01]];
  function figLed() {
    return figEmission({ xmin: 380, xmax: 830, ticks: [400, 500, 600, 700, 800], continu: LED, title: 'LED blanche', label: 'LED blanche : spectre continu sur tout le visible, avec un pic bleu étroit vers 450 nanomètres et une large bande jaune vers 580 nanomètres, presque rien au-delà de 750 nanomètres' });
  }

  var FIG = {
    led: figLed,
    spectre: figSpectre, bandes: figBandes, etiquette: figEtiquette, wienCours: figWienCours,
    wienEx: function () { return figWienEx(false); }, wienExSol: function () { return figWienEx(true); },
    raiesCours: figRaiesCours, halogene: figHalogene, fluo: figFluo
  };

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
    var DONNEE_C = 'Donnée : ' + m(Qc + ' = ' + CEL_TEX) + '.';

    /* ---------- I. fréquence et longueur d'onde : λ = c / ν ---------- */
    var SRC_L = [
      { n: 'Un pointeur laser vert', v: 532, u: 'nm' }, { n: 'Un pointeur laser rouge', v: 650, u: 'nm' },
      { n: 'Un laser à diode de chirurgie', v: 810, u: 'nm' }, { n: 'Une lampe UV de détection des faux billets', v: 365, u: 'nm' },
      { n: 'Une LED bleue', v: 470, u: 'nm' }, { n: 'Le laser d’un lecteur Blu-ray', v: 405, u: 'nm' },
      { n: 'La LED infrarouge d’une télécommande', v: 940, u: 'nm' }, { n: 'Le laser d’une liaison par fibre optique', v: 1550, u: 'nm' },
      { n: 'Un laser CO₂ de découpe', v: 10.6, u: '\\mu m' }, { n: 'Un laser de marquage', v: 1064, u: 'nm' }
    ];
    function frequence() {
      var s = pick(SRC_L), lm = s.v * UNIT[s.u], nu = CEL / lm;
      var conv = s.u === 'nm' ? '1\\ \\mathrm{nm} = 10^{-9}\\ \\mathrm{m}' : '1\\ \\mathrm{\\mu m} = 10^{-6}\\ \\mathrm{m}';
      return {
        type: 'Fréquence d’une radiation', ref: 'c-celerite', ask: ask('la fréquence ν', 'hertz (Hz)', true), unit: 'Hz', answer: nu,
        html: '<p>' + s.n + ' émet un rayonnement de longueur d’onde ' + qty(Ql, s.v, s.u) + ' dans l’air.</p><p>Calcule la fréquence ' + m(Qnu) + ' de ce rayonnement. ' + DONNEE_C + '</p>',
        traps: [
          { value: CEL / s.v, msg: 'La longueur d’onde doit être en <b>mètres</b> : ' + m(conv) + '.' },
          { value: CEL * lm, msg: 'On <b>divise</b> la célérité par la longueur d’onde : ' + m(Qnu + ' = \\dfrac{' + Qc + '}{' + Ql + '}') + '.' },
          { value: lm / CEL, msg: 'C’est l’inverse : ' + m(Qnu + ' = \\dfrac{' + Qc + '}{' + Ql + '}') + ', la célérité au numérateur.' }
        ],
        solution: steps([
          'On convertit : ' + m(Ql + ' = ' + val(s.v, s.u) + ' = ' + T(lm, 4) + '\\ \\mathrm{m}') + '.',
          m(Qnu + ' = \\dfrac{' + Qc + '}{' + Ql + '}') + ', soit ' + m(Qnu + ' = \\dfrac{3{,}00\\times 10^{8}}{' + T(lm, 4) + '} = ' + T(nu) + '\\ \\mathrm{Hz}') + '.'
        ])
      };
    }
    var SRC_F = [
      { n: 'Une station de radio FM', v: 100, u: 'MHz', out: 'm' }, { n: 'Une station de radio FM', v: 95.5, u: 'MHz', out: 'm' },
      { n: 'Une box Wi-Fi', v: 2.4, u: 'GHz', out: 'cm' }, { n: 'Une box Wi-Fi (bande des 5 GHz)', v: 5, u: 'GHz', out: 'cm' },
      { n: 'Un four à micro-ondes', v: 2.45, u: 'GHz', out: 'cm' }, { n: 'Une antenne 5G', v: 3.5, u: 'GHz', out: 'cm' },
      { n: 'Un radar de recul', v: 24, u: 'GHz', out: 'cm' }, { n: 'Une LED rouge', v: 4.62e14, u: 'Hz', out: 'nm' },
      { n: 'Une LED verte', v: 5.66e14, u: 'Hz', out: 'nm' }, { n: 'Une lampe UV de bronzage', v: 8.22e14, u: 'Hz', out: 'nm' },
      { n: 'Un appareil de radiographie', v: 3.0e18, u: 'Hz', out: 'nm' }
    ];
    var OUT_TXT = { m: 'mètres (m)', cm: 'centimètres (cm)', nm: 'nanomètres (nm)' };
    function longueur() {
      var s = pick(SRC_F), nu = s.v * UNIT[s.u], lm = CEL / nu, ans = lm / UNIT[s.out];
      return {
        type: 'Longueur d’onde', ref: 'c-celerite', ask: ask('la longueur d’onde λ', OUT_TXT[s.out]), unit: s.out, answer: ans,
        html: '<p>' + s.n + ' émet une onde électromagnétique de fréquence ' + qty(Qnu, s.v, s.u, 3) + '.</p><p>Calcule la longueur d’onde ' + m(Ql) + ' de cette onde dans l’air. ' + DONNEE_C + '</p>',
        traps: [
          { value: CEL / s.v / UNIT[s.out], msg: 'La fréquence doit être en <b>hertz</b> : ' + m('1\\ \\mathrm{' + s.u + '} = ' + T(UNIT[s.u]) + '\\ \\mathrm{Hz}') + '.' },
          { value: nu / CEL / UNIT[s.out], msg: m(Ql + ' = \\dfrac{' + Qc + '}{' + Qnu + '}') + ' : la célérité au numérateur.' },
          { value: lm, msg: 'Le résultat est en mètres : convertis-le en <b>' + s.out + '</b>.' }
        ],
        solution: steps([
          s.u === 'Hz' ? null : 'On convertit : ' + m(Qnu + ' = ' + val(s.v, s.u, 3) + ' = ' + T(nu, 3) + '\\ \\mathrm{Hz}') + '.',
          m(Ql + ' = \\dfrac{' + Qc + '}{' + Qnu + '}') + ', soit ' + m(Ql + ' = \\dfrac{3{,}00\\times 10^{8}}{' + T(nu, 3) + '} = ' + T(lm) + '\\ \\mathrm{m}') + '.',
          s.out === 'm' ? null : 'En ' + utxt(s.out) + ' : ' + m(Ql + ' = ' + val(ans, s.out, 3)) + '.'
        ])
      };
    }

    /* ---------- I. domaines des ondes électromagnétiques ---------- */
    var EXEMPLES_DOM = {
      gamma: [[1, 'pm', 'un rayonnement émis par un noyau radioactif']], X: [[0.1, 'nm', 'un appareil de radiographie'], [1, 'nm', 'un tube à rayons X']],
      UV: [[254, 'nm', 'une lampe germicide'], [365, 'nm', 'une lampe de détection des faux billets']],
      vis: [[532, 'nm', 'un pointeur laser'], [589, 'nm', 'une lampe de lampadaire au sodium'], [650, 'nm', 'une LED']],
      IR: [[940, 'nm', 'une télécommande'], [10, '\\mu m', 'une caméra thermique']],
      mo: [[12.2, 'cm', 'un four à micro-ondes'], [12.5, 'cm', 'une box Wi-Fi']], radio: [[3, 'm', 'une station de radio FM'], [300, 'm', 'une radio grandes ondes']]
    };
    function domaineQ() {
      var variant = pick(['lambda', 'lambda', 'lambda', 'visible', 'celerite']);
      if (variant === 'visible') {
        return mcq({ type: 'Domaine du visible', ref: 'c-domaines', html: '<p>L’œil humain perçoit les ondes électromagnétiques de longueurs d’onde comprises entre :</p>', solution: '<p>Entre <b>400 nm et 800 nm</b> : c’est le domaine du visible, délimité par les ultraviolets (λ &lt; 400 nm) et les infrarouges (λ &gt; 800 nm).</p>' },
          '400 nm et 800 nm', [
            { html: '20 Hz et 20 kHz', why: 'Ce sont les fréquences <b>audibles</b> d’une onde sonore (chapitre 11).' },
            { html: '400 µm et 800 µm', why: 'Attention au préfixe : le visible est en <b>nanomètres</b> (10⁻⁹ m).' },
            { html: '10 nm et 400 nm', why: 'C’est le domaine des <b>ultraviolets</b>, invisibles pour l’œil.' }
          ]);
      }
      if (variant === 'celerite') {
        return mcq({ type: 'Célérité de la lumière', ref: 'c-celerite', html: '<p>Une onde électromagnétique se propage dans l’air à une célérité d’environ :</p>', solution: '<p>' + m(Qc + ' = ' + CEL_TEX) + ' : la même que dans le vide, à peu de chose près, pour <b>toutes</b> les ondes électromagnétiques.</p>' },
          m(CEL_TEX), [
            { html: m('340\\ \\mathrm{m\\cdot s^{-1}}'), why: 'C’est la célérité du <b>son</b> dans l’air.' },
            { html: m('3{,}00\\times 10^{5}\\ \\mathrm{m\\cdot s^{-1}}'), why: 'C’est 3,00 × 10⁵ <b>km</b>·s⁻¹ : en m·s⁻¹, il faut 10⁸.' },
            { html: 'elle dépend du domaine (radio, visible, X…)', why: 'Dans le vide, <b>toutes</b> les ondes électromagnétiques ont la même célérité.' }
          ]);
      }
      var d = pick(DOMAINES), ex = pick(EXEMPLES_DOM[d.id]), lm = ex[0] * UNIT[ex[1]];
      var i = DOMAINES.indexOf(d), near = DOMAINES.filter(function (x, j) { return j !== i && Math.abs(j - i) <= 2; });
      var wrongs = shuffle(near).slice(0, 3).map(function (x) { return { html: x.n, why: (x.id === 'vis' ? 'Le visible' : 'Les ' + x.n) + ' : ' + x.lim + '.' }; });
      return mcq({ type: 'Domaine d’une onde', ref: 'c-domaines', html: '<p>On étudie ' + ex[2] + ', qui émet une onde électromagnétique de longueur d’onde ' + qty(Ql, ex[0], ex[1]) + '.</p><p>À quel domaine appartient cette onde ?</p>', solution: '<p>' + m(Ql + ' = ' + val(ex[0], ex[1]) + ' = ' + T(lm, 3) + '\\ \\mathrm{m}') + ' : ' + d.lim + ', c’est le domaine ' + (d.id === 'vis' ? 'du <b>visible</b>' : 'des <b>' + d.n + '</b>') + '.</p>' },
        d.n, wrongs);
    }

    /* ---------- II. loi de Wien : λmax = B / T ---------- */
    var CORPS = [
      { n: 'La surface du Soleil', T: 5800 }, { n: 'Le filament d’une lampe à incandescence', T: 2800 },
      { n: 'Le filament d’une lampe halogène', T: 3200 }, { n: 'L’étoile Sirius', T: 9900 }, { n: 'L’étoile Bételgeuse', T: 3500 },
      { n: 'L’étoile Rigel', T: 12000 }, { n: 'Une braise de barbecue', T: 1000 }, { n: 'La peau du corps humain', T: 307 },
      { n: 'Une coulée d’acier', theta: 1500 }, { n: 'La lave d’un volcan', theta: 1100 }, { n: 'Une plaque de cuisson électrique', theta: 600 }
    ];
    function thetaTex(th) { return m('\\q{T}{\\theta} = ' + T(th, 4) + '\\ {}^{\\circ}\\mathrm{C}'); }
    function wienLambda() {
      var s = pick(CORPS), Tk = s.theta !== undefined ? s.theta + 273 : s.T, lmax = B_WIEN / Tk, nm = lmax * 1e9;
      var out = nm < 2000 ? 'nm' : '\\mu m', ans = lmax / UNIT[out], ou = out === 'nm' ? 'nanomètres (nm)' : 'micromètres (µm)';
      var temp = s.theta !== undefined ? 'à la température ' + thetaTex(s.theta) : 'à la température ' + qty(QT, s.T, 'K');
      return {
        type: 'Loi de Wien : λmax', ref: 'c-wien', ask: ask('la longueur d’onde λmax', ou), unit: utxt(out), answer: ans,
        html: '<p>' + s.n + ' se comporte comme un corps chaud ' + temp + '.</p><p>Calcule la longueur d’onde ' + m(Qlm) + ' pour laquelle son intensité lumineuse est maximale. Donnée : loi de Wien ' + m(Qlm + ' = \\dfrac{B}{' + QT + '}') + ' avec ' + m('B = ' + B_TEX) + '.</p>',
        traps: [
          s.theta !== undefined ? { value: B_WIEN / s.theta / UNIT[out], msg: 'La température doit être en <b>kelvins</b> : ' + m(QT + '(\\mathrm{K}) = \\theta(^{\\circ}\\mathrm{C}) + 273') + '.' } : null,
          { value: lmax, msg: 'La loi de Wien donne ' + m(Qlm) + ' en <b>mètres</b> : convertis en ' + utxt(out) + '.' },
          { value: B_WIEN * Tk / UNIT[out], msg: 'On <b>divise</b> B par la température : ' + m(Qlm + ' = \\dfrac{B}{' + QT + '}') + '.' }
        ].filter(Boolean),
        solution: steps([
          s.theta !== undefined ? 'En kelvins : ' + m(QT + ' = ' + T(s.theta, 4) + ' + 273 = ' + val(Tk, 'K')) + '.' : null,
          m(Qlm + ' = \\dfrac{B}{' + QT + '}') + ', soit ' + m(Qlm + ' = \\dfrac{2{,}90\\times 10^{-3}}{' + T(Tk, 4) + '} = ' + T(lmax) + '\\ \\mathrm{m}') + '.',
          'En ' + utxt(out) + ' : ' + m(Qlm + ' = ' + val(ans, out, 3)) + ' (' + (domaine(lmax) === DOMAINES[3] ? 'dans le <b>visible</b>' : 'domaine des <b>' + domaine(lmax).n + '</b>') + ').'
        ])
      };
    }
    var LMAX = [
      { v: 290, u: 'nm', n: 'Le rayonnement d’une étoile très chaude' }, { v: 483, u: 'nm', n: 'Le rayonnement d’une étoile' },
      { v: 500, u: 'nm', n: 'Le rayonnement du Soleil' }, { v: 580, u: 'nm', n: 'Le rayonnement d’une étoile jaune' },
      { v: 725, u: 'nm', n: 'Le rayonnement d’un corps chaud' }, { v: 967, u: 'nm', n: 'Le rayonnement du filament d’une lampe' },
      { v: 1.45, u: '\\mu m', n: 'Le rayonnement d’une plaque de four' }, { v: 2.9, u: '\\mu m', n: 'Le rayonnement d’une braise' },
      { v: 9.4, u: '\\mu m', n: 'Le rayonnement infrarouge de la peau, mesuré par un thermomètre frontal,' }
    ];
    function wienT() {
      var s = pick(LMAX), lmax = s.v * UNIT[s.u], Tk = B_WIEN / lmax;
      return {
        type: 'Loi de Wien : température', ref: 'c-wien', ask: ask('la température T', 'kelvins (K)'), unit: 'K', answer: Tk,
        html: '<p>' + s.n + ' est maximal pour la longueur d’onde ' + qty(Qlm, s.v, s.u) + '.</p><p>En déduire la température ' + m(QT) + ' de la source. Donnée : ' + m(Qlm + ' = \\dfrac{B}{' + QT + '}') + ' avec ' + m('B = ' + B_TEX) + '.</p>',
        traps: [
          { value: B_WIEN / s.v, msg: m(Qlm) + ' doit être en <b>mètres</b> : ' + m('1\\ \\mathrm{' + s.u + '} = ' + T(UNIT[s.u]) + '\\ \\mathrm{m}') + '.' },
          { value: lmax / B_WIEN, msg: 'On isole ' + m(QT) + ' : ' + m(QT + ' = \\dfrac{B}{' + Qlm + '}') + '.' },
          { value: Tk - 273, msg: 'La loi de Wien donne la température en <b>kelvins</b> : ne la convertis pas en °C.' }
        ],
        solution: steps([
          'On convertit : ' + m(Qlm + ' = ' + val(s.v, s.u) + ' = ' + T(lmax, 3) + '\\ \\mathrm{m}') + '.',
          'On isole la température : ' + m(QT + ' = \\dfrac{B}{' + Qlm + '}') + ', soit ' + m(QT + ' = \\dfrac{2{,}90\\times 10^{-3}}{' + T(lmax, 3) + '} = ' + val(Tk, 'K', 3)) + '.'
        ])
      };
    }
    function wienCompare() {
      var variant = pick(['deux', 'deux', 'evolution']);
      if (variant === 'evolution') {
        return mcq({ type: 'Loi de Wien : évolution', ref: 'c-wien', html: '<p>On augmente la température du filament d’une lampe. Que devient la longueur d’onde ' + m(Qlm) + ' de son maximum d’émission ?</p>', solution: '<p>' + m(Qlm + ' = \\dfrac{B}{' + QT + '}') + ' : si ' + m(QT) + ' augmente, ' + m(Qlm) + ' <b>diminue</b>. Le spectre s’enrichit vers le violet et la lumière passe du rouge au blanc.</p>' },
          'Elle diminue : le spectre s’enrichit vers le violet.', [
            { html: 'Elle augmente : le spectre se décale vers le rouge.', why: m(Qlm) + ' est <b>inversement</b> proportionnelle à ' + m(QT) + '.' },
            { html: 'Elle ne change pas : seule l’intensité augmente.', why: 'Le maximum se <b>déplace</b> : c’est la loi de Wien.' },
            { html: 'Le spectre devient un spectre de raies.', why: 'Un solide chaud émet toujours un spectre <b>continu</b>.' }
          ]);
      }
      var a = pick([[450, 'nm'], [500, 'nm'], [620, 'nm'], [725, 'nm']]), b = pick([[870, 'nm'], [967, 'nm'], [1.2, '\\mu m'], [2.9, '\\mu m']]);
      var swap = rng() < 0.5, A = swap ? b : a, Bq = swap ? a : b, hot = swap ? 'B' : 'A';
      var TA = B_WIEN / (A[0] * UNIT[A[1]]), TB = B_WIEN / (Bq[0] * UNIT[Bq[1]]);
      return mcq({ type: 'Loi de Wien : comparer', ref: 'c-wien', html: '<p>Le spectre d’un corps chaud A est maximal pour ' + m(Qlm + '_A = ' + val(A[0], A[1])) + ', celui d’un corps chaud B pour ' + m(Qlm + '_B = ' + val(Bq[0], Bq[1])) + '.</p><p>Quel corps est le plus chaud ?</p>', solution: '<p>' + m(QT + ' = \\dfrac{B}{' + Qlm + '}') + ' : la plus petite ' + m(Qlm) + ' correspond à la plus grande température. ' + m(QT + '_A \\approx ' + val(TA, 'K', 3)) + ' et ' + m(QT + '_B \\approx ' + val(TB, 'K', 3)) + ' : le corps <b>' + hot + '</b> est le plus chaud.</p>' },
        'Le corps ' + hot, [
          { html: 'Le corps ' + (hot === 'A' ? 'B' : 'A'), why: 'Sa ' + m(Qlm) + ' est la plus <b>grande</b> : il est le moins chaud.' },
          { html: 'Ils ont la même température.', why: 'Leurs ' + m(Qlm) + ' sont différentes, donc leurs températures aussi.' },
          { html: 'On ne peut pas savoir sans connaître l’intensité.', why: 'La loi de Wien relie ' + m(Qlm) + ' à la température, sans l’intensité.' }
        ]);
    }

    /* ---------- II. type de spectre d'une source ---------- */
    var SOURCES = [
      { n: 'une lampe à incandescence (filament chauffé)', ok: 'continu', why: 'un solide chaud' },
      { n: 'une ampoule halogène', ok: 'continu', why: 'un filament (solide) chaud' },
      { n: 'le Soleil', ok: 'continu', why: 'un corps chaud très dense' },
      { n: 'une braise de barbecue', ok: 'continu', why: 'un solide chaud' },
      { n: 'un tube fluocompact', ok: 'raies', why: 'un gaz chaud (vapeur de mercure)' },
      { n: 'une lampe à vapeur de mercure', ok: 'raies', why: 'un gaz chaud' },
      { n: 'un tube néon d’enseigne', ok: 'raies', why: 'un gaz chaud (néon)' },
      { n: 'un pointeur laser vert', ok: 'mono', why: 'un laser' },
      { n: 'un laser à diode de chirurgie', ok: 'mono', why: 'un laser' }
    ];
    var SPECTRES = {
      continu: { html: 'spectre continu, lumière polychromatique', why: 'C’est le spectre d’un <b>solide chaud</b> : toutes les longueurs d’onde, sans interruption.' },
      raies: { html: 'spectre de raies, lumière polychromatique', why: 'C’est le spectre d’un <b>gaz chaud</b> : quelques raies fines, caractéristiques du gaz.' },
      mono: { html: 'une seule raie, lumière pratiquement monochromatique', why: 'C’est la lumière d’un <b>laser</b> : une seule longueur d’onde.' },
      absent: { html: 'spectre continu, lumière monochromatique', why: 'Un spectre continu contient <b>toutes</b> les couleurs : la lumière est polychromatique.' }
    };
    function spectre() {
      var s = pick(SOURCES), right = SPECTRES[s.ok];
      var wrongs = Object.keys(SPECTRES).filter(function (k) { return k !== s.ok; }).map(function (k) { return SPECTRES[k]; });
      return mcq({ type: 'Type de spectre', ref: s.ok === 'mono' ? 'c-laser' : s.ok === 'raies' ? 'c-gaz' : 'c-solide', html: '<p>On observe la lumière émise par ' + s.n + ' à travers un spectroscope.</p><p>Quel spectre obtient-on ?</p>', solution: '<p>La source est ' + s.why + ' : ' + right.html + '.</p>' },
        right.html, wrongs);
    }

    /* ---------- III. irradiance I = P / S, puissance P = I × S, énergie E = P × Δt ---------- */
    var PUISS = [[1, 'mW'], [5, 'mW'], [10, 'mW'], [50, 'mW'], [100, 'mW'], [200, 'mW'], [500, 'mW'], [1, 'W'], [5, 'W']];
    var DIAM = [1, 1.5, 2, 2.5, 3, 4, 5];
    var LASERS = ['Un pointeur laser', 'Un laser de travaux pratiques', 'Un laser à diode de chirurgie', 'Un laser de spectacle', 'Un niveau laser de chantier'];
    function disque(dmm) { var r = dmm / 2 * 1e-3; return { r: r, S: Math.PI * r * r }; }
    function irradiance() {
      var P = pick(PUISS), d = pick(DIAM), Pw = P[0] * UNIT[P[1]], g = disque(d), I = Pw / g.S;
      return {
        type: 'Irradiance d’un laser', ref: 'c-irradiance', ask: ask('l’irradiance I', 'W·m⁻²', true), unit: 'W·m⁻²', answer: I,
        html: '<p>' + pick(LASERS) + ' de puissance ' + qty(QP, P[0], P[1]) + ' émet un faisceau circulaire de diamètre ' + qty(Qd, d, 'mm') + ' sur une surface très proche.</p><p>Calcule l’irradiance ' + m(QI) + ' de la tache lumineuse.</p>',
        traps: [
          { value: Pw / (Math.PI * Math.pow(d * 1e-3, 2)), msg: 'L’aire du disque se calcule avec le <b>rayon</b> : ' + m(Qr + ' = \\dfrac{' + Qd + '}{2}') + '.' },
          { value: Pw / (Math.PI * Math.pow(d / 2, 2)), msg: 'Le rayon doit être en <b>mètres</b> pour obtenir des ' + m(IRR) + '.' },
          { value: P[0] / g.S, msg: 'La puissance doit être en <b>watts</b> : ' + m('1\\ \\mathrm{mW} = 10^{-3}\\ \\mathrm{W}') + '.' },
          { value: Pw * g.S, msg: 'On <b>divise</b> la puissance par la surface : ' + m(QI + ' = \\dfrac{' + QP + '}{' + QS + '}') + '.' }
        ],
        solution: steps([
          'Rayon : ' + m(Qr + ' = \\dfrac{' + Qd + '}{2} = ' + val(d / 2, 'mm') + ' = ' + T(g.r, 4) + '\\ \\mathrm{m}') + '.',
          'Aire de la tache : ' + m(QS + ' = \\pi ' + Qr + '^2 = \\pi \\times (' + T(g.r, 4) + ')^2 = ' + T(g.S) + '\\ \\mathrm{m^2}') + '.',
          m(QI + ' = \\dfrac{' + QP + '}{' + QS + '}') + ', soit ' + m(QI + ' = \\dfrac{' + T(Pw, 4) + '}{' + T(g.S) + '} = ' + T(I) + '\\ ' + IRR) + '.'
        ])
      };
    }
    var IRR_SRC = [
      { n: 'Un laser d’ophtalmologie', P: [100, 'W'], d: 2 }, { n: 'Un laser de découpe', P: [2, 'kW'], d: 0.5 },
      { n: 'Un laser de soudure', P: [500, 'W'], d: 1 }, { n: 'Un laser de gravure', P: [40, 'W'], d: 3 },
      { n: 'Un laser de chirurgie', P: [15, 'W'], d: 1.5 }
    ];
    var PANNEAU_DIM = [[620, 535], [1200, 540], [1000, 670], [1650, 990], [1755, 1038]];
    function puissance() {
      if (rng() < 0.4) {
        // puissance lumineuse reçue par un panneau rectangulaire
        var dim = pick(PANNEAU_DIM), Ir = pick([600, 800, 1000]), S = dim[0] * dim[1] * 1e-6, Pl = Ir * S;
        return {
          type: 'Puissance lumineuse reçue', ref: 'c-panneau', ask: ask('la puissance lumineuse reçue', 'watts (W)'), unit: 'W', answer: Pl,
          html: '<p>Un panneau photovoltaïque rectangulaire mesure ' + m(val(dim[0], 'mm') + '\\times ' + val(dim[1], 'mm')) + '. Il reçoit un éclairement d’irradiance ' + m(QI + ' = ' + T(Ir, 4) + '\\ ' + IRR) + '.</p><p>Calcule la puissance lumineuse ' + m(QPlum) + ' reçue par le panneau.</p>',
          traps: [
            { value: Ir * dim[0] * dim[1], msg: 'Les dimensions doivent être en <b>mètres</b> : la surface est alors en m².' },
            { value: Ir / S, msg: 'On <b>multiplie</b> l’irradiance par la surface : ' + m(QPlum + ' = ' + QI + ' \\times ' + QS) + '.' }
          ],
          solution: steps([
            'Surface : ' + m(QS + ' = ' + T(dim[0] / 1000, 4) + ' \\times ' + T(dim[1] / 1000, 4) + ' = ' + T(S, 4) + '\\ \\mathrm{m^2}') + '.',
            'De ' + m(QI + ' = \\dfrac{' + QPlum + '}{' + QS + '}') + ' on tire ' + m(QPlum + ' = ' + QI + ' \\times ' + QS) + ', soit ' + m(QPlum + ' = ' + T(Ir, 4) + ' \\times ' + T(S, 4) + ' = ' + val(Pl, 'W', 3)) + '.'
          ])
        };
      }
      var s = pick(IRR_SRC), g = disque(s.d), Ishown = C.roundSig(s.P[0] * UNIT[s.P[1]] / g.S, 3), Pw = Ishown * g.S;
      return {
        type: 'Puissance d’un laser', ref: 'c-irradiance', ask: ask('la puissance P', 'watts (W)'), unit: 'W', answer: Pw,
        html: '<p>' + s.n + ' émet un faisceau circulaire de diamètre ' + qty(Qd, s.d, 'mm') + ' et d’irradiance ' + m(QI + ' = ' + T(Ishown) + '\\ ' + IRR) + '.</p><p>Calcule la puissance lumineuse ' + m(QP) + ' du laser.</p>',
        traps: [
          { value: Ishown * Math.PI * Math.pow(s.d * 1e-3, 2), msg: 'L’aire du disque se calcule avec le <b>rayon</b>, moitié du diamètre.' },
          { value: Ishown * Math.PI * Math.pow(s.d / 2, 2), msg: 'Le rayon doit être en <b>mètres</b>.' },
          { value: Ishown / g.S, msg: 'On <b>multiplie</b> l’irradiance par la surface : ' + m(QP + ' = ' + QI + ' \\times ' + QS) + '.' }
        ],
        solution: steps([
          'Aire : ' + m(QS + ' = \\pi ' + Qr + '^2 = \\pi \\times (' + T(g.r, 4) + ')^2 = ' + T(g.S) + '\\ \\mathrm{m^2}') + '.',
          m(QP + ' = ' + QI + ' \\times ' + QS) + ', soit ' + m(QP + ' = ' + T(Ishown) + ' \\times ' + T(g.S) + ' = ' + val(Pw, 'W', 3)) + '.'
        ])
      };
    }
    var TIRS = [
      { n: 'Un laser de chirurgie de puissance', P: [10, 'mW'], t: [20, 's'], cible: 'la peau du patient' },
      { n: 'Un pointeur laser de puissance', P: [200, 'mW'], t: [2, 's'], cible: 'le tableau' },
      { n: 'Un laser de dermatologie de puissance', P: [2, 'W'], t: [0.5, 's'], cible: 'la peau' },
      { n: 'Un laser de soudure de puissance', P: [500, 'W'], t: [3, 's'], cible: 'la pièce' },
      { n: 'Un laser de travaux pratiques de puissance', P: [5, 'mW'], t: [30, 's'], cible: 'l’écran' },
      { n: 'Un laser d’épilation de puissance', P: [40, 'W'], t: [0.25, 's'], cible: 'la peau' },
      { n: 'Un laser de gravure de puissance', P: [40, 'W'], t: [12, 's'], cible: 'la plaque de bois' }
    ];
    function energie() {
      var s = pick(TIRS), Pw = s.P[0] * UNIT[s.P[1]], dt = s.t[0], E = Pw * dt;
      return {
        type: 'Énergie déposée', ref: 'c-energie', ask: ask('l’énergie E', 'joules (J)'), unit: 'J', answer: E,
        html: '<p>' + s.n + ' ' + qty(QP, s.P[0], s.P[1]) + ' pointe ' + s.cible + ' pendant ' + qty(Qt, dt, 's') + '.</p><p>Calcule l’énergie ' + m(QE) + ' déposée sur ' + s.cible + '.</p>',
        traps: [
          s.P[1] === 'mW' ? { value: s.P[0] * dt, msg: 'La puissance doit être en <b>watts</b> pour obtenir des joules.' } : null,
          { value: Pw / dt, msg: 'On <b>multiplie</b> la puissance par la durée : ' + m(QE + ' = ' + QP + ' \\times ' + Qt) + '.' }
        ].filter(Boolean),
        solution: steps([
          s.P[1] === 'mW' ? 'On convertit : ' + m(QP + ' = ' + val(s.P[0], 'mW') + ' = ' + T(Pw, 4) + '\\ \\mathrm{W}') + '.' : null,
          m(QE + ' = ' + QP + ' \\times ' + Qt) + ', soit ' + m(QE + ' = ' + T(Pw, 4) + ' \\times ' + T(dt, 4) + ' = ' + val(E, 'J', 4)) + '.'
        ])
      };
    }
    var PANNEAUX = [
      { L: 620, l: 535, U: 20, I: 3.0, n: 'fixé sur le pont d’un bateau' }, { L: 1200, l: 540, U: 18, I: 5.5, n: 'posé sur le toit d’un camping-car' },
      { L: 1000, l: 670, U: 18, I: 5.0, n: 'installé sur un abri de jardin' }, { L: 1650, l: 990, U: 31, I: 8.4, n: 'posé sur le toit d’une maison' },
      { L: 1755, l: 1038, U: 34, I: 11.2, n: 'installé dans une centrale solaire' }, { L: 540, l: 350, U: 18, I: 1.1, n: 'alimentant une borne de parking' }
    ];
    function rendement() {
      var p = pick(PANNEAUX), Ir = 1000, S = p.L * p.l * 1e-6, Pel = p.U * p.I, Pl = Ir * S, eta = Pel / Pl * 100;
      return {
        type: 'Rendement d’un panneau', ref: 'c-panneau', ask: ask('le rendement η', 'pourcentage (%)'), unit: '%', answer: eta,
        html: '<p>Un panneau photovoltaïque ' + p.n + ' mesure ' + m(val(p.L, 'mm') + '\\times ' + val(p.l, 'mm')) + '. Sous un éclairement de ' + m(T(Ir, 4) + '\\ ' + IRR) + ', il délivre un courant ' + qty('\\QI', p.I, 'A', 3) + ' sous la tension ' + qty('\\Qu', p.U, 'V') + '.</p><p>Calcule le rendement ' + m(Qeta) + ' du panneau.</p>',
        traps: [
          { value: Pl / Pel * 100, msg: 'Le rendement est inférieur à 100 % : ' + m(Qeta + ' = \\dfrac{' + QPel + '}{' + QPlum + '}') + ', la puissance utile au numérateur.' },
          { value: Pel / Pl, msg: 'Exprime le rendement en <b>%</b> : multiplie par 100.' },
          { value: Pel / (Ir * p.L * p.l) * 100, msg: 'Les dimensions doivent être en <b>mètres</b> pour une surface en m².' }
        ],
        solution: steps([
          'Puissance électrique : ' + m(QPel + ' = ' + '\\Qu \\times \\QI = ' + T(p.U, 4) + ' \\times ' + T(p.I, 3) + ' = ' + val(Pel, 'W', 4)) + '.',
          'Puissance lumineuse reçue : ' + m(QPlum + ' = ' + QI + ' \\times ' + QS + ' = ' + T(Ir, 4) + ' \\times ' + T(p.L / 1000, 4) + ' \\times ' + T(p.l / 1000, 4) + ' = ' + val(Pl, 'W', 4)) + '.',
          m(Qeta + ' = \\dfrac{' + QPel + '}{' + QPlum + '}') + ', soit ' + m(Qeta + ' = \\dfrac{' + T(Pel, 4) + '}{' + T(Pl, 4) + '} = ' + T(eta / 100, 3) + ' = ' + T(eta, 3) + '\\ \\%') + '.'
        ])
      };
    }

    /* ---------- III. caractéristiques du laser, risques ---------- */
    function laserQ() {
      var variant = pick(['carac', 'carac', 'danger', 'etiquette', 'groupes']);
      if (variant === 'carac') {
        return mcq({ type: 'Lumière laser', ref: 'c-laser', html: '<p>Quelles sont les deux principales caractéristiques de la lumière émise par un laser ?</p>', solution: '<p>Elle est <b>pratiquement monochromatique</b> (une seule longueur d’onde) et le faisceau est <b>directif</b> : il concentre une grande quantité d’énergie sur une petite surface.</p>' },
          'Monochromatique et directive', [
            { html: 'Polychromatique et directive', why: 'Un laser émet une <b>seule</b> longueur d’onde.' },
            { html: 'Monochromatique et émise dans toutes les directions', why: 'Le faisceau laser est <b>directif</b> : il diverge très peu.' },
            { html: 'Spectre continu, comme le Soleil', why: 'C’est le spectre d’un solide chaud, pas celui d’un laser.' }
          ]);
      }
      if (variant === 'danger') {
        return mcq({ type: 'Danger d’un laser', ref: 'c-risques', html: '<p>Un pointeur laser de seulement 5 mW est plus dangereux pour l’œil qu’une lampe de bureau de 5 W. Pourquoi ?</p>', solution: '<p>Le faisceau est directif : sa puissance arrive sur une très petite surface, donc son <b>irradiance</b> ' + m(QI + ' = \\dfrac{' + QP + '}{' + QS + '}') + ' est très grande.</p>' },
          'Sa puissance est concentrée sur une très petite surface : son irradiance est très grande.', [
            { html: 'Sa lumière est polychromatique.', why: 'La lumière laser est pratiquement <b>monochromatique</b>.' },
            { html: 'Sa puissance est plus grande que celle de la lampe.', why: '5 mW, c’est 1 000 fois <b>moins</b> que 5 W : c’est la surface qui change tout.' },
            { html: 'Il émet toujours des rayons X.', why: 'Un pointeur émet dans le visible (ou l’IR proche), pas des rayons X.' }
          ]);
      }
      if (variant === 'etiquette') {
        return mcq({ type: 'Réglementation des lasers', ref: 'c-laser', html: '<p>Que doit obligatoirement porter un appareil à laser ?</p>', solution: '<p>Une <b>étiquette</b> présentant ses principales caractéristiques (puissance, longueur d’onde) et sa <b>classe</b> de danger.</p>' },
          'Une étiquette indiquant ses caractéristiques et sa classe', [
            { html: 'Le spectre de raies de son gaz', why: 'Ce n’est pas une obligation réglementaire.' },
            { html: 'Sa température en kelvins', why: 'La loi de Wien concerne les solides chauds, pas les lasers.' },
            { html: 'Rien : tous les lasers sont sans danger', why: 'Les lasers sont classés selon leur dangerosité : certains brûlent la peau.' }
          ]);
      }
      return mcq({ type: 'Risques des sources lumineuses', ref: 'c-risques', html: '<p>Les rayonnements optiques (UV, visible, IR) sont classés en 4 groupes de dangerosité. De quoi dépend leur danger pour les yeux et la peau ?</p>', solution: '<p>De leur <b>longueur d’onde</b> (les UV et les IR sont invisibles et le réflexe de fermer les yeux ne joue pas) et de leur <b>irradiance</b>.</p>' },
        'De leur longueur d’onde et de leur irradiance', [
          { html: 'Seulement de leur couleur', why: 'Les UV et les IR sont invisibles et pourtant dangereux ; l’irradiance compte aussi.' },
          { html: 'Seulement de la puissance de la source', why: 'Une même puissance concentrée sur une petite surface est bien plus dangereuse : c’est l’<b>irradiance</b>.' },
          { html: 'De la célérité de la lumière', why: 'Toutes les ondes électromagnétiques ont la même célérité dans l’air.' }
        ]);
    }

    /* ---------- tirage ---------- */
    var RAW = {
      frequence: frequence, longueur: longueur, domaine: domaineQ, wienLambda: wienLambda, wienT: wienT, wienCompare: wienCompare,
      spectre: spectre, irradiance: irradiance, puissance: puissance, energie: energie, rendement: rendement, laser: laserQ
    };
    /** Un piège à moins de 3 % de la bonne réponse se confondrait avec un arrondi : on l'écarte. */
    function tag(kind, o) {
      o.kind = kind;
      if (o.traps) o.traps = o.traps.filter(function (t) { return isFinite(t.value) && Math.abs(t.value - o.answer) > 0.03 * Math.abs(o.answer) + (o.tol || 0); });
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { frequence: 3, longueur: 3, domaine: 2, wienLambda: 3, wienT: 2, wienCompare: 1, spectre: 2, irradiance: 3, puissance: 2, energie: 2, rendement: 2, laser: 2 };
    var last = null;
    /** Question d'entraînement : tirage pondéré, jamais deux fois le même type de suite. */
    function training() {
      var keys = Object.keys(WEIGHTS).filter(function (k) { return k !== last; });
      var total = keys.reduce(function (s, k) { return s + WEIGHTS[k]; }, 0), r = rng() * total, choice = keys[0];
      for (var i = 0; i < keys.length; i++) { r -= WEIGHTS[keys[i]]; if (r < 0) { choice = keys[i]; break; } }
      last = choice;
      return KINDS[choice]();
    }
    /** Copie d'évaluation : EXAM_QUESTIONS questions, 20 points, une par grande notion. */
    function exam() {
      function pts(kind, p) { var o = KINDS[kind](); o.points = p; return o; }
      return [
        pts(pick(['frequence', 'longueur']), 3), pts('domaine', 2), pts(pick(['wienLambda', 'wienT']), 3), pts(pick(['spectre', 'wienCompare']), 2),
        pts('irradiance', 3), pts(pick(['energie', 'puissance']), 2), pts('rendement', 3), pts('laser', 2)
      ];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return {
    make: make, EXAM_QUESTIONS: EXAM_QUESTIONS, FIG: FIG,
    CEL: CEL, B_WIEN: B_WIEN, VIS: VIS, DOMAINES: DOMAINES, domaine: domaine, couleur: couleur, wlRGB: wlRGB,
    planck: planck, planckNorm: planckNorm, lmaxNm: lmaxNm, RAIES_COURS: RAIES_COURS, FLUO: FLUO, HALOGENE: HALOGENE, LED: LED
  };
});
