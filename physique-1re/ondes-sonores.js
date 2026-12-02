/* ==========================================================================
   Banque de questions — Physique-chimie 1re STI2D, chapitre 11 « Ondes sonores ».
   Cours : I. les ondes sonores (onde mécanique longitudinale, célérité selon le milieu), II. intensité
   sonore I = P / S et niveau sonore L = 10 × log(I / I0), III. l'oreille humaine (20 Hz – 20 kHz,
   infrasons, ultrasons, presbyacousie, dangers : 75, 85 et 120 dB), IV. réflexion, transmission et
   absorption (écho : d = c × Δt / 2). Fiche d'exercices : chauve-souris, enceinte, source de 10⁻⁵ W,
   enregistrements de deux instruments, échographie d'un rein.

   Chaque générateur renvoie :
   - saisie numérique : { type, ask, html, answer, unit, traps: [{ value, msg }], solution, ref, tol? }
   - QCM (mcq)        : { type, ask, html, choices: [{ html, why }], answer (indice), solution, ref }
   Les figures SVG du chapitre (FIG) se construisent ici : la page les place dans <figure data-fig>, les
   tests relisent leurs graduations et leurs tracés.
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
  /** Nombre à la française pour le texte d'une figure (espace fine, virgule, signe moins). */
  function fr(x, sig) { return C.fmtNum(x, sig || 3).replace('-', '−'); }

  /* ---------- grandeurs colorées (macros de assets/app.js) ---------- */
  var QIs = '\\QIs', QIo = '\\QIo', QLs = '\\QLs', QS = '\\QS', Qr = '\\Qr', QP = '\\QP';
  var Qd = '\\Qdist', Qc = '\\Qcel', Qt = '\\Qt', Qf = '\\Qf', QTp = '\\QTp', Ql = '\\Qlambda';
  var I0 = 1e-12;
  function u(x, unit, sig) { return T(x, sig || 3) + '\\ \\mathrm{' + unit + '}'; }
  var WM2 = 'W/m^2';
  function lg(x) { return Math.log(x) / Math.LN10; }
  function level(I) { return 10 * lg(I / I0); }

  var EXAM_QUESTIONS = 8;

  /* ======================================================================
     FIGURES (SVG). Largeur 460 : sur un iPhone SE, les graduations restent au-dessus de 9 px.
     ====================================================================== */
  function svg(w, h, cls, label, body) {
    return '<svg class="fig chrono ' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.style ? ' style="' + o.style + '"' : '') + '>' + s + '</text>';
  }
  function r1(x) { return Math.round(x * 10) / 10; }
  /** Flèche (tracé + pointe) de (x1, y1) vers (x2, y2), dans un groupe coloré par --c. */
  function arrowPath(x1, y1, x2, y2, both) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 9;
    function head(x, y, ang) {
      return '<path class="hd" d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(x - s * Math.cos(ang - 0.42)) + ' ' + r1(y - s * Math.sin(ang - 0.42)) +
        ' L' + r1(x - s * Math.cos(ang + 0.42)) + ' ' + r1(y - s * Math.sin(ang + 0.42)) + ' Z"/>';
    }
    return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '"/>' + head(x2, y2, a) + (both ? head(x1, y1, a + Math.PI) : '');
  }

  /**
   * Série de Fourier (N harmoniques [amplitude, phase]) d'un motif périodique donné par des points [phase 0–1, valeur],
   * reliés par des segments : on lisse ainsi un tracé relevé sur le document.
   */
  function fourier(kp, N) {
    var M = 512, ys = [], mean = 0, i, k;
    for (i = 0; i < M; i++) {
      var x = i / M, j = 0;
      while (j < kp.length - 2 && kp[j + 1][0] <= x) j++;
      var a = kp[j], b = kp[j + 1], y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      ys.push(y); mean += y / M;
    }
    var h = [];
    for (k = 1; k <= N; k++) {
      var sa = 0, sb = 0;
      for (i = 0; i < M; i++) { var th = 2 * Math.PI * k * i / M; sa += (ys[i] - mean) * Math.sin(th); sb += (ys[i] - mean) * Math.cos(th); }
      sa *= 2 / M; sb *= 2 / M;
      h.push([Math.sqrt(sa * sa + sb * sb), Math.atan2(sb, sa)]);
    }
    h.dc = mean; // valeur moyenne gardée : les extrêmes du tracé restent ceux relevés
    return h;
  }
  /**
   * Formes de signaux sonores : harmoniques [amplitude, phase]. « pur » = diapason (sinusoïde). Les deux instruments
   * reprennent les tracés de l'exercice 4 (relevés sur la fiche, une période à partir de t = 0) : enregistrement 1, petite
   * bosse avant un pic pointu, bosse en descendant, creux profond ; enregistrement 2, épaulement en montant, pic, creux.
   */
  var SHAPES = {
    pur: [[1, 0]],
    doux: [[1, 0], [0.18, 1.1]],
    instr1: fourier([[0, 1200], [0.08, 1700], [0.17, 2100], [0.25, 1600], [0.3, 2200], [0.37, 3500], [0.45, 1500], [0.51, 0],
      [0.55, -1000], [0.6, -900], [0.66, -1400], [0.84, -3900], [0.92, -2000], [1, 1200]], 15),
    instr2: fourier([[0, -2700], [0.1, -1500], [0.18, 0], [0.28, 800], [0.38, 1100], [0.48, 1300], [0.58, 2100], [0.7, 2700],
      [0.78, 1800], [0.86, 0], [0.93, -2000], [1, -2700]], 15)
  };
  function rawShape(h, x) { var s = h.dc || 0; for (var i = 0; i < h.length; i++) s += h[i][0] * Math.sin((i + 1) * x + h[i][1]); return s; }
  /** Signal u(t) de période T (ms), de valeur maximale A (mV) : le maximum vaut exactement A. */
  function signal(shape, Tms, A, t0) {
    var h = SHAPES[shape] || SHAPES.pur, mx = 0;
    for (var i = 0; i < 2000; i++) mx = Math.max(mx, rawShape(h, 2 * Math.PI * i / 2000));
    return function (t) { return A * rawShape(h, 2 * Math.PI * (t - (t0 || 0)) / Tms) / mx; };
  }

  /**
   * Enregistrement u(t) : quadrillage 1 ms × 1 000 mV, graduations tous les 2 ms et tous les ystep mV.
   * o : { T (ms), A (mV), shape, tmax (ms), ymax (mV), ystep, t0, label, title }
   */
  function oscillo(o) {
    var W = 460, H = 250, x0 = 70, x1 = 432, yT = 34, yB = 228, tmax = o.tmax || 12, ymax = o.ymax || 4000, ystep = o.ystep || 2000;
    function X(t) { return x0 + (t / tmax) * (x1 - x0); }
    function Y(v) { return (yT + yB) / 2 - v / ymax * (yB - yT) / 2; }
    var g = '', i;
    var grid = '';
    for (i = 0; i <= tmax; i++) grid += 'M' + r1(X(i)) + ' ' + yT + ' V' + yB + ' ';
    for (var v = -ymax; v <= ymax + 1e-9; v += 1000) grid += 'M' + x0 + ' ' + r1(Y(v)) + ' H' + r1(X(tmax)) + ' ';
    g += '<path class="g2" d="' + grid + '"/>';
    // axes et flèches
    g += '<path class="axis" d="M' + x0 + ' ' + Y(0) + ' H' + (x1 + 16) + ' M' + x0 + ' ' + (yB + 4) + ' V' + (yT - 18) + '"/>';
    g += '<path class="axis hd" d="M' + (x1 + 22) + ' ' + Y(0) + ' l-9 -4.5 v9 Z M' + x0 + ' ' + (yT - 24) + ' l-4.5 9 h9 Z"/>';
    // graduations
    for (i = 2; i <= tmax - 1e-9; i += 2) g += txt(X(i), Y(0) + 19, String(i), { cls: 'tk', anchor: 'middle' });
    for (v = -ymax; v <= ymax + 1e-9; v += ystep) {
      if (Math.abs(v) > ymax - 1) continue;
      g += txt(x0 - 7, Y(v) + 4.5, fr(v, 4), { cls: 'tk', anchor: 'end' });
    }
    g += txt(x0 + 9, yT - 8, 'u (mV)', { cls: 'ax' }) + txt(W - 4, Y(0) - 9, 't (ms)', { cls: 'ax', anchor: 'end' });
    // signal
    var f = signal(o.shape, o.T, o.A, o.t0), d = '';
    for (i = 0; i <= 480; i++) { var t = tmax * 0.94 * i / 480; d += (i ? ' L' : 'M') + r1(X(t)) + ' ' + r1(Y(f(t))); }
    g += '<g class="sig" style="--c: var(--q-onde)"><path d="' + d + '"/></g>';
    if (o.title) g += txt(W - 6, yB + 18, o.title, { cls: 'cap', anchor: 'end' });
    return svg(W, H + (o.title ? 6 : 0), 'osc-rec', o.label || ('Enregistrement de la tension u en millivolts en fonction du temps t en millisecondes, sur ' + tmax + ' ms'), g);
  }

  /** Onde sonore longitudinale : tranches d'air resserrées (compressions) ou écartées (dilatations). */
  function longitudinale() {
    var W = 460, H = 214, g = '', n = 46, x0 = 22, x1 = 438, dx = (x1 - x0) / (n - 1), k = 2 * Math.PI / 220;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * dx, xs = x + 10 * Math.sin(k * (x - x0));
      g += '<path class="axis" d="M' + r1(xs) + ' 50 V100"/>';
    }
    // décalage 10 sin(k x) : tranches resserrées en x0 + λ/2 (compression), écartées en x0 + λ (dilatation)
    var xc = x0 + 110, xd = x0 + 220;
    g += '<path class="gd" d="M' + (xc - 26) + ' 110 q0 10 26 10 q26 0 26 -10 M' + (xd - 26) + ' 110 q0 10 26 10 q26 0 26 -10"/>';
    g += txt(xc, 146, 'compression', { cls: 'lab', anchor: 'middle' }) + txt(xd, 146, 'dilatation', { cls: 'lab', anchor: 'middle' });
    g += '<g class="dim" style="--c: var(--q-onde)">' + arrowPath(250, 34, 432, 34) + '</g>';
    g += txt(436, 20, 'direction de propagation', { cls: 'cap', anchor: 'end' });
    g += '<g class="dim" style="--c: var(--q-sigB)">' + arrowPath(24, 192, 84, 192, true) + '</g>';
    g += txt(94, 198, 'vibration des tranches d’air', { cls: 'cap' });
    return svg(W, H, 'longi', 'Onde sonore longitudinale : une suite de tranches d’air, tantôt resserrées (compressions), tantôt écartées (dilatations) ; elles vibrent dans la même direction que la propagation', g);
  }

  /** Principe de l'écho : aller (d) puis retour (d) en Δt. o : { from, to } (noms de l'émetteur et de l'obstacle). */
  function allerRetour(o) {
    o = o || {};
    // 400 de large (et non 460) : dans une solution sur iPhone SE, le schéma ne fait que 240 px et ses textes restent ≥ 9 px
    var W = 400, H = 196, g = '', xa = 92, xb = 330;
    g += '<rect class="box-em" x="18" y="56" width="66" height="60" rx="8"/>';
    g += txt(8, 40, o.from || 'émetteur-', { cls: 'cap' });
    if (!o.from) g += txt(8, 136, 'récepteur', { cls: 'cap' });
    g += '<rect class="wall" x="' + (xb + 6) + '" y="44" width="16" height="84" rx="3"/>';
    g += txt(xb + 14, 30, o.to || 'obstacle', { cls: 'cap', anchor: 'middle' });
    g += '<g class="dim" style="--c: var(--q-onde)">' + arrowPath(xa, 70, xb, 70) + '</g>' + txt((xa + xb) / 2, 60, 'aller', { cls: 'lab', anchor: 'middle', style: 'fill: var(--q-onde)' });
    g += '<g class="dim" style="--c: var(--q-sigB)">' + arrowPath(xb, 104, xa, 104) + '</g>' + txt((xa + xb) / 2, 124, 'retour (écho)', { cls: 'lab', anchor: 'middle', style: 'fill: var(--q-sigB)' });
    g += '<path class="gd" d="M' + xa + ' 140 V172 M' + xb + ' 140 V172"/>';
    g += '<g class="dim" style="--c: var(--q-dist)">' + arrowPath(xa, 162, xb, 162, true) + txt((xa + xb) / 2, 186, 'd', { anchor: 'middle', style: 'font-style: italic' }) + '</g>';
    return svg(W, H, 'echo-ar', 'Principe de l’écho : l’onde va de ' + (o.from || 'l’émetteur') + ' jusqu’à ' + (o.to || 'l’obstacle') + ' (distance d), s’y réfléchit et revient : elle parcourt 2d pendant la durée Δt', g);
  }

  /**
   * Échographie d'un rein (exercice 5) : schéma (peau A, faces B et C du rein, épaisseur d) et enregistrement
   * des échos ; une division (5 sous-divisions) = 50 µs. Échos : A à 0, B à 1 div, C à 1,6 div.
   */
  var ECHO = { div: 50, A: 0, B: 1, C: 1.6 };
  function echographie() {
    var W = 460, H = 330, g = '', x0 = 96, pxDiv = 150;
    function X(div) { return x0 + div * pxDiv; }
    // corps (tissus) et rein
    g += '<rect class="tissu" x="' + x0 + '" y="20" width="' + (W - x0 - 10) + '" height="118"/>';
    g += '<ellipse class="rein" cx="' + r1((X(ECHO.B) + X(ECHO.C)) / 2) + '" cy="79" rx="' + r1((X(ECHO.C) - X(ECHO.B)) / 2) + '" ry="52"/>';
    g += '<path class="gd" d="M' + (x0 - 70) + ' 79 H' + (W - 12) + '"/>';
    g += '<path class="peau" d="M' + x0 + ' 20 V138"/>';
    // sonde et gel
    g += '<rect class="sonde" x="' + (x0 - 62) + '" y="70" width="54" height="18" rx="3"/><path class="gel" d="M' + (x0 - 8) + ' 64 q8 15 0 30 Z"/>';
    g += txt(x0 - 35, 112, 'sonde', { cls: 'cap', anchor: 'middle' });
    [['A', ECHO.A, 6], ['B', ECHO.B, -6], ['C', ECHO.C, 6]].forEach(function (p) {
      g += txt(X(p[1]) + p[2], 72, p[0], { cls: 'lab', anchor: p[2] > 0 ? 'start' : 'end' });
    });
    g += '<g class="dim" style="--c: var(--q-dist)">' + arrowPath(X(ECHO.B) + 2, 104, X(ECHO.C) - 2, 104, true) + txt((X(ECHO.B) + X(ECHO.C)) / 2, 124, 'd', { anchor: 'middle', style: 'font-style: italic' }) + '</g>';
    g += txt(X(ECHO.C) + 58, 40, 'rein', { cls: 'cap', anchor: 'middle' });
    // enregistrement des échos
    var yb = 250, d = '';
    function pk(t, c, h, wdt) { return h * Math.exp(-Math.pow((t - c) / wdt, 2)); }
    for (var i = 0; i <= 400; i++) {
      var t = -0.05 + 2.2 * i / 400;
      var y = pk(t, 0.02, 62, 0.03) + pk(t, ECHO.B, 34, 0.03) + pk(t, ECHO.C, 26, 0.03) + (t > 0.02 ? 0 : 0);
      d += (i ? ' L' : 'M') + r1(X(t)) + ' ' + r1(yb - y);
    }
    g += '<g class="sig" style="--c: var(--q-onde)"><path d="' + d + '"/></g>';
    g += txt(X(ECHO.A) + 10, 184, 'écho issu de A', { cls: 'cap' });
    g += txt(X(ECHO.B) - 6, 206, 'de B', { cls: 'cap', anchor: 'end' }) + txt(X(ECHO.C) + 8, 214, 'de C', { cls: 'cap' });
    // règle : 1 div = 5 sous-divisions
    var yr = 266, tk = 'M' + X(0) + ' ' + yr + ' H' + X(2.2);
    for (var s = 0; s <= 11; s++) tk += ' M' + r1(X(s / 5)) + ' ' + yr + ' v' + (s % 5 ? 6 : 12);
    g += '<path class="axis" d="' + tk + '"/>';
    g += '<g class="mk">' + arrowPath(X(0), 296, X(1), 296, true) + '</g>' + txt(X(0.5), 318, '1 div', { cls: 'lab', anchor: 'middle' });
    return svg(W, H, 'echo-rein', 'Échographie d’un rein : la sonde posée sur la peau (A) reçoit trois échos, issus de la peau A, de la face avant B et de la face arrière C du rein, d’épaisseur d. Sur l’enregistrement, l’écho de B arrive 1 division après celui de A, l’écho de C 1,6 division après ; une division (5 sous-divisions) correspond à 50 microsecondes', g);
  }

  /** Domaines de fréquences (échelle logarithmique, de 0,1 Hz à 10 MHz). */
  var FMIN = 0.1, FMAX = 1e7;
  function freqX(f) { return 20 + (lg(f) - lg(FMIN)) / (lg(FMAX) - lg(FMIN)) * 420; }
  function frequences() {
    var W = 460, H = 176, g = '', yb = 74, hb = 34;
    g += '<rect class="zone infra" x="20" y="' + yb + '" width="' + r1(freqX(20) - 20) + '" height="' + hb + '"/>';
    g += '<rect class="zone audible" x="' + r1(freqX(20)) + '" y="' + yb + '" width="' + r1(freqX(2e4) - freqX(20)) + '" height="' + hb + '"/>';
    g += '<rect class="zone ultra" x="' + r1(freqX(2e4)) + '" y="' + yb + '" width="' + r1(440 - freqX(2e4)) + '" height="' + hb + '"/>';
    g += txt((20 + freqX(20)) / 2, yb + 23, 'infrasons', { cls: 'lab', anchor: 'middle' });
    g += txt((freqX(20) + freqX(2e4)) / 2, yb + 23, 'sons audibles', { cls: 'lab', anchor: 'middle' });
    g += txt((freqX(2e4) + 440) / 2, yb + 23, 'ultrasons', { cls: 'lab', anchor: 'middle' });
    g += '<path class="axis" d="M' + r1(freqX(20)) + ' ' + (yb - 6) + ' V' + (yb + hb + 10) + ' M' + r1(freqX(2e4)) + ' ' + (yb - 6) + ' V' + (yb + hb + 10) + '"/>';
    g += txt(freqX(20), yb + hb + 28, '20 Hz', { cls: 'tk', anchor: 'middle' }) + txt(freqX(2e4), yb + hb + 28, '20 kHz', { cls: 'tk', anchor: 'middle' });
    g += txt(22, yb + hb + 28, '0,1 Hz', { cls: 'tk' }) + txt(438, yb + hb + 28, '10 MHz', { cls: 'tk', anchor: 'end' });
    g += txt((20 + freqX(20)) / 2, 34, 'séisme,', { cls: 'cap', anchor: 'middle' }) + txt((20 + freqX(20)) / 2, 54, 'éléphant', { cls: 'cap', anchor: 'middle' });
    g += txt((freqX(20) + freqX(2e4)) / 2, 34, 'voix,', { cls: 'cap', anchor: 'middle' }) + txt((freqX(20) + freqX(2e4)) / 2, 54, 'musique', { cls: 'cap', anchor: 'middle' });
    g += txt((freqX(2e4) + 440) / 2, 34, 'chauve-souris,', { cls: 'cap', anchor: 'middle' }) + txt((freqX(2e4) + 440) / 2, 54, 'échographie', { cls: 'cap', anchor: 'middle' });
    g += txt(230, 168, 'fréquence f (échelle logarithmique)', { cls: 'ax', anchor: 'middle' });
    return svg(W, H, 'freq', 'Domaines de fréquences des ondes sonores : infrasons en dessous de 20 Hz (séisme, éléphant), sons audibles de 20 Hz à 20 kHz (voix, musique), ultrasons au-dessus de 20 kHz (chauve-souris, échographie)', g);
  }

  /** Échelle des niveaux sonores (0 à 140 dB) et seuils du cours : 75 dB pénible, 85 dB dangereux, 120 dB douleur. */
  var REPERES = [[0, 'seuil d’audibilité'], [30, 'chuchotement'], [60, 'conversation'], [90, 'tondeuse à gazon'], [105, 'concert'], [130, 'avion au décollage']];
  var ZONES = [[0, 75, 'sans gêne', 'z-ok'], [75, 85, 'pénible', 'z-mid'], [85, 120, 'dangereux', 'z-bad'], [120, 140, 'douleur', 'z-pain']];
  function levelY(L) { return 404 - L * 2.6; }
  function echelle() {
    var W = 460, H = 420, g = '', xb = 62, wb = 26;
    ZONES.forEach(function (z) {
      g += '<rect class="zone ' + z[3] + '" x="' + xb + '" y="' + r1(levelY(z[1])) + '" width="' + wb + '" height="' + r1(levelY(z[0]) - levelY(z[1])) + '"/>';
      g += '<rect class="zone ' + z[3] + ' soft" x="340" y="' + r1(levelY(z[1])) + '" width="116" height="' + r1(levelY(z[0]) - levelY(z[1])) + '"/>';
      g += txt(398, (levelY(z[0]) + levelY(z[1])) / 2 + 5, z[2], { cls: 'lab', anchor: 'middle' });
    });
    for (var L = 0; L <= 140; L += 20) g += '<path class="axis" d="M' + (xb - 6) + ' ' + r1(levelY(L)) + ' h6"/>' + txt(xb - 10, levelY(L) + 5, String(L), { cls: 'tk', anchor: 'end' });
    g += txt(4, 14, 'L (dB)', { cls: 'ax' });
    [75, 85, 120].forEach(function (s) { g += '<path class="gd" d="M' + (xb + wb) + ' ' + r1(levelY(s)) + ' H340"/>'; });
    REPERES.forEach(function (r) {
      g += '<path class="axis" d="M' + (xb + wb) + ' ' + r1(levelY(r[0])) + ' h10"/>' + txt(xb + wb + 16, levelY(r[0]) + 5, r[1] + ' · ' + r[0], { cls: 'cap' });
    });
    return svg(W, H, 'echelle', 'Échelle des niveaux sonores de 0 à 140 dB : sans gêne en dessous de 75 dB, pénible de 75 à 85 dB, dangereux de 85 à 120 dB, douloureux à partir de 120 dB. Repères : seuil d’audibilité 0 dB, chuchotement 30 dB, conversation 60 dB, tondeuse 90 dB, concert 105 dB, avion au décollage 130 dB', g);
  }

  /** Une paroi : une partie de l'énergie est réfléchie, une partie absorbée, une partie transmise. */
  function paroi() {
    var W = 460, H = 200, g = '', xw = 230, ww = 40;
    g += '<rect class="wall" x="' + xw + '" y="22" width="' + ww + '" height="156" rx="3"/>';
    g += txt(xw + ww / 2, 16, 'paroi', { cls: 'cap', anchor: 'middle' });
    g += '<g class="dim" style="--c: var(--q-onde)">' + arrowPath(26, 62, xw - 6, 62) + '</g>' + txt(26, 50, 'onde incidente', { cls: 'lab', style: 'fill: var(--q-onde)' });
    g += '<g class="dim" style="--c: var(--q-sigB)">' + arrowPath(xw - 6, 128, 26, 128) + '</g>' + txt(26, 152, 'onde réfléchie', { cls: 'lab', style: 'fill: var(--q-sigB)' }) + txt(26, 174, '(c’est l’écho)', { cls: 'cap' });
    g += '<g class="dim thin" style="--c: var(--q-onde)">' + arrowPath(xw + ww + 6, 62, 434, 62) + '</g>' + txt(434, 50, 'onde transmise', { cls: 'lab', anchor: 'end', style: 'fill: var(--q-onde)' });
    var zz = 'M' + (xw + 8) + ' 108';
    for (var i = 0; i < 6; i++) zz += ' l' + 4 + ' ' + (i % 2 ? 9 : -9);
    g += '<g class="sig" style="--c: var(--q-t)"><path d="' + zz + '"/></g>';
    g += txt(xw + ww + 12, 124, 'énergie absorbée', { cls: 'lab', style: 'fill: var(--q-t)' }) + txt(xw + ww + 12, 146, '(la paroi chauffe)', { cls: 'cap' });
    return svg(W, H, 'paroi-fig', 'Une onde sonore rencontre une paroi : une partie de son énergie est réfléchie (c’est l’écho), une partie est absorbée par la paroi, une partie est transmise de l’autre côté', g);
  }

  /** Enregistrements de l'exercice 4 (même note, deux instruments) et du nouvel exercice 5 (deux sons purs). */
  var REC = {
    rec1: { T: 1000 / 440, A: 3500, shape: 'instr1', tmax: 12, t0: 0, title: 'Enregistrement 1' },
    rec2: { T: 1000 / 440, A: 2700, shape: 'instr2', tmax: 12, t0: -0.25, title: 'Enregistrement 2' },
    sonA: { T: 2.5, A: 2000, shape: 'pur', tmax: 12, t0: 0, title: 'Son A' },
    sonB: { T: 1.25, A: 1000, shape: 'pur', tmax: 12, t0: 0, title: 'Son B' }
  };
  var FIG = {
    longitudinale: longitudinale,
    echo: function () { return allerRetour(); },
    chauvesouris: function () { return allerRetour({ from: 'chauve-souris', to: 'insecte' }); },
    echographie: echographie,
    frequences: frequences,
    echelle: echelle,
    paroi: paroi,
    oscillo: oscillo,
    signal: signal,
    rec: function (k) { return oscillo(REC[k]); }
  };

  /* ======================================================================
     QUESTIONS
     ====================================================================== */
  function make(rng) {
    rng = rng || Math.random;
    function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function mcq(o, right, wrongs) {
      var all = shuffle([{ html: right, ok: true }].concat(wrongs));
      o.choices = all.map(function (c) { return { html: c.html, why: c.why }; });
      o.answer = all.findIndex(function (c) { return c.ok; });
      o.ask = o.ask || 'Choisis la bonne réponse.';
      return o;
    }

    /* ---------- écho : d = c × Δt / 2 ---------- */
    // Δt et d dans l'unité de l'énoncé : k = facteur vers les unités SI (s, m)
    var ECHOS = [
      { n: 'Une chauve-souris émet un ultrason vers un insecte', obs: 'l’insecte', milieu: 'l’air', c: 340, dt: [3, 5, 6, 10, 15, 20], dtU: 'ms', kt: 1e-3, d: [0.5, 0.85, 1.7, 2.04, 3.4], dU: 'm', kd: 1 },
      { n: 'Le radar de recul d’une voiture émet un ultrason vers un mur', obs: 'le mur', milieu: 'l’air', c: 340, dt: [2, 3, 4, 5, 8], dtU: 'ms', kt: 1e-3, d: [0.34, 0.5, 0.68, 1.02, 1.36], dU: 'm', kd: 1 },
      { n: 'Le sonar d’un bateau émet un ultrason vers le fond marin', obs: 'le fond', milieu: 'l’eau', c: 1500, dt: [0.04, 0.08, 0.2, 0.3, 0.5], dtU: 's', kt: 1, d: [30, 45, 60, 150, 300], dU: 'm', kd: 1 },
      { n: 'Une sonde d’échographie émet un ultrason vers un organe', obs: 'l’organe', milieu: 'les tissus mous', c: 1540, dt: [26, 40, 65, 100, 130], dtU: '\\mu s', kt: 1e-6, d: [2, 3, 5, 7.7, 10], dU: 'cm', kd: 1e-2 }
    ];
    function echoDistance() {
      var e = pick(ECHOS), dt = pick(e.dt), dtSI = dt * e.kt, dSI = e.c * dtSI / 2, ans = C.roundSig(dSI / e.kd, 10);
      return {
        type: 'Distance par écho', ref: 'c-echo', ask: ask('la distance d', e.dU === 'cm' ? 'centimètres (cm)' : 'mètres (m)'), unit: e.dU, answer: ans,
        html: '<p>' + e.n + '. L’écho revient ' + m(Qt + ' = ' + u(dt, e.dtU)) + ' après l’émission. Dans ' + e.milieu + ', ' + m(Qc + ' = ' + u(e.c, 'm/s', 4)) + '.</p><p>Calcule la distance ' + m(Qd) + ' entre l’émetteur et ' + e.obs + '.</p>',
        traps: [
          { value: 2 * ans, msg: 'Pendant ' + m(Qt) + ', l’onde fait l’<b>aller et le retour</b> : elle parcourt ' + m('2' + Qd) + '. On divise donc par 2.' },
          { value: e.c * dt / 2 / e.kd, msg: 'Convertis d’abord la durée en secondes : ' + m(u(dt, e.dtU) + ' = ' + u(dtSI, 's')) + '.' }
        ],
        solution: steps([
          'L’onde parcourt l’aller et le retour, soit ' + m('2' + Qd) + ', pendant ' + m(Qt) + ' : ' + m('2' + Qd + ' = ' + Qc + ' \\times ' + Qt) + ', donc ' + m(Qd + ' = \\dfrac{' + Qc + ' \\times ' + Qt + '}{2}') + '.',
          e.kt !== 1 ? m(Qt + ' = ' + u(dt, e.dtU) + ' = ' + u(dtSI, 's')) : null,
          m(Qd + ' = \\dfrac{' + T(e.c, 4) + ' \\times ' + T(dtSI) + '}{2} = ' + u(dSI, 'm')) + (e.kd !== 1 ? ', soit ' + m(Qd + ' = ' + u(ans, e.dU)) : '') + '.'
        ])
      };
    }
    function echoDuree() {
      var e = pick(ECHOS), d = pick(e.d), dSI = d * e.kd, dtSI = 2 * dSI / e.c, ans = C.roundSig(dtSI / e.kt, 10);
      return {
        type: 'Durée de l’écho', ref: 'c-echo', ask: ask('la durée Δt', e.dtU === 'ms' ? 'millisecondes (ms)' : e.dtU === 's' ? 'secondes (s)' : 'microsecondes (µs)'), unit: e.dtU === '\\mu s' ? 'µs' : e.dtU, answer: ans,
        html: '<p>' + e.n + ' situé à ' + m(Qd + ' = ' + u(d, e.dU)) + '. Dans ' + e.milieu + ', ' + m(Qc + ' = ' + u(e.c, 'm/s', 4)) + '.</p><p>Calcule la durée ' + m(Qt) + ' entre l’émission et la réception de l’écho.</p>',
        traps: [
          { value: ans / 2, msg: 'L’écho fait l’<b>aller et le retour</b> : la distance parcourue est ' + m('2' + Qd) + ', pas ' + m(Qd) + '.' },
          { value: 2 * d / e.c / e.kt, msg: 'Convertis d’abord la distance en mètres : ' + m(u(d, e.dU) + ' = ' + u(dSI, 'm')) + '.' }
        ],
        solution: steps([
          m(Qt + ' = \\dfrac{2' + Qd + '}{' + Qc + '}') + ' : l’onde parcourt ' + m('2' + Qd) + ' (aller et retour).',
          e.kd !== 1 ? m(Qd + ' = ' + u(d, e.dU) + ' = ' + u(dSI, 'm')) : null,
          m(Qt + ' = \\dfrac{2 \\times ' + T(dSI) + '}{' + T(e.c, 4) + '} = ' + u(dtSI, 's')) + (e.kt !== 1 ? ', soit ' + m(Qt + ' = ' + u(ans, e.dtU)) : '') + '.'
        ])
      };
    }

    /* ---------- intensité sonore : I = P / S, S = 4πr² ---------- */
    var SOURCES = [
      { n: 'Une enceinte', P: [0.5, 1, 2, 5], r: [1, 2, 3, 4, 5] },
      { n: 'Un réveil', P: [1e-4, 2e-4, 5e-4], r: [0.5, 1, 2] },
      { n: 'Une sirène d’alarme', P: [5, 10, 20], r: [5, 10, 20, 50] },
      { n: 'Une source sonore', P: [1e-5, 2e-5, 1e-6], r: [1, 2, 3] }
    ];
    function sourceSetup() { var s = pick(SOURCES), P = pick(s.P), r = pick(s.r); return { s: s, P: P, r: r, S: 4 * Math.PI * r * r, I: P / (4 * Math.PI * r * r) }; }
    function sphere(s) { return s.s.n + ' de puissance acoustique ' + m(QP + ' = ' + u(s.P, 'W')) + ' émet dans toutes les directions : à la distance ' + m(Qr) + ', sa puissance se répartit sur une sphère de surface ' + m(QS + ' = 4\\pi ' + Qr + '^2') + '.'; }
    function intensite() {
      var s = sourceSetup();
      return {
        type: 'Intensité sonore', ref: 'c-intensite', ask: ask('l’intensité sonore I', 'W/m²'), unit: 'W/m²', answer: s.I,
        html: '<p>' + sphere(s) + '</p><p>Calcule l’intensité sonore ' + m(QIs) + ' à ' + m(Qr + ' = ' + u(s.r, 'm')) + ' de la source.</p>',
        traps: [
          { value: s.P / (4 * Math.PI * s.r), msg: 'La surface d’une sphère est ' + m(QS + ' = 4\\pi ' + Qr + '^2') + ' : le rayon est <b>au carré</b>.' },
          { value: s.P / (Math.PI * s.r * s.r), msg: m('\\pi ' + Qr + '^2') + ' est l’aire d’un disque ; la sphère a une surface ' + m('4\\pi ' + Qr + '^2') + '.' },
          { value: s.S / s.P, msg: m(QIs + ' = \\dfrac{' + QP + '}{' + QS + '}') + ' : la puissance au numérateur.' }
        ],
        solution: steps([
          m(QS + ' = 4\\pi ' + Qr + '^2 = 4\\pi \\times ' + T(s.r) + '^2 = ' + u(s.S, 'm^2')),
          m(QIs + ' = \\dfrac{' + QP + '}{' + QS + '} = \\dfrac{' + T(s.P) + '}{' + T(s.S) + '} = ' + u(s.I, WM2))
        ])
      };
    }
    function distanceDouble() {
      var I1 = pick([2e-3, 4e-3, 8e-3, 1.6e-2, 3.6e-2, 5e-5, 9e-6]), r1v = pick([1, 2, 5]), k = pick([2, 3, 4, 10, 0.5]);
      var r2 = r1v * k, ans = I1 / (k * k);
      return {
        type: 'Intensité et distance', ref: 'c-intensite', ask: ask('l’intensité sonore', 'W/m²'), unit: 'W/m²', answer: ans,
        html: '<p>À ' + m(Qr + ' = ' + u(r1v, 'm')) + ' d’une source qui émet dans toutes les directions, l’intensité sonore vaut ' + m(QIs + ' = ' + u(I1, WM2)) + '.</p><p>Calcule l’intensité sonore à ' + m(u(r2, 'm')) + ' de la source.</p>',
        traps: [
          { value: I1 / k, msg: m(QIs + ' = \\dfrac{' + QP + '}{4\\pi ' + Qr + '^2}') + ' : l’intensité varie comme ' + m('1/' + Qr + '^2') + ', pas comme ' + m('1/' + Qr) + '.' },
          { value: I1 * k * k, msg: (k > 1 ? 'Plus loin' : 'Plus près') + ', la puissance se répartit sur une sphère ' + (k > 1 ? 'plus grande : l’intensité <b>diminue</b>.' : 'plus petite : l’intensité <b>augmente</b>.') }
        ],
        solution: steps([
          m(QIs + ' = \\dfrac{' + QP + '}{4\\pi ' + Qr + '^2}') + ' : la distance est multipliée par ' + m(T(k)) + ', donc ' + m(Qr + '^2') + ' est multiplié par ' + m(T(k) + '^2 = ' + T(k * k)) + '.',
          'L’intensité est divisée par ' + m(T(k * k)) + ' : ' + m(QIs + ' = \\dfrac{' + T(I1) + '}{' + T(k * k) + '} = ' + u(ans, WM2)) + '.'
        ])
      };
    }

    /* ---------- niveau sonore : L = 10 log(I / I0) ---------- */
    function niveau() {
      var I = pick([1, 2, 2.5, 3.2, 4, 5, 6.3, 8]) * Math.pow(10, -Math.floor(1 + rng() * 10)), L = level(I);
      return {
        type: 'Niveau sonore', ref: 'c-niveau', ask: ask('le niveau sonore L', 'décibels (dB)'), unit: 'dB', answer: L,
        html: '<p>En un point, l’intensité sonore vaut ' + m(QIs + ' = ' + u(I, WM2)) + '. On rappelle ' + m(QIo + ' = ' + u(I0, WM2)) + '.</p><p>Calcule le niveau sonore ' + m(QLs) + '.</p>',
        traps: [
          { value: 10 * lg(I), msg: 'On divise d’abord par l’intensité de référence : ' + m(QLs + ' = 10 \\log\\left(\\dfrac{' + QIs + '}{' + QIo + '}\\right)') + '.' },
          { value: lg(I / I0), msg: 'N’oublie pas le facteur 10 devant le logarithme.' },
          { value: 10 * Math.log(I / I0), msg: 'Utilise la touche <b>log</b> (logarithme décimal), pas <b>ln</b>.' }
        ],
        solution: steps([
          m(QLs + ' = 10 \\log\\left(\\dfrac{' + QIs + '}{' + QIo + '}\\right)'),
          m(QLs + ' = 10 \\log\\left(\\dfrac{' + T(I) + '}{10^{-12}}\\right) = ' + u(L, 'dB')) + '.'
        ])
      };
    }
    function intensiteDepuisL() {
      var L = pick([30, 40, 50, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110]), I = I0 * Math.pow(10, L / 10);
      return {
        type: 'Intensité depuis le niveau', ref: 'c-niveau', ask: ask('l’intensité sonore I', 'W/m²'), unit: 'W/m²', answer: I,
        html: '<p>Un sonomètre mesure un niveau sonore ' + m(QLs + ' = ' + u(L, 'dB')) + '. On rappelle ' + m(QIo + ' = ' + u(I0, WM2)) + '.</p><p>Calcule l’intensité sonore ' + m(QIs) + '.</p>',
        traps: [
          { value: Math.pow(10, L / 10), msg: 'Multiplie par ' + m(QIo) + ' : ' + m(QIs + ' = ' + QIo + ' \\times 10^{' + QLs + '/10}') + '.' },
          { value: I0 * L / 10, msg: 'Pour « défaire » le logarithme, on passe par la puissance de 10 : ' + m('10^{' + QLs + '/10}') + '.' }
        ],
        solution: steps([
          m(QLs + ' = 10 \\log\\left(\\dfrac{' + QIs + '}{' + QIo + '}\\right)') + ' donne ' + m('\\dfrac{' + QIs + '}{' + QIo + '} = 10^{' + QLs + '/10}') + ', soit ' + m(QIs + ' = ' + QIo + ' \\times 10^{' + QLs + '/10}') + '.',
          m(QIs + ' = 10^{-12} \\times 10^{' + T(L / 10) + '} = ' + u(I, WM2)) + '.'
        ])
      };
    }
    function deuxSources() {
      var L = pick([60, 70, 75, 80, 85, 88, 90, 95]), Lt = L + 10 * lg(2);
      return {
        type: 'Deux sources identiques', ref: 'c-proprietes', ask: ask('le niveau sonore total', 'décibels (dB)'), unit: 'dB', answer: Lt,
        html: '<p>Une machine seule produit un niveau sonore ' + m(QLs + ' = ' + u(L, 'dB')) + ' au poste de travail. On met en marche une deuxième machine identique, à la même distance.</p><p>Calcule le niveau sonore produit par les deux machines ensemble.</p>',
        traps: [
          { value: 2 * L, msg: 'Les niveaux sonores ne s’additionnent pas : ce sont les <b>intensités</b> qui s’ajoutent.' },
          { value: L, msg: 'Deux machines envoient deux fois plus d’énergie : l’intensité double, le niveau augmente.' }
        ],
        solution: steps([
          'Les intensités s’ajoutent : ' + m(QIs + '_{\\text{total}} = 2' + QIs) + '.',
          m(QLs + '_{\\text{total}} = 10 \\log\\left(\\dfrac{2' + QIs + '}{' + QIo + '}\\right) = 10 \\log 2 + 10 \\log\\left(\\dfrac{' + QIs + '}{' + QIo + '}\\right) = ' + QLs + ' + 3{,}0'),
          m(QLs + '_{\\text{total}} = ' + T(L) + ' + 3{,}0 = ' + u(Lt, 'dB')) + '.'
        ])
      };
    }

    /* ---------- période et fréquence lues sur un enregistrement ---------- */
    function frequenceOscillo() {
      var Tms = pick([1, 1.25, 2, 2.5, 5]), A = pick([1000, 1500, 2000, 2500, 3000]), f = 1000 / Tms, shape = pick(['pur', 'doux']);
      var nT = Math.round(10 / Tms);
      var fig = oscillo({ T: Tms, A: A, shape: shape, tmax: 12, t0: pick([0, 0.25, 0.5]) * Tms, label: 'Enregistrement d’un son : tension u en millivolts en fonction du temps t en millisecondes' });
      return {
        type: 'Fréquence d’un son', ref: 'c-caracteristiques', ask: 'Donne la fréquence f en hertz (Hz).', unit: 'Hz', answer: f, tol: 0.02 * f,
        html: '<p>Un microphone relié à une interface d’acquisition enregistre un son.</p><div class="fig-wrap">' + fig + '</div><p>Détermine la période ' + m(QTp) + ' du signal, puis calcule sa fréquence ' + m(Qf) + '.</p>',
        traps: [
          { value: 1 / Tms, msg: 'Convertis la période en secondes avant de calculer ' + m(Qf + ' = \\dfrac{1}{' + QTp + '}') + ' : ' + m(u(Tms, 'ms') + ' = ' + u(Tms / 1000, 's')) + '.' },
          { value: Tms, msg: 'Tu as donné la période ; la fréquence est son inverse : ' + m(Qf + ' = \\dfrac{1}{' + QTp + '}') + '.' }
        ],
        solution: steps([
          'On mesure plusieurs périodes pour être précis : ' + m(T(nT) + QTp + ' = ' + u(nT * Tms, 'ms')) + ', donc ' + m(QTp + ' = ' + u(Tms, 'ms') + ' = ' + u(Tms / 1000, 's')) + '.',
          m(Qf + ' = \\dfrac{1}{' + QTp + '} = \\dfrac{1}{' + T(Tms / 1000) + '} = ' + u(f, 'Hz', 4)) + '.'
        ])
      };
    }

    /* ---------- QCM ---------- */
    var SONS = [
      [8, 'l’onde émise par un séisme lointain'], [15, 'le grondement d’un éléphant'], [440, 'le « la » d’un diapason'], [3000, 'le son d’une alarme incendie'],
      [15000, 'un sifflement très aigu'], [25000, 'le son d’un sifflet à chien'], [40000, 'l’onde du capteur d’un radar de recul'],
      [100000, 'le cri d’une chauve-souris'], [3e6, 'l’onde d’une sonde d’échographie']
    ];
    function fHz(f) { return f >= 1e6 ? T(f / 1e6) + '\\ \\mathrm{MHz}' : f >= 1000 ? T(f / 1000) + '\\ \\mathrm{kHz}' : T(f) + '\\ \\mathrm{Hz}'; }
    function domaine() {
      var s = pick(SONS), f = s[0];
      var opts = [
        { html: 'un infrason', why: 'Les infrasons ont une fréquence <b>inférieure à 20 Hz</b>.', ok: f < 20 },
        { html: 'un son audible', why: 'L’oreille humaine perçoit de <b>20 Hz à 20 kHz</b>.', ok: f >= 20 && f <= 20000 },
        { html: 'un ultrason', why: 'Les ultrasons ont une fréquence <b>supérieure à 20 kHz</b>.', ok: f > 20000 }
      ];
      var right = opts.filter(function (o) { return o.ok; })[0];
      return mcq({ type: 'Domaine de fréquences', ref: 'c-domaines', html: '<p>' + s[1].charAt(0).toUpperCase() + s[1].slice(1) + ' a une fréquence ' + m(Qf + ' = ' + fHz(f)) + '.</p><p>Cette onde sonore est :</p>',
        solution: '<p>Domaine audible : de 20 Hz à 20 kHz ; en dessous, infrasons ; au-dessus, ultrasons. Ici ' + m(Qf + ' = ' + fHz(f)) + ' : c’est <b>' + right.html + '</b>.</p>' },
        right.html, opts.filter(function (o) { return !o.ok; }).map(function (o) { return { html: o.html, why: o.why }; }));
    }
    function danger() {
      var L = pick([40, 60, 70, 80, 90, 100, 110, 125, 130]);
      var opts = [
        { html: 'sans gêne', why: 'Le son devient pénible à partir de <b>75 dB</b>.', ok: L < 75 },
        { html: 'pénible, mais pas encore dangereux', why: 'De 75 à 85 dB, le son est pénible ; il est dangereux à partir de <b>85 dB</b>.', ok: L >= 75 && L < 85 },
        { html: 'dangereux : lésions possibles sans douleur, protections obligatoires au travail', why: 'De <b>85 à 120 dB</b>, l’oreille est menacée de lésions irréversibles sans que l’on s’en aperçoive.', ok: L >= 85 && L < 120 },
        { html: 'douloureux', why: 'La douleur n’apparaît qu’à partir de <b>120 dB</b>.', ok: L >= 120 }
      ];
      var right = opts.filter(function (o) { return o.ok; })[0];
      return mcq({ type: 'Danger pour l’oreille', ref: 'c-danger', html: '<p>Un sonomètre mesure ' + m(QLs + ' = ' + u(L, 'dB')) + '.</p><p>Pour l’oreille, ce son est :</p>',
        solution: '<p>Seuils du cours : pénible dès 75 dB, dangereux dès 85 dB, douloureux à 120 dB. À ' + T(L) + ' dB, le son est <b>' + right.html + '</b>. Le danger dépend aussi de la durée d’exposition.</p>' },
        right.html, opts.filter(function (o) { return !o.ok; }).map(function (o) { return { html: o.html, why: o.why }; }));
    }
    var NOTIONS = [
      { ref: 'c-def', q: 'Le son peut-il se propager dans le vide ?', r: 'Non : il lui faut un milieu matériel (solide, liquide ou gaz).',
        w: [['Oui, comme la lumière.', 'Le son est une onde <b>mécanique</b> : c’est la vibration d’un milieu matériel.'], ['Oui, mais plus lentement que dans l’air.', 'Dans le vide, il n’y a rien à faire vibrer : le son ne passe pas.']],
        s: 'Une onde sonore est une onde mécanique : elle se propage dans les solides, les liquides et les gaz, <b>pas dans le vide</b>.' },
      { ref: 'c-longi', q: 'Une onde sonore est une onde :', r: 'mécanique longitudinale',
        w: [['électromagnétique', 'Le son a besoin d’un milieu matériel : c’est une onde <b>mécanique</b>.'], ['mécanique transversale', 'La déformation (compressions, dilatations) est <b>parallèle</b> à la direction de propagation.']],
        s: 'Le son est une onde <b>mécanique</b> (vibration du milieu) et <b>longitudinale</b> (déformation parallèle à la propagation).' },
      { ref: 'c-celerite', q: 'Dans quel milieu le son se propage-t-il le plus vite ?', r: 'dans l’os (2 000 à 4 000 m/s)',
        w: [['dans l’air (340 m/s)', 'L’air est le plus lent des milieux du tableau.'], ['dans l’eau (1 500 m/s)', 'L’os est plus rapide : 2 000 à 4 000 m/s.']],
        s: 'Célérités du cours : air 340 m/s, eau 1 500 m/s, tissus mous 1 540 m/s, os 2 000 à 4 000 m/s.' },
      { ref: 'c-caracteristiques', q: 'La hauteur d’un son (grave ou aigu) est liée à :', r: 'sa fréquence',
        w: [['son amplitude', 'L’amplitude règle l’<b>intensité</b> (son fort ou faible).'], ['la forme du signal', 'La forme du signal, c’est le <b>timbre</b>.']],
        s: 'Hauteur ↔ fréquence (plus f est grande, plus le son est aigu) ; intensité ↔ amplitude ; timbre ↔ forme du signal.' },
      { ref: 'c-caracteristiques', q: 'Deux instruments jouent la même note. On les distingue par :', r: 'le timbre, c’est-à-dire la forme du signal',
        w: [['la fréquence', 'Même note = même fréquence, donc même hauteur.'], ['la période', 'Même note = même période.']],
        s: 'Une même note a la même fréquence ; deux instruments différents donnent des signaux de <b>formes</b> différentes : c’est le timbre.' },
      { ref: 'c-caracteristiques', q: 'Un son joué plus fort a :', r: 'une plus grande amplitude',
        w: [['une plus grande fréquence', 'La fréquence règle la <b>hauteur</b>, pas l’intensité.'], ['une plus grande période', 'La période règle aussi la hauteur.']],
        s: 'L’intensité sonore dépend de l’<b>amplitude</b> de la surpression qui se propage.' },
      { ref: 'c-paroi', q: 'Une onde sonore rencontre une paroi. Son énergie est :', r: 'en partie réfléchie, en partie absorbée, en partie transmise',
        w: [['entièrement réfléchie', 'Une partie traverse la paroi (transmise) et une partie la chauffe (absorbée).'], ['entièrement absorbée', 'Une partie revient (l’écho) et une partie traverse.']],
        s: 'Énergie incidente = énergie réfléchie + énergie absorbée + énergie transmise.' },
      { ref: 'c-paroi', q: 'L’écho mesuré par un sonar ou une sonde d’échographie est la partie de l’onde :', r: 'réfléchie',
        w: [['absorbée', 'L’énergie absorbée reste dans la paroi : elle ne revient pas.'], ['transmise', 'L’onde transmise continue de l’autre côté.']],
        s: 'L’écho est l’onde <b>réfléchie</b> qui revient vers l’émetteur.' },
      { ref: 'c-danger', q: 'Le danger d’une exposition au bruit dépend :', r: 'du niveau sonore et de la durée d’exposition',
        w: [['seulement du niveau sonore', 'La durée compte aussi : quelques minutes ou 8 heures, ce n’est pas le même risque.'], ['seulement de la fréquence du son', 'Le cours retient deux facteurs : le niveau sonore et la durée.']],
        s: 'Deux facteurs : le <b>niveau sonore</b> et la <b>durée d’exposition</b>.' },
      { ref: 'c-domaines', q: 'La presbyacousie, c’est :', r: 'la perte d’audition des sons aigus avec l’âge',
        w: [['la perte d’audition des sons graves avec l’âge', 'C’est la limite <b>haute</b> (les aigus) qui baisse, parfois sous 10 kHz.'], ['la douleur ressentie à 120 dB', 'Ça, c’est le seuil de douleur.']],
        s: 'Avec l’âge, la limite d’audibilité haute peut tomber sous 10 kHz : les sons aigus sont mal perçus. C’est la presbyacousie.' }
    ];
    function notions() {
      var n = pick(NOTIONS);
      return mcq({ type: 'Notions du cours', ref: n.ref, html: '<p>' + n.q + '</p>', solution: '<p>' + n.s + '</p>' },
        n.r, n.w.map(function (w) { return { html: w[0], why: w[1] }; }));
    }

    /* ---------- tirage ---------- */
    var RAW = {
      echoDistance: echoDistance, echoDuree: echoDuree, intensite: intensite, distanceDouble: distanceDouble,
      niveau: niveau, intensiteDepuisL: intensiteDepuisL, deuxSources: deuxSources, frequenceOscillo: frequenceOscillo,
      domaine: domaine, danger: danger, notions: notions
    };
    function tag(kind, o) {
      o.kind = kind;
      if (o.traps) o.traps = o.traps.filter(function (t) { return isFinite(t.value) && Math.abs(t.value - o.answer) > 0.03 * Math.abs(o.answer) + (o.tol || 0); });
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { echoDistance: 3, echoDuree: 2, intensite: 3, distanceDouble: 2, niveau: 3, intensiteDepuisL: 2, deuxSources: 1, frequenceOscillo: 2, domaine: 1, danger: 1, notions: 2 };
    var last = null;
    function training() {
      var keys = Object.keys(WEIGHTS).filter(function (k) { return k !== last; });
      var total = keys.reduce(function (s, k) { return s + WEIGHTS[k]; }, 0), r = rng() * total, choice = keys[0];
      for (var i = 0; i < keys.length; i++) { r -= WEIGHTS[keys[i]]; if (r < 0) { choice = keys[i]; break; } }
      last = choice;
      return KINDS[choice]();
    }
    function exam() {
      function pts(kind, p) { var o = KINDS[kind](); o.points = p; return o; }
      return [pts('echoDistance', 3), pts('intensite', 3), pts('niveau', 3), pts('frequenceOscillo', 3),
        pts('intensiteDepuisL', 2), pts('distanceDouble', 2), pts('danger', 2), pts('notions', 2)];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return { make: make, EXAM_QUESTIONS: EXAM_QUESTIONS, FIG: FIG, REC: REC, ECHO: ECHO, SHAPES: SHAPES, REPERES: REPERES, ZONES: ZONES, I0: I0, level: level };
});
