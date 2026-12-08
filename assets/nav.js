/* ==========================================================================
   Navigation à étages de la barre du haut (pages au design system).
   Remplace la rangée de liens « Maths 1re · Physique 1re · … » par un bouton
   qui indique où l'on est et ouvre un panneau : matière → niveau → tronc
   commun / spécialité → chapitres. Même classement que l'accueil
   (CourseHome.catalog, assets/home.js, à charger avant).
   - pick(cat, want) : fonction pure (tests : tests/js/nav.test.js).
   - mount(document) : rendu et interactions (navigateur seulement).
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.CourseNav = api;
    if (root.document) api.mount(root.document);
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function find(list, pred) {
    for (var i = 0; i < (list || []).length; i++) if (pred(list[i])) return list[i];
    return null;
  }

  /**
   * Sélection affichée : { matiere, level, group }. `want` = { matiere, level, track, key }.
   * Un étage demandé mais indisponible se rabat sur le premier ouvert ; `key` (chapitre en
   * cours) désigne son groupe quand aucun `track` n'est demandé.
   */
  function pick(cat, want) {
    want = want || {};
    var m = find(cat, function (x) { return x.id === want.matiere && x.available; }) || find(cat, function (x) { return x.available; });
    if (!m) return null;
    var l = find(m.levels, function (x) { return x.id === want.level && x.available; }) || find(m.levels, function (x) { return x.available; });
    var has = function (g) { return !!find(g.chapters, function (c) { return c.key === want.key; }); };
    var g = (want.track !== undefined && find(l.groups, function (x) { return x.track === want.track; })) ||
      find(l.groups, has) || find(l.groups, function (x) { return x.chapters.length > 0; });
    return { matiere: m, level: l, group: g };
  }

  /**
   * Chemin affiché sur le bouton : [matière, niveau, parcours] de la page ouverte, d'après le
   * manifeste. Vrai même quand rien n'est encore publié dans cette matière.
   */
  function trail(course, key) {
    var parts = String(key || '').split('/');
    var s = find(course.subjects, function (x) { return x.id === parts[0]; });
    if (!s) return [];
    var m = find(course.matieres, function (x) { return x.id === s.matiere; });
    var l = find(course.levels, function (x) { return x.id === s.level; });
    var c = find(s.chapters, function (x) { return x.slug === parts[1]; });
    var t = find(course.tracks, function (x) { return x.id === ((c && c.track) || s.track); });
    return [m && m.title, l && (l.short || l.title), t && t.title].filter(Boolean);
  }

  var CHEVRON = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9.5l6 6 6-6"/></svg>';

  function mount(doc) {
    var win = doc.defaultView;
    var bar = doc.querySelector('.topbar');
    if (!bar || !win || !win.COURSE || !win.CourseHome) return;
    var COURSE = win.COURSE, store = win.Course && win.Course.store;
    var ROOT = doc.body.dataset.root || '';
    var key = doc.body.dataset.chapter || '';
    var folder = key.split('/')[0];
    var subject = find(COURSE.subjects, function (s) { return s.id === folder; });
    var cat = win.CourseHome.catalog(COURSE, function (k) { return store ? store.get('done:' + k) === '1' : false; });
    var here = { matiere: subject && subject.matiere, level: subject && subject.level, key: key };
    var sel = pick(cat, here);
    if (!sel) return;

    function h(tag, attrs, children) {
      var e = doc.createElement(tag);
      Object.keys(attrs || {}).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'text') e.textContent = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'class') e.className = v;
        else e.setAttribute(k, v === true ? '' : v);
      });
      (children || []).forEach(function (c) { if (c) e.appendChild(c); });
      return e;
    }

    /* bouton : le chemin du chapitre en cours (version courte sur téléphone) */
    var path = trail(COURSE, key);
    if (!path.length) path = ['Les cours'];
    var short = (subject && subject.short) || path[0];
    var crumbs = h('span', { class: 'crumbs', 'aria-hidden': 'true' });
    path.forEach(function (p, i) {
      if (i) crumbs.appendChild(h('span', { class: 'crumb-sep', text: '›' }));
      crumbs.appendChild(h('span', { class: 'crumb', text: p }));
    });
    var trigger = h('button', {
      type: 'button', class: 'floors-trigger', 'aria-expanded': 'false', 'aria-controls': 'floors-panel',
      'aria-label': 'Changer de cours (ici : ' + path.join(', ') + ')',
      style: '--hue:var(--ds-hue-' + ((subject && subject.color) || sel.matiere.color) + ')'
    }, [
      h('span', { class: 'floors-dot', 'aria-hidden': 'true' }), crumbs,
      h('span', { class: 'crumb-short', 'aria-hidden': 'true', text: short }),
      h('span', { class: 'floors-chevron', html: CHEVRON })
    ]);
    var body = h('div', { class: 'floors-body' });
    var panel = h('div', { class: 'floors-panel', id: 'floors-panel', role: 'region', 'aria-label': 'Choisir un cours', hidden: true }, [body]);
    var nav = h('nav', { class: 'floors', 'aria-label': 'Matières' }, [trigger, panel]);

    /* un étage : un titre et une rangée de choix */
    function floor(name, label, items, current, onPick) {
      var row = h('div', { class: 'floor-row', role: 'group', 'aria-label': label });
      items.forEach(function (it) {
        var off = it.off;
        var b = h('button', {
          type: 'button', class: 'floor-btn', 'data-floor': name, 'data-id': String(it.id),
          'aria-pressed': String(it.id === current), disabled: off
        }, [h('span', { text: it.text }), off ? h('small', { text: 'bientôt' }) : null]);
        b.addEventListener('click', function () { onPick(it.id); });
        row.appendChild(b);
      });
      return h('div', { class: 'floor' }, [h('p', { class: 'floor-label', 'aria-hidden': 'true', text: label }), row]);
    }

    function render(want) {
      sel = pick(cat, want);
      var m = sel.matiere, l = sel.level, g = sel.group;
      panel.style.setProperty('--hue', 'var(--ds-hue-' + m.color + ')');
      body.textContent = '';
      var go = function (floorName, next) {
        render(next);
        var again = body.querySelector('[data-floor="' + floorName + '"][aria-pressed="true"]');
        if (again) again.focus();
      };
      body.appendChild(floor('matiere', 'Matière', cat.map(function (x) {
        return { id: x.id, text: x.title, off: !x.available };
      }), m.id, function (id) { go('matiere', { matiere: id, level: l.id, key: key }); }));
      body.appendChild(floor('level', 'Niveau', m.levels.map(function (x) {
        return { id: x.id, text: x.short, off: !x.available };
      }), l.id, function (id) { go('level', { matiere: m.id, level: id, key: key }); }));
      if (g && g.title) {
        body.appendChild(floor('track', 'Parcours', l.groups.map(function (x) {
          return { id: x.track, text: x.title, off: !x.chapters.length };
        }), g.track, function (id) { go('track', { matiere: m.id, level: l.id, track: id }); }));
      }
      var list = h('ol', { class: 'floor-chapters', 'aria-label': 'Chapitres' });
      (g ? g.chapters : []).forEach(function (c) {
        var on = c.key === key;
        list.appendChild(h('li', null, [
          h('a', { class: 'floor-chapter' + (c.done ? ' is-done' : ''), href: ROOT + c.href, 'aria-current': on ? 'page' : null }, [
            h('span', { class: 'floor-num', text: (c.num < 10 ? '0' : '') + c.num }),
            h('span', { class: 'floor-title', text: c.title }),
            c.done ? h('span', { class: 'floor-done', text: '✓' }) : null,
            c.done ? h('span', { class: 'sr-only', text: 'terminé' }) : null
          ])
        ]));
      });
      body.appendChild(list);
      body.appendChild(h('a', { class: 'floors-home', href: ROOT + 'index.html', text: 'Toutes les matières' }));
    }

    function setOpen(open) {
      if (open) render(here); // on repart toujours du chapitre en cours
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (!open) return;
      var cur = body.querySelector('[aria-current="page"]');
      if (cur) {
        var list = cur.closest('.floor-chapters');
        list.scrollTop = Math.max(0, cur.parentNode.offsetTop - list.clientHeight / 2);
      }
    }
    trigger.addEventListener('click', function () { setOpen(panel.hidden); });
    // composedPath : un bouton d'étage est déjà remplacé quand le clic arrive au document
    doc.addEventListener('click', function (e) { if (!panel.hidden && e.composedPath().indexOf(nav) < 0) setOpen(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); trigger.focus(); }
    });
    nav.addEventListener('focusout', function (e) { if (e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false); });

    /* la rangée de liens et le menu du téléphone laissent la place */
    var old = bar.querySelector('.site-nav'), menu = bar.querySelector('.menu-btn');
    bar.classList.add('has-floors');
    bar.insertBefore(nav, old || bar.querySelector('.icon-btn'));
    if (old) old.remove();
    if (menu) menu.remove();
  }

  return { pick: pick, trail: trail, mount: mount };
});
