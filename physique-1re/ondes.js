/* ==========================================================================
   Chapitre 10 — Notion d'onde : figures (SVG) et banque de questions paramétrées.
   Inspirée du cours (sources : ch10-cours) : définition d'une onde (propagation d'une
   perturbation sans transport de matière mais avec transport d'énergie), ondes mécaniques
   et électromagnétiques, ondes transversales et longitudinales (ressorts), période T,
   fréquence f, longueur d'onde λ (amplitude en fonction de la distance parcourue),
   célérité c = λ / T et c = d / Δt, célérité selon le milieu (air 340, eau 1 500,
   tissus mous 1 540, os 2 000 à 4 000 m·s⁻¹). Le chapitre n'a pas de fiche d'exercices :
   les exercices suivent le style des fiches des autres chapitres.

   Figures : ressorts (onde longitudinale, transversale), onde le long d'une direction
   (λ), perturbation en un point au cours du temps (T), deux points touchés l'un après
   l'autre (retard Δt). Les graphiques réutilisent les classes .chrono du chapitre 6.
   Chaque générateur de question renvoie { type, ask, html, answer, unit, traps, solution, ref }
   (ou, pour un QCM, { type, ask, html, choices, answer, solution, ref }).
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
  function sig(x, n) { return C.roundSig(x, n || 3); }

  /* ---------- grandeurs colorées (macros de assets/app.js) et unités ---------- */
  var QT = '\\QTp', Qf = '\\Qf', QL = '\\Qlambda', Qc = '\\Qcel', Qd = '\\Qdist', Qt = '\\Qt';
  var UNIT = {
    s: '\\mathrm{s}', ms: '\\mathrm{ms}', us: '\\mu\\mathrm{s}', Hz: '\\mathrm{Hz}', kHz: '\\mathrm{kHz}', MHz: '\\mathrm{MHz}',
    m: '\\mathrm{m}', cm: '\\mathrm{cm}', mm: '\\mathrm{mm}', km: '\\mathrm{km}', c: '\\mathrm{m\\cdot s^{-1}}'
  };
  var FACT = { s: 1, ms: 1e-3, us: 1e-6, Hz: 1, kHz: 1e3, MHz: 1e6, m: 1, cm: 1e-2, mm: 1e-3, km: 1e3, c: 1 };
  var TXT = { s: 's', ms: 'ms', us: 'µs', Hz: 'Hz', kHz: 'kHz', MHz: 'MHz', m: 'm', cm: 'cm', mm: 'mm', km: 'km', c: 'm·s⁻¹' };
  var NAME = { s: 'secondes (s)', ms: 'millisecondes (ms)', us: 'microsecondes (µs)', Hz: 'hertz (Hz)', m: 'mètres (m)', cm: 'centimètres (cm)', mm: 'millimètres (mm)', km: 'kilomètres (km)', c: 'm·s⁻¹' };
  /** Valeur et unité en LaTeX : 2{,}5\ \mathrm{ms}. */
  function q(x, unit, n) { return T(x, n || 3) + '\\ ' + UNIT[unit]; }
  /** Conversion en unité SI écrite : 2,5 ms = 2,5 × 10⁻³ s. */
  function conv(x, unit, si) {
    if (FACT[unit] === 1) return '';
    return m(q(x, unit) + ' = ' + q(x * FACT[unit], si, 4));
  }

  /* ---------- milieux du cours (célérité d'une onde sonore, m·s⁻¹) ---------- */
  var MILIEUX = [
    { k: 'air', n: 'l’air', c: 340 },
    { k: 'eau', n: 'l’eau', c: 1500 },
    { k: 'tissus', n: 'les tissus mous', c: 1540 },
    { k: 'os', n: 'les os', c: 3000, range: '2 000 à 4 000' }
  ];
  var C_LUMIERE = 3.00e8; // célérité de la lumière dans le vide (m·s⁻¹)

  /* =====================================================================
     Figures (SVG)
     ===================================================================== */
  function r1(x) { return String(Math.round(x * 10) / 10); }
  function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function txt(x, y, s, anchor, cls, extra) {
    return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor && anchor !== 'start' ? ' text-anchor="' + anchor + '"' : '') +
      (cls ? ' class="' + cls + '"' : '') + (extra || '') + '>' + xml(s) + '</text>';
  }
  /** Nombre à la française pour les graduations : 0,25 ; 1 ; 1,5. */
  function fr(x) { return String(+x.toFixed(6)).replace('.', ',').replace('-', '−'); }
  function head(x, y, ang, s) {
    s = s || 9;
    return '<path class="hd" d="M' + r1(x) + ' ' + r1(y) + 'L' + r1(x - s * Math.cos(ang - 0.42)) + ' ' + r1(y - s * Math.sin(ang - 0.42)) +
      'L' + r1(x - s * Math.cos(ang + 0.42)) + ' ' + r1(y - s * Math.sin(ang + 0.42)) + 'Z"/>';
  }
  /** Flèche simple (ou double) de (x1, y1) à (x2, y2), dans un groupe coloré. */
  function arrow(x1, y1, x2, y2, cls, tone, both) {
    var a = Math.atan2(y2 - y1, x2 - x1);
    return '<g class="' + cls + '" style="--c: var(' + tone + ')"><path d="M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) + '"/>' +
      head(x2, y2, a) + (both ? head(x1, y1, a + Math.PI) : '') + '</g>';
  }
  function svg(w, h, cls, label, body) {
    return '<svg class="fig ' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + xml(label) + '">' + body + '</svg>';
  }

  /**
   * Graphique (classes .chrono) : o = { xmin, xmax, ymin, ymax, xgrid, xtick (pas des graduations écrites),
   * xlabel, ylabel, curves: [{ f, tone, from, to, id }], dims: [{ x1, x2, y, label, tone }], guides: [x…], label }.
   * Les graduations sont écrites sous le graphique (classe tk, attribut data-v = valeur).
   */
  function graph(o) {
    var W = o.w || 460, H = o.h || 236, L = 30, R = 20, TOP = 42, B = 52;
    var pw = W - L - R, ph = H - TOP - B, s = '', i, x;
    function X(v) { return L + (v - o.xmin) / (o.xmax - o.xmin) * pw; }
    function Y(v) { return TOP + (o.ymax - v) / (o.ymax - o.ymin) * ph; }
    var n = Math.round((o.xmax - o.xmin) / o.xgrid + 1e-9);
    for (i = 0; i <= n; i++) { x = X(o.xmin + i * o.xgrid); s += '<path class="' + (o.xtick && Math.abs(((i * o.xgrid) / o.xtick) - Math.round((i * o.xgrid) / o.xtick)) < 1e-6 ? 'g1' : 'g2') + '" d="M' + r1(x) + ' ' + TOP + 'V' + (TOP + ph) + '"/>'; }
    [o.ymin, (o.ymin + o.ymax) / 2, o.ymax].forEach(function (v) { s += '<path class="g2" d="M' + L + ' ' + r1(Y(v)) + 'H' + (L + pw) + '"/>'; });
    (o.guides || []).forEach(function (g) { s += '<path class="gd" d="M' + r1(X(g)) + ' ' + TOP + 'V' + (TOP + ph) + '"/>'; });
    // axes : l'axe horizontal à y = 0, l'axe vertical à gauche
    var y0 = Y(0);
    s += '<path class="axis" d="M' + L + ' ' + r1(y0) + 'H' + (L + pw + 12) + '"/>' + '<g class="axis hd">' + head(L + pw + 14, y0, 0) + '</g>';
    s += '<path class="axis" d="M' + L + ' ' + (TOP + ph) + 'V' + (TOP - 12) + '"/>' + '<g class="axis hd">' + head(L, TOP - 14, -Math.PI / 2) + '</g>';
    (o.curves || []).forEach(function (c) {
      var a = c.from !== undefined ? c.from : o.xmin, b = c.to !== undefined ? c.to : o.xmax, N = 260, d = '';
      for (var k = 0; k <= N; k++) { var t = a + (b - a) * k / N; d += (k ? 'L' : 'M') + r1(X(t)) + ' ' + r1(Y(c.f(t))); }
      s += '<g class="sig" style="--c: var(' + c.tone + ')"' + (c.id ? ' data-curve="' + c.id + '"' : '') + '><path d="' + d + '"/></g>';
    });
    (o.dims || []).forEach(function (d) {
      var yy = Y(d.y !== undefined ? d.y : o.ymax - 0.1), x1 = X(d.x1), x2 = X(d.x2);
      s += '<g class="dim" style="--c: var(' + d.tone + ')" data-x1="' + fr(d.x1) + '" data-x2="' + fr(d.x2) + '"><path d="M' + r1(x1 + 1) + ' ' + r1(yy) + 'H' + r1(x2 - 1) + '"/>' +
        head(x2, yy, 0, 8) + head(x1, yy, Math.PI, 8) + txt((x1 + x2) / 2, yy - 7, d.label, 'middle', 'lab') + '</g>';
    });
    if (o.xtick) {
      var nt = Math.floor((o.xmax - o.xmin) / o.xtick + 1e-9);
      for (i = 0; i <= nt; i++) { var v = o.xmin + i * o.xtick; s += txt(X(v), TOP + ph + 19, fr(v), 'middle', 'tk', ' data-v="' + fr(v) + '"'); }
    }
    (o.texts || []).forEach(function (t) { s += txt(X(t.x) + (t.dx || 0), Y(t.y), t.s, t.anchor || 'start', 'lab', ' style="fill: var(' + t.tone + ')"'); });
    s += txt(W - 6, H - 8, o.xlabel, 'end', 'ax') + txt(L + 8, TOP - 20, o.ylabel, 'start', 'ax');
    return svg(W, H, 'chrono', o.label, s);
  }

  /** Une sinusoïde : crêtes en x0, x0 + λ, x0 + 2λ… */
  function sine(A, lam, x0) { return function (x) { return A * Math.cos(2 * Math.PI * (x - x0) / lam); }; }

  var FIG = {};
  /**
   * Onde le long d'une direction, à un instant : amplitude en fonction de la distance (cours III.3).
   * o = { lambda, step (quadrillage), tick (graduations écrites), periods, x0 (première crête), unit, dim }
   */
  FIG.spatial = function (o) {
    o = o || {};
    var lam = o.lambda || 1, step = o.step || lam / 4, x0 = o.x0 !== undefined ? o.x0 : lam / 4, xmax = o.xmax || x0 + (o.periods || 3) * lam;
    xmax = Math.ceil(xmax / step - 1e-9) * step;
    var dims = o.dim === false ? [] : [{ x1: x0, x2: x0 + lam, label: 'λ', tone: '--q-lambda' }];
    return graph({
      xmin: 0, xmax: xmax, ymin: -1.3, ymax: 1.3, xgrid: step, xtick: o.tick || step * 2, xlabel: 'distance parcourue (' + (o.unit || 'm') + ')', ylabel: 'amplitude',
      curves: [{ f: sine(1, lam, x0), tone: '--q-onde', id: 'y' }], dims: dims, guides: o.dim === false ? [] : [x0, x0 + lam],
      label: o.label || 'Amplitude de l’onde en fonction de la distance parcourue : une sinusoïde ; la longueur d’onde λ sépare deux crêtes consécutives'
    });
  };
  /** Perturbation en un point au cours du temps : la période T sépare deux maximums (cours III.1). */
  FIG.temporal = function (o) {
    o = o || {};
    var per = o.T || 1, step = o.step || per / 4, x0 = o.x0 !== undefined ? o.x0 : per / 4, xmax = o.xmax || x0 + (o.periods || 3) * per;
    xmax = Math.ceil(xmax / step - 1e-9) * step;
    var dims = o.dim === false ? [] : [{ x1: x0, x2: x0 + per, label: 'T', tone: '--q-per' }];
    return graph({
      xmin: 0, xmax: xmax, ymin: -1.3, ymax: 1.3, xgrid: step, xtick: o.tick || step * 2, xlabel: 't (' + TXT[o.unit || 's'] + ')', ylabel: 'amplitude',
      curves: [{ f: sine(1, per, x0), tone: '--q-onde', id: 'y' }], dims: dims, guides: o.dim === false ? [] : [x0, x0 + per],
      label: o.label || 'Perturbation en un point au cours du temps : le motif se répète ; la période T sépare deux maximums consécutifs'
    });
  };
  /**
   * Deux points A et B touchés l'un après l'autre : la même perturbation (une impulsion) arrive en B
   * avec un retard Δt. o = { t0 (arrivée en A), dt (retard), step, tick, xmax, unit, dim }
   */
  FIG.retard = function (o) {
    o = o || {};
    var t0 = o.t0 || 1, dt = o.dt || 2, w = o.width || Math.max(dt * 0.4, 0.4), step = o.step || 1, xmax = o.xmax || Math.ceil((t0 + dt + w * 2.2) / step) * step;
    function pulse(t, c) { var u = (t - c) / w; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }
    // la flèche du retard passe entre les deux voies, sous l'axe : loin du nom de l'axe vertical
    var dims = o.dim === false ? [] : [{ x1: t0, x2: t0 + dt, y: -0.75, label: 'Δt', tone: '--q-t' }];
    return graph({
      xmin: 0, xmax: xmax, ymin: -2.2, ymax: 2.2, xgrid: step, xtick: o.tick || step, xlabel: 't (' + TXT[o.unit || 'ms'] + ')', ylabel: 'signaux reçus en A et en B',
      curves: [{ f: function (t) { return 0.9 + pulse(t, t0); }, tone: '--q-onde', id: 'A' }, { f: function (t) { return -1.4 + pulse(t, t0 + dt); }, tone: '--q-sigB', id: 'B' }],
      dims: dims, guides: o.dim === false ? [] : [t0, t0 + dt], h: 256,
      texts: [{ x: 0, dx: 8, y: 1.25, s: 'A', tone: '--q-onde' }, { x: 0, dx: 8, y: -1.05, s: 'B', tone: '--q-sigB' }],
      label: o.label || 'Signaux reçus en A (en haut) et en B (en bas) : la perturbation arrive en B avec un retard Δt'
    });
  };

  /* ---- ressorts (cours II) ---- */
  /** Spires en zigzag le long d'un chemin : pos(u) → [x, y], normale (nx, ny), n spires, demi-hauteur a. */
  function coil(pos, n, a) {
    var d = '', N = n * 2;
    for (var i = 0; i <= N; i++) {
      var u = i / N, p = pos(u), e = 0.002, p2 = pos(Math.min(1, u + e)), p1 = pos(Math.max(0, u - e));
      var tx = p2[0] - p1[0], ty = p2[1] - p1[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, k = i === 0 || i === N ? 0 : (i % 2 ? 1 : -1);
      d += (i ? 'L' : 'M') + r1(p[0] + nx * a * k) + ' ' + r1(p[1] + ny * a * k);
    }
    return '<path class="spr" d="' + d + '"/>';
  }
  function brace(x1, x2, y) {
    var mx = (x1 + x2) / 2;
    return '<path class="br" d="M' + r1(x1) + ' ' + r1(y - 6) + 'Q' + r1(x1) + ' ' + r1(y) + ' ' + r1(x1 + 8) + ' ' + r1(y) + 'H' + r1(mx - 8) + 'Q' + r1(mx) + ' ' + r1(y) + ' ' + r1(mx) + ' ' + r1(y + 6) +
      'Q' + r1(mx) + ' ' + r1(y) + ' ' + r1(mx + 8) + ' ' + r1(y) + 'H' + r1(x2 - 8) + 'Q' + r1(x2) + ' ' + r1(y) + ' ' + r1(x2) + ' ' + r1(y - 6) + '"/>';
  }
  /** Onde longitudinale : compressions et dilatations le long du ressort, perturbation dans la direction de propagation. */
  FIG.longitudinale = function () {
    var x0 = 34, x1 = 500, y = 96, k = 3, a = 0.55, s = '';
    // densité des spires : x(u) = x0 + (x1 − x0)·(u + a·sin(2πku)/(2πk)) : spires serrées quand cos(2πku) = −1
    function pos(u) { return [x0 + (x1 - x0) * (u + a * Math.sin(2 * Math.PI * k * u) / (2 * Math.PI * k)), y]; }
    s += '<rect class="wall" x="18" y="70" width="14" height="52" rx="2"/>' + coil(pos, 54, 14);
    // une compression autour de u = 1/(2k), une dilatation autour de u = 2/(2k)
    var c1 = pos(2.5 / k - 0.06)[0], c2 = pos(2.5 / k + 0.06)[0], d1 = pos(1 / k - 0.07)[0], d2 = pos(1 / k + 0.07)[0];
    s += brace(c1, c2, 126) + txt((c1 + c2) / 2, 150, 'Compression', 'middle', 'lab') + brace(d1, d2, 126) + txt((d1 + d2) / 2, 150, 'Dilatation', 'middle', 'lab');
    s += arrow(300, 40, 420, 40, 'arr', '--q-onde') + txt(500, 30, 'Direction de propagation', 'end', 'cap');
    s += arrow(62, 40, 122, 40, 'arr', '--text', true) + txt(92, 26, 'Perturbation', 'middle', 'cap');
    return svg(520, 164, 'ressort', 'Onde longitudinale le long d’un ressort : les spires se rapprochent (compression) et s’écartent (dilatation) dans la direction de propagation', s);
  };
  /** Onde transversale : une bosse se déplace le long du ressort, la perturbation est perpendiculaire à la propagation. */
  FIG.transversale = function () {
    var x0 = 34, x1 = 500, y = 110, cx = 214, s = '';
    function pos(u) { var x = x0 + (x1 - x0) * u; return [x, y - 46 * Math.exp(-Math.pow((x - cx) / 44, 2))]; }
    s += '<rect class="wall" x="18" y="84" width="14" height="52" rx="2"/>' + coil(pos, 46, 9);
    s += arrow(cx, 98, cx, 34, 'arr', '--text', true) + txt(cx - 14, 44, 'Perturbation', 'end', 'cap');
    s += arrow(330, 72, 450, 72, 'arr', '--q-onde') + txt(500, 58, 'Direction de propagation', 'end', 'cap');
    return svg(520, 140, 'ressort', 'Onde transversale le long d’un ressort : la bosse se déplace vers la droite, chaque spire monte puis redescend, perpendiculairement à la propagation', s);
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

    /* ---- période et fréquence (cours III.1 et III.2) ---- */
    // contextes : unité de la période donnée, fréquences réalistes
    var PER = [
      { n: 'Le vibreur fait osciller l’extrémité d’une corde', fs: [5, 10, 20, 25, 40, 50], tu: 'ms' },
      { n: 'Un haut-parleur émet un son', fs: [100, 200, 250, 400, 500, 800, 1000, 2000], tu: 'ms' },
      { n: 'Un émetteur d’ultrasons (détecteur de distance) vibre', fs: [20000, 25000, 40000, 50000], tu: 'us' },
      { n: 'Une bouée est soulevée par la houle', fs: [0.1, 0.125, 0.2, 0.25], tu: 's' }
    ];
    function periode() {
      var c = pick(PER), f = pick(c.fs), Ts = 1 / f, Tu = sig(Ts / FACT[c.tu], 6), v = rng();
      if (v < 0.2 && c.tu !== 'us') {
        // nombre de motifs par seconde : la définition de la fréquence
        var dur = pick([2, 4, 5, 10]), nb = f * dur;
        if (nb >= 2 && nb === Math.round(nb)) {
          return {
            type: 'Fréquence : motifs par seconde', ref: 'c-periode', ask: ask('la fréquence f', 'hertz (Hz)'), unit: 'Hz', answer: f,
            html: '<p>' + c.n + ' : on compte ' + m('n = ' + T(nb, 4)) + ' motifs en ' + m(Qt + ' = ' + q(dur, 's')) + '.</p><p>Calcule la fréquence ' + m(Qf) + '.</p>',
            traps: [{ value: dur / nb, msg: 'Ça, c’est la <b>période</b> (la durée d’un motif). La fréquence est le nombre de motifs <b>par seconde</b> : ' + m(Qf + ' = \\dfrac{n}{' + Qt + '}') + '.' },
              { value: nb, msg: 'Le compte porte sur ' + T(dur) + ' s : divise par la durée pour avoir le nombre de motifs par seconde.' }],
            solution: steps(['La fréquence est le nombre de motifs répétés par seconde.', m(Qf + ' = \\dfrac{' + T(nb, 4) + '}{' + T(dur) + '} = ' + q(f, 'Hz', 4)) + '.'])
          };
        }
      }
      if (v < 0.6) {
        var given = Ts / FACT[c.tu];
        return {
          type: 'Fréquence à partir de la période', ref: 'c-periode', ask: ask('la fréquence f', 'hertz (Hz)'), unit: 'Hz', answer: f,
          html: '<p>' + c.n + '. La période de la perturbation vaut ' + m(QT + ' = ' + q(given, c.tu, 4)) + '.</p><p>Calcule sa fréquence ' + m(Qf) + '.</p>',
          traps: [FACT[c.tu] !== 1 ? { value: 1 / given, msg: 'La période doit être en <b>secondes</b> : ' + conv(given, c.tu, 's') + '.' } : null,
            { value: given, msg: 'La fréquence est l’inverse de la période : ' + m(Qf + ' = \\dfrac{1}{' + QT + '}') + '.' }].filter(Boolean),
          solution: steps([FACT[c.tu] !== 1 ? 'En secondes : ' + conv(given, c.tu, 's') + '.' : null,
            m(Qf + ' = \\dfrac{1}{' + QT + '}') + ', soit ' + m(Qf + ' = \\dfrac{1}{' + T(Ts, 4) + '} = ' + q(f, 'Hz', 4)) + '.'])
        };
      }
      return {
        type: 'Période à partir de la fréquence', ref: 'c-periode', ask: ask('la période T', NAME[c.tu]), unit: TXT[c.tu], answer: Tu,
        html: '<p>' + c.n + ' à la fréquence ' + m(Qf + ' = ' + q(f, 'Hz', 4)) + '.</p><p>Calcule la période ' + m(QT) + ' de la perturbation, en ' + TXT[c.tu] + '.</p>',
        traps: [FACT[c.tu] !== 1 ? { value: Ts, msg: m(QT + ' = \\dfrac{1}{' + Qf + '}') + ' donne des <b>secondes</b> : convertis en ' + TXT[c.tu] + '.' } : null,
          { value: f, msg: 'La période est l’inverse de la fréquence : ' + m(QT + ' = \\dfrac{1}{' + Qf + '}') + '.' }].filter(Boolean),
        solution: steps([m(QT + ' = \\dfrac{1}{' + Qf + '}') + ', soit ' + m(QT + ' = \\dfrac{1}{' + T(f, 4) + '} = ' + q(Ts, 's', 4)) + '.',
          FACT[c.tu] !== 1 ? 'En ' + TXT[c.tu] + ' : ' + m(QT + ' = ' + q(Tu, c.tu, 4)) + '.' : null])
      };
    }

    /* ---- longueur d'onde et célérité : c = λ / T = λ × f (cours III.3 et III.4) ---- */
    // { contexte, c (m·s⁻¹), fréquences (Hz), unité de λ, unité de f à l'écrit }
    var LAM = [
      { n: 'Un son se propage dans l’air', c: 340, fs: [170, 340, 425, 440, 680, 850, 1700], lu: 'm', fu: 'Hz' },
      { n: 'Un son se propage dans l’eau', c: 1500, fs: [500, 750, 1000, 1500, 3000], lu: 'm', fu: 'Hz' },
      { n: 'Une sonde d’échographie émet des ultrasons dans les tissus mous', c: 1540, fs: [1e6, 2e6, 3.5e6, 5e6], lu: 'mm', fu: 'MHz' },
      { n: 'Une onde se propage le long d’une corde', c: [2, 4, 5, 8, 10, 12], fs: [2, 4, 5, 10, 20], lu: 'cm', fu: 'Hz' },
      { n: 'La houle se propage à la surface de la mer', c: [6, 7.5, 9, 12], Ts: [6, 8, 10, 12], lu: 'm', fu: 'Hz' }
    ];
    function lamSetup() {
      var s = pick(LAM), c = Array.isArray(s.c) ? pick(s.c) : s.c, f, Tper, byT;
      if (s.Ts) { Tper = pick(s.Ts); f = 1 / Tper; byT = true; } else { f = pick(s.fs); Tper = 1 / f; byT = s.fu === 'Hz' && f < 50 && rng() < 0.5; }
      var lam = c / f;
      return { s: s, c: c, f: f, T: Tper, byT: byT, lam: lam };
    }
    function fGiven(d) { return d.byT ? m(QT + ' = ' + q(d.T, 's', 4)) : m(Qf + ' = ' + q(d.f / FACT[d.s.fu], d.s.fu, 4)); }
    function longueur() {
      var d = lamSetup(), lu = d.s.lu, ans = sig(d.lam / FACT[lu], 6), fSI = d.f;
      var traps = [
        { value: d.c * fSI / FACT[lu], msg: 'On <b>divise</b> la célérité par la fréquence : ' + m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ' (ou ' + m(QL + ' = ' + Qc + ' \\times ' + QT) + ').' },
        { value: fSI / d.c / FACT[lu], msg: 'C’est l’inverse : ' + m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + '.' },
        lu !== 'm' ? { value: d.lam, msg: m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ' donne des <b>mètres</b> : convertis en ' + TXT[lu] + '.' } : null,
        d.s.fu !== 'Hz' ? { value: d.c / (fSI / FACT[d.s.fu]) / FACT[lu], msg: 'La fréquence doit être en <b>hertz</b> : ' + conv(fSI / FACT[d.s.fu], d.s.fu, 'Hz') + '.' } : null
      ].filter(Boolean);
      var law = d.byT ? m(QL + ' = ' + Qc + ' \\times ' + QT) + ', soit ' + m(QL + ' = ' + T(d.c, 4) + ' \\times ' + T(d.T, 4) + ' = ' + q(d.lam, 'm', 4))
        : m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ', soit ' + m(QL + ' = \\dfrac{' + T(d.c, 4) + '}{' + T(fSI, 4) + '} = ' + q(d.lam, 'm', 4));
      return {
        type: 'Longueur d’onde', ref: 'c-celerite', ask: ask('la longueur d’onde λ', NAME[lu]), unit: TXT[lu], answer: ans, traps: traps,
        html: '<p>' + d.s.n + ' avec la célérité ' + m(Qc + ' = ' + q(d.c, 'c', 4)) + '. ' + (d.byT ? 'La période vaut ' : 'La fréquence vaut ') + fGiven(d) + '.</p><p>Calcule la longueur d’onde ' + m(QL) + ', en ' + TXT[lu] + '.</p>',
        solution: steps(['De ' + m(Qc + ' = \\dfrac{' + QL + '}{' + QT + '}') + ', on tire ' + m(QL + ' = ' + Qc + ' \\times ' + QT) + ' ; comme ' + m(QT + ' = \\dfrac{1}{' + Qf + '}') + ', ' + m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + '.',
          d.s.fu !== 'Hz' && !d.byT ? 'En hertz : ' + conv(fSI / FACT[d.s.fu], d.s.fu, 'Hz') + '.' : null,
          law + (lu !== 'm' ? ', soit ' + m(QL + ' = ' + q(ans, lu, 4)) : '') + '.'])
      };
    }
    function celerite() {
      var d = lamSetup(), lu = d.s.lu, lamU = sig(d.lam / FACT[lu], 6);
      var traps = [
        d.byT ? { value: d.lam * d.T, msg: m(Qc + ' = \\dfrac{' + QL + '}{' + QT + '}') + ' : on <b>divise</b> par la période.' } : { value: d.lam / d.f, msg: m(Qc + ' = ' + QL + ' \\times ' + Qf) + ' : on <b>multiplie</b> par la fréquence.' },
        lu !== 'm' ? { value: lamU * d.f, msg: 'La longueur d’onde doit être en <b>mètres</b> : ' + conv(lamU, lu, 'm') + '.' } : null,
        d.s.fu !== 'Hz' && !d.byT ? { value: d.lam * d.f / FACT[d.s.fu], msg: 'La fréquence doit être en <b>hertz</b> : ' + conv(d.f / FACT[d.s.fu], d.s.fu, 'Hz') + '.' } : null
      ].filter(Boolean);
      return {
        type: 'Célérité à partir de λ', ref: 'c-celerite', ask: ask('la célérité c', 'm·s⁻¹'), unit: 'm·s⁻¹', answer: d.c, traps: traps,
        html: '<p>' + d.s.n.replace(/ avec.*$/, '') + '. La longueur d’onde vaut ' + m(QL + ' = ' + q(lamU, lu, 4)) + ' et ' + (d.byT ? 'la période ' : 'la fréquence ') + fGiven(d) + '.</p><p>Calcule la célérité ' + m(Qc) + ' de l’onde.</p>',
        solution: steps([lu !== 'm' ? 'En mètres : ' + conv(lamU, lu, 'm') + '.' : null, d.s.fu !== 'Hz' && !d.byT ? 'En hertz : ' + conv(d.f / FACT[d.s.fu], d.s.fu, 'Hz') + '.' : null,
          d.byT ? m(Qc + ' = \\dfrac{' + QL + '}{' + QT + '}') + ', soit ' + m(Qc + ' = \\dfrac{' + T(d.lam, 4) + '}{' + T(d.T, 4) + '} = ' + q(d.c, 'c', 4)) + '.'
            : m(Qc + ' = \\dfrac{' + QL + '}{' + QT + '} = ' + QL + ' \\times ' + Qf) + ', soit ' + m(Qc + ' = ' + T(d.lam, 4) + ' \\times ' + T(d.f, 4) + ' = ' + q(d.c, 'c', 4)) + '.'])
      };
    }

    /* ---- célérité, distance et durée : c = d / Δt (cours III.4) ---- */
    // { contexte : d (unité du, valeurs), c (m·s⁻¹), Δt (unité tu) }
    var DIST = [
      { k: 'micros', c: 340, du: 'm', ds: [0.34, 0.68, 1.02, 1.36, 1.7, 3.4], tu: 'ms',
        n: function (d, dt) { return 'Deux microphones A et B sont alignés avec un haut-parleur, à ' + d + ' l’un de l’autre. Le son atteint B ' + dt + ' après A.'; }, what: 'le son dans l’air' },
      { k: 'hydro', c: 1500, du: 'm', ds: [3, 6, 15, 30, 45], tu: 'ms',
        n: function (d, dt) { return 'Deux hydrophones (micros sous-marins) sont à ' + d + ' l’un de l’autre. Le cri d’un dauphin atteint le second ' + dt + ' après le premier.'; }, what: 'le son dans l’eau' },
      { k: 'rail', c: 5000, du: 'm', ds: [100, 250, 500, 1000], tu: 'ms',
        n: function (d, dt) { return 'On frappe un rail en acier. Un capteur placé à ' + d + ' du choc détecte la vibration ' + dt + ' plus tard.'; }, what: 'l’onde dans l’acier' },
      { k: 'seisme', c: 6000, du: 'km', ds: [60, 120, 240, 300, 360], tu: 's',
        n: function (d, dt) { return 'Les ondes P d’un séisme atteignent une station sismique située à ' + d + ' de l’épicentre ' + dt + ' après la secousse.'; }, what: 'les ondes P' },
      { k: 'corde', c: [2, 4, 5, 8], du: 'm', ds: [2, 4, 6, 8], tu: 's',
        n: function (d, dt) { return 'Une perturbation parcourt ' + d + ' le long d’une corde tendue en ' + dt + '.'; }, what: 'la perturbation' }
    ];
    function distSetup(list) {
      var s = pick(list || DIST), c = Array.isArray(s.c) ? pick(s.c) : s.c, du = pick(s.ds), d = du * FACT[s.du], dt = d / c;
      return { s: s, c: c, du: du, d: d, dt: dt, dtu: sig(dt / FACT[s.tu], 6) };
    }
    function celDist() {
      var x = distSetup(), s = x.s;
      var traps = [
        { value: x.dt / x.d, msg: 'C’est l’inverse : ' + m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ', la distance divisée par la durée.' },
        { value: x.d * x.dt, msg: m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ' : on <b>divise</b> la distance par la durée.' },
        FACT[s.tu] !== 1 ? { value: x.d / x.dtu, msg: 'La durée doit être en <b>secondes</b> : ' + conv(x.dtu, s.tu, 's') + '.' } : null,
        FACT[s.du] !== 1 ? { value: x.du / x.dt, msg: 'La distance doit être en <b>mètres</b> : ' + conv(x.du, s.du, 'm') + '.' } : null
      ].filter(Boolean);
      return {
        type: 'Célérité : distance et durée', ref: 'c-celerite', ask: ask('la célérité c', 'm·s⁻¹'), unit: 'm·s⁻¹', answer: x.c, traps: traps,
        html: '<p>' + s.n(m(Qd + ' = ' + q(x.du, s.du, 4)), m(Qt + ' = ' + q(x.dtu, s.tu, 4))) + '</p><p>Calcule la célérité ' + m(Qc) + ' de ' + s.what + '.</p>',
        solution: steps([FACT[s.du] !== 1 ? 'En mètres : ' + conv(x.du, s.du, 'm') + '.' : null, FACT[s.tu] !== 1 ? 'En secondes : ' + conv(x.dtu, s.tu, 's') + '.' : null,
          m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ', soit ' + m(Qc + ' = \\dfrac{' + T(x.d, 4) + '}{' + T(x.dt, 4) + '} = ' + q(x.c, 'c', 4)) + '.'])
      };
    }
    // distance parcourue d = c × Δt : contextes où l'on mesure une durée
    var PARC = [
      { c: 340, dts: [2, 3, 4.5, 6, 9], du: 'm', n: function (dt) { return 'Pendant un orage, on entend le tonnerre ' + dt + ' après avoir vu l’éclair. La lumière arrive presque instantanément ; le son se propage dans l’air à ' + m(Qc + ' = ' + q(340, 'c')) + '.'; }, what: 'la distance ' + m(Qd) + ' entre l’orage et l’observateur' },
      { c: 1500, dts: [2, 4, 8, 10], du: 'km', n: function (dt) { return 'Un sous-marin capte le chant d’une baleine ' + dt + ' après son émission. Le son se propage dans l’eau à ' + m(Qc + ' = ' + q(1500, 'c', 4)) + '.'; }, what: 'la distance ' + m(Qd) + ' entre la baleine et le sous-marin' },
      { c: 6000, dts: [10, 15, 25, 40], du: 'km', n: function (dt) { return 'Les ondes P d’un séisme, de célérité ' + m(Qc + ' = ' + q(6000, 'c', 4)) + ', atteignent une station ' + dt + ' après la secousse.'; }, what: 'la distance ' + m(Qd) + ' entre l’épicentre et la station' },
      { c: 1540, dts: [20, 40, 50, 65], du: 'cm', tu: 'us', n: function (dt) { return 'Une impulsion d’ultrasons traverse un organe (tissus mous, ' + m(Qc + ' = ' + q(1540, 'c', 4)) + ') en ' + dt + '.'; }, what: 'l’épaisseur ' + m(Qd) + ' de l’organe' }
    ];
    function distance() {
      var s = pick(PARC), tu = s.tu || 's', dtu = pick(s.dts), dt = dtu * FACT[tu], d = s.c * dt, ans = sig(d / FACT[s.du], 6);
      var traps = [
        { value: s.c / dt / FACT[s.du], msg: m(Qd + ' = ' + Qc + ' \\times ' + Qt) + ' : on <b>multiplie</b> la célérité par la durée.' },
        FACT[s.du] !== 1 ? { value: d, msg: 'Le calcul donne des <b>mètres</b> : convertis en ' + TXT[s.du] + '.' } : null,
        FACT[tu] !== 1 ? { value: s.c * dtu / FACT[s.du], msg: 'La durée doit être en <b>secondes</b> : ' + conv(dtu, tu, 's') + '.' } : null
      ].filter(Boolean);
      return {
        type: 'Distance parcourue', ref: 'c-celerite', ask: ask(s.what.replace(/\\\(.*?\\\) /, ''), NAME[s.du]), unit: TXT[s.du], answer: ans, traps: traps,
        html: '<p>' + s.n(m(Qt + ' = ' + q(dtu, tu, 4))) + '</p><p>Calcule ' + s.what + ', en ' + TXT[s.du] + '.</p>',
        solution: steps([FACT[tu] !== 1 ? 'En secondes : ' + conv(dtu, tu, 's') + '.' : null,
          'De ' + m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ', on tire ' + m(Qd + ' = ' + Qc + ' \\times ' + Qt) + ', soit ' + m(Qd + ' = ' + T(s.c, 4) + ' \\times ' + T(dt, 4) + ' = ' + q(d, 'm', 4)) +
            (FACT[s.du] !== 1 ? ', soit ' + m(q(ans, s.du, 4)) : '') + '.'])
      };
    }
    // durée de propagation Δt = d / c
    var DUREE = [
      { n: 'La lumière du Soleil parcourt ' + m(Qd + ' = ' + q(1.50e11, 'm')) + ' jusqu’à la Terre, à la célérité ' + m(Qc + ' = ' + q(C_LUMIERE, 'c')) + ' (dans le vide).', d: 1.50e11, c: C_LUMIERE, tu: 's', what: 'la durée du trajet' },
      { n: 'Un signal radio est envoyé de la Terre vers la Lune, à ' + m(Qd + ' = ' + q(3.84e8, 'm')) + ', à la célérité ' + m(Qc + ' = ' + q(C_LUMIERE, 'c')) + '.', d: 3.84e8, c: C_LUMIERE, tu: 's', what: 'la durée du trajet' },
      { n: 'La houle se propage à ' + m(Qc + ' = ' + q(7.5, 'c')) + ' et doit parcourir ' + m(Qd + ' = ' + q(27, 'km')) + ' jusqu’à la côte.', d: 27000, c: 7.5, tu: 's', what: 'la durée du trajet' },
      { n: 'Dans un stade, le son des haut-parleurs parcourt ' + m(Qd + ' = ' + q(170, 'm')) + ' dans l’air (' + m(Qc + ' = ' + q(340, 'c')) + ') avant d’atteindre le dernier rang.', d: 170, c: 340, tu: 'ms', what: 'le retard du son' },
      { n: 'Une impulsion d’ultrasons traverse ' + m(Qd + ' = ' + q(7.7, 'cm')) + ' de tissus mous (' + m(Qc + ' = ' + q(1540, 'c', 4)) + ').', d: 0.077, c: 1540, tu: 'us', what: 'la durée de la traversée' },
      { n: 'Le son d’une explosion sous-marine parcourt ' + m(Qd + ' = ' + q(4.5, 'km')) + ' dans l’eau (' + m(Qc + ' = ' + q(1500, 'c', 4)) + ').', d: 4500, c: 1500, tu: 's', what: 'la durée du trajet' }
    ];
    function duree() {
      var s = pick(DUREE), dt = s.d / s.c, ans = sig(dt / FACT[s.tu], 6);
      var traps = [
        { value: s.c / s.d / FACT[s.tu], msg: 'C’est l’inverse : ' + m(Qt + ' = \\dfrac{' + Qd + '}{' + Qc + '}') + '.' },
        { value: s.d * s.c / FACT[s.tu], msg: m(Qt + ' = \\dfrac{' + Qd + '}{' + Qc + '}') + ' : on <b>divise</b> la distance par la célérité.' },
        FACT[s.tu] !== 1 ? { value: dt, msg: 'Le calcul donne des <b>secondes</b> : convertis en ' + TXT[s.tu] + '.' } : null
      ].filter(Boolean);
      return {
        type: 'Durée de propagation', ref: 'c-celerite', ask: ask(s.what + ' Δt', NAME[s.tu]), unit: TXT[s.tu], answer: ans, traps: traps,
        html: '<p>' + s.n + '</p><p>Calcule ' + s.what + ' ' + m(Qt) + ', en ' + TXT[s.tu] + '.</p>',
        solution: steps(['De ' + m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ', on tire ' + m(Qt + ' = \\dfrac{' + Qd + '}{' + Qc + '}') + ', avec ' + m(Qd) + ' en mètres.',
          m(Qt + ' = \\dfrac{' + T(s.d, 4) + '}{' + T(s.c, 4) + '} = ' + q(dt, 's', 4)) + (FACT[s.tu] !== 1 ? ', soit ' + m(q(ans, s.tu, 4)) : '') + '.'])
      };
    }

    /* ---- lectures graphiques (cours III : figures du cours) ---- */
    function lecture() {
      var v = pick(['lambda', 'lambda', 'freq', 'retard']);
      if (v === 'lambda') {
        var lam = pick([0.4, 0.6, 0.8, 1.2, 1.6, 2]), step = lam / 4, x0 = step * pick([1, 2, 3]);
        var withF = rng() < 0.5, f = pick([2, 2.5, 4, 5, 10]), c = lam * f;
        var fig = FIG.spatial({ lambda: lam, step: step, tick: step * 2, x0: x0, periods: 3, dim: false, unit: 'm',
          label: 'Amplitude d’une onde le long d’une corde, en fonction de la distance, en mètres, à un instant donné' });
        var base = '<p>Le graphique montre l’amplitude d’une onde le long d’une corde, à un instant donné.</p><figure class="fig-wrap">' + fig + '</figure>';
        if (!withF) {
          return {
            type: 'Lire une longueur d’onde', ref: 'c-lambda', ask: ask('la longueur d’onde λ', 'mètres (m)'), unit: 'm', answer: lam, figure: { kind: 'spatial', lambda: lam },
            html: base + '<p>Mesure la longueur d’onde ' + m(QL) + '.</p>',
            traps: [{ value: lam / 2, msg: 'Entre une crête et le creux suivant, il n’y a qu’une <b>demi</b>-longueur d’onde : mesure entre deux <b>crêtes</b> consécutives.' },
              { value: 3 * lam, msg: 'Le graphique montre plusieurs motifs : λ est la longueur d’<b>un seul</b> motif.' }],
            solution: steps(['La longueur d’onde est la distance entre deux crêtes consécutives (deux cycles consécutifs).', 'Une crête à ' + m(q(x0, 'm', 4)) + ', la suivante à ' + m(q(x0 + lam, 'm', 4)) + ' : ' + m(QL + ' = ' + T(x0 + lam, 4) + ' - ' + T(x0, 4) + ' = ' + q(lam, 'm', 4)) + '.',
              'Plus précis : on mesure 3 motifs et on divise par 3.'])
          };
        }
        return {
          type: 'Lire λ, puis calculer c', ref: 'c-celerite', ask: ask('la célérité c', 'm·s⁻¹'), unit: 'm·s⁻¹', answer: c, figure: { kind: 'spatial', lambda: lam },
          html: base + '<p>Le vibreur qui crée l’onde a la fréquence ' + m(Qf + ' = ' + q(f, 'Hz')) + '. Mesure la longueur d’onde, puis calcule la célérité ' + m(Qc) + ' de l’onde.</p>',
          traps: [{ value: lam / 2 * f, msg: 'Ta longueur d’onde est trop petite de moitié : λ se mesure entre deux <b>crêtes</b> consécutives, pas entre une crête et un creux.' },
            { value: lam / f, msg: m(Qc + ' = ' + QL + ' \\times ' + Qf) + ' : on <b>multiplie</b> par la fréquence.' }],
          solution: steps(['Lecture : deux crêtes consécutives sont séparées de ' + m(QL + ' = ' + q(lam, 'm', 4)) + '.', m(Qc + ' = \\dfrac{' + QL + '}{' + QT + '} = ' + QL + ' \\times ' + Qf) + ', soit ' + m(Qc + ' = ' + T(lam, 4) + ' \\times ' + T(f) + ' = ' + q(c, 'c', 4)) + '.'])
        };
      }
      if (v === 'freq') {
        var per = pick([2, 2.5, 4, 5, 8, 10]), st = per / 4;
        var figT = FIG.temporal({ T: per, step: st, tick: st * 2, x0: st * pick([1, 2]), periods: 3, dim: false, unit: 'ms',
          label: 'Perturbation reçue par un microphone au cours du temps, en millisecondes' });
        var fq = 1000 / per;
        return {
          type: 'Lire une période, calculer f', ref: 'c-periode', ask: ask('la fréquence f', 'hertz (Hz)'), unit: 'Hz', answer: fq, figure: { kind: 'temporal', T: per },
          html: '<p>Un microphone enregistre un son. Le graphique montre la perturbation qu’il reçoit au cours du temps.</p><figure class="fig-wrap">' + figT + '</figure><p>Mesure la période ' + m(QT) + ', puis calcule la fréquence ' + m(Qf) + ' du son.</p>',
          traps: [{ value: 1 / per, msg: 'La période lue est en <b>millisecondes</b> : ' + conv(per, 'ms', 's') + ' avant de calculer ' + m(Qf + ' = \\dfrac{1}{' + QT + '}') + '.' },
            { value: 500 / per, msg: 'Tu as pris une demi-période (d’un maximum au minimum suivant) : la période sépare deux <b>maximums</b> consécutifs.' }],
          solution: steps(['Lecture : deux maximums consécutifs sont séparés de ' + m(QT + ' = ' + q(per, 'ms', 4)) + ', soit ' + m(q(per / 1000, 's', 4)) + '.', m(Qf + ' = \\dfrac{1}{' + QT + '}') + ', soit ' + m(Qf + ' = \\dfrac{1}{' + T(per / 1000, 4) + '} = ' + q(fq, 'Hz', 4)) + '.'])
        };
      }
      // retard entre deux points : lecture de Δt sur les deux signaux, puis c = d / Δt
      var med = pick([{ c: 340, n: 'microphones', w: 'l’air' }, { c: 1500, n: 'hydrophones', w: 'l’eau' }]), dtm = pick([2, 3, 4, 5, 6]), t0 = pick([1, 2]);
      var dd = med.c * dtm / 1000;
      var figR = FIG.retard({ t0: t0, dt: dtm, step: 1, tick: 1, width: 1, xmax: t0 + dtm + 3, dim: false, unit: 'ms',
        label: 'Signaux reçus par les capteurs A et B au cours du temps, en millisecondes : la même impulsion, décalée' });
      return {
        type: 'Lire un retard, calculer c', ref: 'c-retard', ask: ask('la célérité c', 'm·s⁻¹'), unit: 'm·s⁻¹', answer: med.c, figure: { kind: 'retard', dt: dtm },
        html: '<p>Deux ' + med.n + ' A et B, distants de ' + m(Qd + ' = ' + q(dd, 'm', 4)) + ', enregistrent le même claquement dans ' + med.w + '.</p><figure class="fig-wrap">' + figR + '</figure><p>Mesure le retard ' + m(Qt) + ' de B sur A, puis calcule la célérité ' + m(Qc) + ' du son.</p>',
        traps: [{ value: dd / dtm, msg: 'Le retard lu est en <b>millisecondes</b> : ' + conv(dtm, 'ms', 's') + '.' },
          { value: dtm / 1000 / dd, msg: 'C’est l’inverse : ' + m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + '.' }],
        solution: steps(['Lecture : l’impulsion commence à ' + m(q(t0, 'ms')) + ' en A et à ' + m(q(t0 + dtm, 'ms')) + ' en B : ' + m(Qt + ' = ' + q(dtm, 'ms')) + ', soit ' + m(q(dtm / 1000, 's')) + '.',
          m(Qc + ' = \\dfrac{' + Qd + '}{' + Qt + '}') + ', soit ' + m(Qc + ' = \\dfrac{' + T(dd, 4) + '}{' + T(dtm / 1000, 4) + '} = ' + q(med.c, 'c', 4)) + '.'])
      };
    }

    /* ---- classer une onde (cours I.2 et II) ---- */
    var ONDES = [
      { n: 'le son d’une guitare', t: 'L', why: 'le son a besoin d’un milieu matériel (l’air) ; les tranches d’air sont comprimées puis dilatées dans la direction de propagation' },
      { n: 'une vague à la surface de l’eau', t: 'T', why: 'l’eau monte et descend (verticalement) pendant que la vague avance (horizontalement)' },
      { n: 'l’onde le long d’une corde secouée de haut en bas', t: 'T', why: 'chaque point de la corde monte et descend, perpendiculairement à la corde' },
      { n: 'la compression qui parcourt un ressort tendu', t: 'L', why: 'les spires se rapprochent et s’écartent dans la direction du ressort, celle de la propagation' },
      { n: 'la « ola » dans un stade', t: 'T', why: 'les spectateurs se lèvent et se rassoient (verticalement) pendant que la ola fait le tour du stade (horizontalement)' },
      { n: 'les ondes P d’un séisme (compressions de la roche)', t: 'L', why: 'la roche est comprimée et dilatée dans la direction de propagation' },
      { n: 'les ultrasons d’une échographie', t: 'L', why: 'ce sont des ondes sonores : compressions et dilatations dans la direction de propagation' },
      { n: 'la lumière d’une lampe', t: 'EM', why: 'la lumière se propage aussi dans le vide, sans milieu matériel' },
      { n: 'le signal Wi-Fi d’une box', t: 'EM', why: 'c’est une onde radio : elle n’a pas besoin de milieu pour se propager' },
      { n: 'le rayonnement d’un four à micro-ondes', t: 'EM', why: 'les micro-ondes sont des ondes électromagnétiques' }
    ];
    var KIND = { L: 'mécanique et longitudinale', T: 'mécanique et transversale', EM: 'électromagnétique' };
    function classer() {
      var o = pick(ONDES), kinds = ['L', 'T', 'EM'];
      var why = { L: 'Une onde longitudinale : la perturbation est dans la <b>même direction</b> que la propagation.', T: 'Une onde transversale : la perturbation est <b>perpendiculaire</b> à la direction de propagation.', EM: 'Une onde électromagnétique se propage sans milieu matériel (dans le vide aussi).' };
      return mcq({ type: 'Classer une onde', ref: o.t === 'EM' ? 'c-types' : 'c-long-trans', html: '<p>Quel est le type de l’onde suivante : <b>' + o.n + '</b> ?</p>',
        solution: '<p>Une onde <b>' + KIND[o.t] + '</b> : ' + o.why + '.</p>' },
      KIND[o.t], kinds.filter(function (k) { return k !== o.t; }).map(function (k) { return { html: KIND[k], why: why[k] + ' Ici, ' + o.why + '.' }; }));
    }

    /* ---- célérité selon le milieu (tableau du cours) ---- */
    function milieu() {
      var v = pick(['vite', 'vide', 'compare']);
      if (v === 'vite') {
        return mcq({ type: 'Célérité et milieu', ref: 'c-milieu', html: '<p>Dans quel milieu le son se propage-t-il le plus vite ?</p>',
          solution: '<p>Dans <b>les os</b> : de 2 000 à 4 000 m·s⁻¹, contre 1 540 m·s⁻¹ dans les tissus mous, 1 500 m·s⁻¹ dans l’eau et 340 m·s⁻¹ dans l’air. La célérité dépend du milieu.</p>' },
        'les os', [{ html: 'l’air', why: 'C’est dans l’air que le son est le plus lent du tableau : 340 m·s⁻¹.' }, { html: 'l’eau', why: '1 500 m·s⁻¹ dans l’eau : plus vite que dans l’air, mais moins que dans les os.' }, { html: 'les tissus mous', why: '1 540 m·s⁻¹ : à peine plus que dans l’eau ; les os vont jusqu’à 4 000 m·s⁻¹.' }]);
      }
      if (v === 'vide') {
        return mcq({ type: 'Ondes mécaniques', ref: 'c-types', html: '<p>Dans l’espace, deux astronautes sans radio, éloignés l’un de l’autre, ne peuvent pas s’entendre. Pourquoi ?</p>',
          solution: '<p>Le son est une onde <b>mécanique</b> : il a besoin d’un milieu matériel pour se propager, et il ne se propage pas dans le vide.</p>' },
        'le son a besoin d’un milieu matériel et ne se propage pas dans le vide', [
          { html: 'le son est trop lent dans le vide', why: 'Le son ne se propage pas du tout dans le vide : il lui faut de la matière (air, eau, solide).' },
          { html: 'le son est une onde électromagnétique', why: 'Une onde électromagnétique, comme la radio, se propage dans le vide : c’est pour ça que les astronautes utilisent la radio.' },
          { html: 'il fait trop froid dans l’espace', why: 'La température n’y est pour rien : il n’y a pas de milieu matériel pour transmettre la perturbation.' }]);
      }
      // même distance dans deux milieux
      var A = MILIEUX[0], B = pick(MILIEUX.slice(1, 3)), d = pick([300, 600, 1500, 3000]), tA = d / A.c, tB = d / B.c;
      return {
        type: 'Célérité et milieu', ref: 'c-milieu', ask: 'Donne le rapport (sans unité), à 3 chiffres significatifs.', unit: '', answer: tA / tB,
        html: '<p>Un son parcourt ' + m(Qd + ' = ' + q(d, 'm', 4)) + ', une fois dans l’air (' + m(Qc + ' = ' + q(A.c, 'c', 4)) + '), une fois dans ' + B.n + ' (' + m(Qc + ' = ' + q(B.c, 'c', 4)) + ').</p><p>Combien de fois la durée du trajet dans l’air est-elle plus grande que dans ' + B.n + ' ?</p>',
        traps: [{ value: tB / tA, msg: 'C’est l’inverse : le son est plus <b>lent</b> dans l’air, il y met donc plus de temps.' }],
        solution: steps([m(Qt + '_{\\text{air}} = \\dfrac{' + T(d, 4) + '}{' + T(A.c) + '} = ' + q(tA, 's', 3)) + ' et ' + m(Qt + '_{\\text{' + B.k + '}} = \\dfrac{' + T(d, 4) + '}{' + T(B.c, 4) + '} = ' + q(tB, 's', 3)) + '.',
          'Rapport : ' + m('\\dfrac{' + T(tA, 3) + '}{' + T(tB, 3) + '} = \\dfrac{' + T(B.c, 4) + '}{' + T(A.c) + '} \\approx ' + T(tA / tB, 3)) + '.'])
      };
    }

    /* ---- vocabulaire et énoncés du cours ---- */
    var CONCEPTS = [
      function () { return mcq({ type: 'Définition d’une onde', ref: 'c-onde', html: '<p>Une onde est la propagation d’une perturbation :</p>', solution: '<p><b>Sans transport de matière mais avec transport d’énergie</b>. Au passage d’une vague, une bouée monte et redescend mais reste au même endroit : la matière ne voyage pas, l’énergie si.</p>' },
        'sans transport de matière mais avec transport d’énergie', [{ html: 'avec transport de matière et d’énergie', why: 'Une bouée soulevée par une vague reste à la même place : la matière n’est pas transportée.' }, { html: 'sans transport de matière ni d’énergie', why: 'Une onde transporte de l’énergie : un son trop fort peut abîmer le tympan, une vague peut renverser un bateau.' }, { html: 'avec transport de matière mais sans énergie', why: 'C’est l’inverse : l’énergie voyage, pas la matière.' }]); },
      function () { return mcq({ type: 'Ondes mécaniques', ref: 'c-types', html: '<p>Une onde mécanique :</p>', solution: '<p>A besoin d’un <b>milieu matériel</b> pour se propager (son, onde le long d’une corde, vague).</p>' },
        'a besoin d’un milieu matériel pour se propager', [{ html: 'se propage aussi dans le vide', why: 'Ce sont les ondes <b>électromagnétiques</b> qui se propagent dans le vide.' }, { html: 'est une variation des champs électrique et magnétique', why: 'Ça, c’est une onde électromagnétique (la lumière, par exemple).' }]); },
      function () { return mcq({ type: 'Ondes électromagnétiques', ref: 'c-types', html: '<p>La lumière du Soleil traverse le vide de l’espace pour arriver jusqu’à nous. C’est donc une onde :</p>', solution: '<p><b>Électromagnétique</b> : elle n’a pas besoin de milieu pour se propager ; elle s’accompagne d’une variation des champs électrique et magnétique.</p>' },
        'électromagnétique', [{ html: 'mécanique', why: 'Une onde mécanique ne se propage pas dans le vide.' }, { html: 'sonore', why: 'Le son est une onde mécanique : il ne traverse pas le vide.' }]); },
      function () { return mcq({ type: 'Unités', ref: 'c-periode', html: '<p>La fréquence ' + m(Qf) + ' s’exprime en :</p>', solution: '<p>En <b>hertz</b> (Hz) : un nombre de motifs par seconde.</p>' },
        'hertz (Hz)', [{ html: 'secondes (s)', why: 'C’est l’unité de la <b>période</b> ' + m(QT) + '.' }, { html: 'mètres (m)', why: 'C’est l’unité de la <b>longueur d’onde</b> ' + m(QL) + '.' }, { html: 'm·s⁻¹', why: 'C’est l’unité de la <b>célérité</b> ' + m(Qc) + '.' }]); },
      function () { return mcq({ type: 'Unités', ref: 'c-lambda', html: '<p>La longueur d’onde ' + m(QL) + ' s’exprime en :</p>', solution: '<p>En <b>mètres</b> (m) : c’est une distance.</p>' },
        'mètres (m)', [{ html: 'secondes (s)', why: 'C’est l’unité de la <b>période</b> : λ est une distance, pas une durée.' }, { html: 'hertz (Hz)', why: 'C’est l’unité de la <b>fréquence</b>.' }, { html: 'm·s⁻¹', why: 'C’est l’unité de la <b>célérité</b>.' }]); },
      function () { return mcq({ type: 'Longueur d’onde', ref: 'c-lambda', html: '<p>Sur le graphique de l’amplitude en fonction de la distance parcourue, la longueur d’onde ' + m(QL) + ' est :</p>', solution: '<p>La distance entre deux cycles consécutifs, par exemple entre <b>deux crêtes consécutives</b>.</p>' },
        'la distance entre deux crêtes consécutives', [{ html: 'la distance entre une crête et le creux suivant', why: 'Ce n’est qu’une <b>demi</b>-longueur d’onde.' }, { html: 'la hauteur d’une crête', why: 'La hauteur d’une crête, c’est l’amplitude, pas la longueur d’onde.' }, { html: 'la durée entre deux crêtes', why: 'Une durée entre deux motifs, c’est la <b>période</b> ' + m(QT) + ' (sur un graphique en fonction du temps).' }]); },
      function () { return mcq({ type: 'Célérité', ref: 'c-milieu', html: '<p>Pourquoi préfère-t-on le mot « célérité » au mot « vitesse » pour une onde ?</p>', solution: '<p>Le mot vitesse est associé au <b>déplacement de matière</b> (une automobile, une particule) ; une onde se propage sans transport de matière.</p>' },
        'parce qu’une onde ne transporte pas de matière', [{ html: 'parce qu’une onde va plus vite qu’un objet', why: 'Le son dans l’air (340 m·s⁻¹) est plus lent qu’un avion supersonique : la raison est ailleurs.' }, { html: 'parce que la célérité ne se mesure pas en m·s⁻¹', why: 'La célérité se mesure bien en m·s⁻¹, comme une vitesse.' }]); },
      function () { return mcq({ type: 'Célérité', ref: 'c-milieu', html: '<p>La célérité d’une onde mécanique dépend :</p>', solution: '<p><b>Du milieu</b> dans lequel elle se propage et de <b>la nature</b> de l’onde : le son va à 340 m·s⁻¹ dans l’air, 1 500 m·s⁻¹ dans l’eau.</p>' },
        'du milieu de propagation et de la nature de l’onde', [{ html: 'seulement de la fréquence de la source', why: 'Dans l’air, un son grave et un son aigu arrivent en même temps : la célérité dépend du milieu.' }, { html: 'de la distance déjà parcourue', why: 'Dans un milieu donné, la célérité reste la même tout au long du trajet.' }]); },
      function () { return mcq({ type: 'Fréquence et longueur d’onde', ref: 'c-celerite', html: '<p>Dans l’air, la célérité du son ne change pas. Si la fréquence d’un son double, sa longueur d’onde :</p>', solution: '<p>Elle est <b>divisée par 2</b> : ' + m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ' avec ' + m(Qc) + ' constante.</p>' },
        'est divisée par 2', [{ html: 'double', why: m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ' : la fréquence est au dénominateur.' }, { html: 'ne change pas', why: 'La célérité ne change pas, mais ' + m(QL + ' = \\dfrac{' + Qc + '}{' + Qf + '}') + ' dépend de la fréquence.' }]); }
    ];
    function concept() { return pick(CONCEPTS)(); }

    /* ---------- tirage ---------- */
    var RAW = { periode: periode, longueur: longueur, celerite: celerite, celDist: celDist, distance: distance, duree: duree, lecture: lecture, classer: classer, milieu: milieu, concept: concept };
    /** Un piège à moins de 3 % de la bonne réponse se confondrait avec un arrondi : on l'écarte ; deux pièges égaux : un seul. */
    function tag(kind, o) {
      o.kind = kind;
      if (o.traps) {
        var seen = [];
        o.traps = o.traps.filter(function (t) {
          if (!t || !isFinite(t.value) || Math.abs(t.value - o.answer) <= 0.03 * Math.abs(o.answer)) return false;
          if (seen.some(function (v) { return Math.abs(v - t.value) <= 0.015 * Math.abs(v) + 1e-15; })) return false;
          seen.push(t.value);
          return true;
        });
      }
      return o;
    }
    var KINDS = {};
    Object.keys(RAW).forEach(function (k) { KINDS[k] = function () { return tag(k, RAW[k]()); }; });
    var WEIGHTS = { periode: 3, longueur: 3, celerite: 3, celDist: 3, distance: 2, duree: 2, lecture: 3, classer: 2, milieu: 1, concept: 2 };
    var last = null;
    /** Question d'entraînement : tirage pondéré, jamais deux fois le même type de suite. */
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
      return [pts(pick(['concept', 'classer']), 2), pts('periode', 2), pts('longueur', 3), pts('celerite', 2), pts('celDist', 3),
        pts(pick(['distance', 'duree']), 3), pts('lecture', 3), pts(pick(['classer', 'milieu']), 2)];
    }
    return { training: training, exam: exam, kinds: KINDS };
  }

  return { make: make, EXAM_QUESTIONS: EXAM_QUESTIONS, FIG: FIG, MILIEUX: MILIEUX, C_LUMIERE: C_LUMIERE };
});
