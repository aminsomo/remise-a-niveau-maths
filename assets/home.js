/* ==========================================================================
   Accueil — catalogue des matières, généré depuis assets/chapters.js
   - catalog(course, isDone) : fonction pure (tests : tests/js/home.test.js).
     Range les chapitres publiés : matière → niveau → tronc commun / spécialité.
     Une matière ou un niveau de plus = une entrée de plus dans le manifeste.
   - resolveHash(course, hash) : carte et niveau à ouvrir pour une ancre
     (#physique, #physique-1re…), y compris les liens des pages de chapitre.
   - mount(document) : rendu et interactions (navigateur seulement).
   Les dossiers et les URL des chapitres ne changent pas : la séparation
   tronc commun / spécialité n'existe que dans l'interface.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.CourseHome = api;
    if (root.document) api.mount(root.document);
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function find(list, pred) {
    for (var i = 0; i < (list || []).length; i++) if (pred(list[i])) return list[i];
    return null;
  }
  function isComplete(subject, track) {
    if (subject.complete === true) return true;
    return Array.isArray(subject.complete) && subject.complete.indexOf(track) >= 0;
  }

  /**
   * Catalogue affiché sur l'accueil.
   * Seuls les chapitres `"published": true` y figurent. Un groupe (tronc commun, spécialité)
   * existe dès qu'un chapitre du manifeste en relève, publié ou non : il annonce alors
   * « Bientôt disponible » tant que la section n'est pas marquée complète (`complete`).
   * Un niveau sans chapitre publié, et une matière sans niveau ouvert, sont « bientôt disponibles ».
   */
  function catalog(course, isDone) {
    isDone = isDone || function () { return false; };
    var levels = course.levels || [], tracks = course.tracks || [], subjects = course.subjects || [];
    var order = tracks.map(function (t) { return t.id; });
    return (course.matieres || []).map(function (m) {
      var ids = m.levels || levels.map(function (l) { return l.id; });
      var lv = ids.map(function (id) {
        var level = find(levels, function (l) { return l.id === id; }) || { id: id, title: id };
        var groups = [], descs = [];
        subjects.forEach(function (s) {
          if (s.matiere !== m.id || s.level !== id) return;
          if (s.desc) descs.push(s.desc);
          s.chapters.forEach(function (c) {
            var t = c.track || s.track || null;
            var g = find(groups, function (x) { return x.track === t; });
            if (!g) {
              var tr = t && find(tracks, function (x) { return x.id === t; });
              g = { track: t, title: tr ? tr.title : null, chapters: [], complete: true, done: 0 };
              groups.push(g);
            }
            if (!isComplete(s, t)) g.complete = false;
            if (c.published !== true) return;
            var key = s.id + '/' + c.slug, done = !!isDone(key);
            g.chapters.push({
              key: key, href: s.id + '/' + c.slug + '.html', slug: c.slug, title: c.title, summary: c.summary,
              num: g.chapters.length + 1, done: done
            });
            if (done) g.done++;
          });
        });
        groups.sort(function (a, b) { return order.indexOf(a.track) - order.indexOf(b.track); });
        var total = 0, done = 0;
        groups.forEach(function (g) { total += g.chapters.length; done += g.done; });
        return {
          id: id, title: level.title, short: level.short || level.title, desc: descs.join(' ') || level.desc || '',
          available: total > 0, groups: groups, total: total, done: done
        };
      });
      var open = lv.filter(function (l) { return l.available; });
      var total = 0, done = 0;
      lv.forEach(function (l) { total += l.total; done += l.done; });
      return {
        id: m.id, title: m.title, desc: m.desc || '', icon: m.icon || m.id, color: m.color || m.id,
        available: open.length > 0, levels: lv, total: total, done: done,
        firstLevel: open.length ? open[0].id : null
      };
    });
  }

  /**
   * Ancre → { matiere, level }. Ordre : id de dossier (physique-1re, maths : liens de la barre du haut
   * des pages de chapitre), puis « matière-niveau » (maths-tle : ancre écrite par l'accueil), puis id de matière.
   */
  function resolveHash(course, hash) {
    var h = String(hash || '').replace(/^#/, '');
    try { h = decodeURIComponent(h); } catch (e) { /* ancre mal encodée : gardée telle quelle */ }
    if (!h) return null;
    var s = find(course.subjects, function (x) { return x.id === h; });
    if (s) return { matiere: s.matiere, level: s.level };
    var hit = null;
    (course.matieres || []).forEach(function (x) {
      (course.levels || []).forEach(function (l) { if (!hit && x.id + '-' + l.id === h) hit = { matiere: x.id, level: l.id }; });
    });
    if (hit) return hit;
    var m = find(course.matieres, function (x) { return x.id === h; });
    return m ? { matiere: m.id, level: null } : null;
  }

  /* ---------- rendu (navigateur) ---------- */
  var GLYPHS = {
    maths: '<path d="M15.6 4.4c-1.9-.7-3.4.1-3.9 2.6L9.9 17c-.5 2.5-2 3.3-3.9 2.6"/><path d="M8 11.5h7.5"/>',
    physique: '<path d="M2.5 12c1.6-4.2 3.2-4.2 4.8 0s3.2 4.2 4.8 0 3.2-4.2 4.8 0 3.2 4.2 4.6 0"/>',
    ingenierie: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
    philosophie: '<path d="M6 7h4.5v4.3c0 3-1.4 4.9-4 5.9M13.5 7H18v4.3c0 3-1.4 4.9-4 5.9"/>',
    prepa: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3.5 2.2 7.5 2.2 11 0v-4.5"/>'
  };
  var UI = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M6 12.5l4 4L18 8"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function svg(paths, cls) {
    return '<svg class="' + (cls || 'ico') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths + '</svg>';
  }
  function plural(n, one, many) { return n + ' ' + (n > 1 ? many : one); }

  function mount(doc) {
    var host = doc.getElementById('subjects');
    var win = doc.defaultView;
    if (!host || !win || !win.COURSE) return;
    var COURSE = win.COURSE, store = win.Course && win.Course.store;
    var isDone = function (k) { return store ? store.get('done:' + k) === '1' : false; };
    var cat = catalog(COURSE, isDone);
    var reduce = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    doc.documentElement.classList.add('js-home');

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
      (children || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return e;
    }
    function ms(name) {
      var v = parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue(name));
      return isNaN(v) ? 0 : v;
    }

    /* statistiques du haut de page */
    var total = 0, done = 0;
    cat.forEach(function (m) { total += m.total; done += m.done; });
    var st = doc.getElementById('stat-chapters'); if (st) st.textContent = total;
    var sd = doc.getElementById('stat-done'); if (sd) sd.textContent = done;

    var entries = {}, openId = null;

    cat.forEach(function (m, i) {
      var hue = 'var(--ds-hue-' + m.color + ', var(--ds-text-2))';
      var pct = m.total ? Math.round(100 * m.done / m.total) : 0;
      var icon = h('span', { class: 'app-icon', html: svg(GLYPHS[m.icon] || GLYPHS.maths) });
      var card = h('article', {
        class: 'subject-card' + (m.available ? '' : ' is-soon'), 'data-matiere': m.id, 'data-reveal': true,
        style: '--hue:' + hue + ';--i:' + i
      });
      if (!m.available) {
        card.appendChild(h('div', { class: 'subject-face' }, [
          h('span', { class: 'subject-top' }, [icon, h('span', { class: 'chip chip-soon', text: 'Bientôt disponible' })]),
          h('span', { class: 'subject-bottom' }, [
            h('h3', { class: 'subject-title', text: m.title }),
            h('span', { class: 'subject-desc', text: m.desc })
          ])
        ]));
        host.appendChild(card);
        entries[m.id] = { m: m, card: card };
        return;
      }
      var openLevels = m.levels.filter(function (l) { return l.available; }).map(function (l) { return l.short; });
      var trigger = h('button', {
        type: 'button', class: 'subject-face', id: 'carte-' + m.id, 'aria-expanded': 'false', 'aria-controls': 'panneau-' + m.id
      }, [
        h('span', { class: 'subject-top' }, [icon, h('span', { class: 'chip chip-open', html: '<span class="chip-label">Ouvrir</span>' + svg(UI.plus) })]),
        h('span', { class: 'subject-bottom' }, [
          h('span', { class: 'subject-title', text: m.title }),
          h('span', { class: 'subject-desc', text: m.desc }),
          h('span', { class: 'subject-meta' }, [
            h('span', { text: plural(m.total, 'chapitre', 'chapitres') + ' · ' + openLevels.join(', ') }),
            h('span', { class: 'meter', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + pct + '%' })])
          ])
        ])
      ]);
      card.appendChild(h('h3', { class: 'sr-only', text: m.title }));
      card.appendChild(trigger);

      /* panneau dépliant : onglets de niveau, puis tronc commun / spécialité */
      var seg = h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Niveaux de ' + m.title }, [
        h('span', { class: 'seg-indicator', 'aria-hidden': 'true' })
      ]);
      var panes = h('div', { class: 'level-panes' });
      var tabs = [];
      m.levels.forEach(function (l) {
        var tabId = 'onglet-' + m.id + '-' + l.id, paneId = 'niveau-' + m.id + '-' + l.id;
        var tab = h('button', {
          type: 'button', role: 'tab', class: 'seg-tab', id: tabId, 'data-level': l.id,
          'aria-selected': 'false', tabindex: '-1', disabled: !l.available, 'aria-controls': l.available ? paneId : null
        }, [h('span', { text: l.short })]);
        if (!l.available) tab.appendChild(h('small', { text: 'bientôt' }));
        seg.appendChild(tab);
        tabs.push(tab);
        if (!l.available) return;
        var pane = h('div', { role: 'tabpanel', class: 'level-pane', id: paneId, 'aria-labelledby': tabId, tabindex: '0', hidden: true });
        if (l.desc) pane.appendChild(h('p', { class: 'level-desc', text: l.desc }));
        var groups = h('div', { class: 'groups', 'data-count': String(l.groups.length) });
        var row = 0;
        l.groups.forEach(function (g) {
          var list = h('ol', { class: 'chapter-list' });
          g.chapters.forEach(function (c) {
            var label = (c.num < 10 ? '0' : '') + c.num;
            list.appendChild(h('li', { style: '--i:' + (row++) }, [
              h('a', { class: 'chapter-row' + (c.done ? ' is-done' : ''), href: c.href, 'data-key': c.key }, [
                h('span', { class: 'row-num', text: label }),
                h('span', { class: 'row-text' }, [
                  h('span', { class: 'row-title', text: c.title }),
                  h('span', { class: 'row-summary', text: c.summary })
                ]),
                h('span', { class: 'row-end', html: c.done ? svg(UI.check, 'ico ico-done') + '<span class="sr-only">terminé</span>' : svg(UI.arrow) })
              ])
            ]));
          });
          if (!g.complete) {
            list.appendChild(h('li', { class: 'soon-row', style: '--i:' + (row++) }, [
              h('span', { class: 'soon-dot', 'aria-hidden': 'true' }),
              h('span', { text: g.chapters.length ? 'D\'autres chapitres arrivent bientôt' : 'Bientôt disponible' })
            ]));
          }
          var meta = g.chapters.length ? plural(g.chapters.length, 'chapitre', 'chapitres') + ' · ' + plural(g.done, 'terminé', 'terminés') : 'En préparation';
          groups.appendChild(h('section', { class: 'group' }, [
            g.title ? h('header', { class: 'group-head' }, [h('h4', { text: g.title }), h('span', { class: 'group-meta', text: meta })]) : null,
            list
          ]));
        });
        pane.appendChild(groups);
        panes.appendChild(pane);
        tab._pane = pane;
      });
      var close = h('button', { type: 'button', class: 'panel-close', 'aria-label': 'Fermer ' + m.title, html: svg(UI.close) });
      var panel = h('div', {
        class: 'subject-panel', id: 'panneau-' + m.id, role: 'region', 'aria-labelledby': 'carte-' + m.id, hidden: true, style: '--hue:' + hue
      }, [h('div', { class: 'panel-clip' }, [h('div', { class: 'panel-body' }, [
        h('div', { class: 'panel-head' }, [seg, close]),
        panes
      ])])]);
      host.appendChild(card);
      host.appendChild(panel);

      var entry = { m: m, card: card, trigger: trigger, panel: panel, seg: seg, tabs: tabs, level: null, timer: 0 };
      entries[m.id] = entry;

      trigger.addEventListener('click', function () { toggle(m.id); });
      close.addEventListener('click', function () { setOpen(entry, false); openId = null; clearHash(); trigger.focus(); });
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { setOpen(entry, false); openId = null; clearHash(); trigger.focus(); }
      });
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () { selectLevel(entry, tab.dataset.level, true); setHash(entry); });
        tab.addEventListener('keydown', function (e) {
          var on = tabs.filter(function (t) { return !t.disabled; }), k = on.indexOf(tab), to = null;
          if (e.key === 'ArrowRight') to = on[(k + 1) % on.length];
          else if (e.key === 'ArrowLeft') to = on[(k - 1 + on.length) % on.length];
          else if (e.key === 'Home') to = on[0];
          else if (e.key === 'End') to = on[on.length - 1];
          if (!to) return;
          e.preventDefault();
          selectLevel(entry, to.dataset.level, true);
          setHash(entry);
          to.focus();
        });
      });
      // halo qui suit le pointeur (souris uniquement)
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    function placeIndicator(entry) {
      var tab = find(entry.tabs, function (t) { return t.getAttribute('aria-selected') === 'true'; });
      var ind = entry.seg.querySelector('.seg-indicator');
      if (!tab || !ind) return;
      ind.style.width = tab.offsetWidth + 'px';
      ind.style.transform = 'translate(' + tab.offsetLeft + 'px,' + tab.offsetTop + 'px)';
      ind.style.height = tab.offsetHeight + 'px';
    }
    function replay(el) {
      el.classList.remove('is-entering');
      void el.offsetWidth; // relance l'animation d'entrée des lignes
      el.classList.add('is-entering');
    }
    function selectLevel(entry, levelId, animate) {
      var l = find(entry.m.levels, function (x) { return x.id === levelId && x.available; });
      if (!l) levelId = entry.m.firstLevel;
      entry.level = levelId;
      entry.tabs.forEach(function (t) {
        var on = t.dataset.level === levelId;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (t._pane) {
          t._pane.hidden = !on;
          if (on && animate) replay(t._pane);
        }
      });
      placeIndicator(entry);
    }
    function setOpen(entry, open) {
      win.clearTimeout(entry.timer);
      entry.trigger.setAttribute('aria-expanded', String(open));
      entry.card.classList.toggle('is-open', open);
      entry.trigger.querySelector('.chip-label').textContent = open ? 'Fermer' : 'Ouvrir';
      if (open) {
        if (!entry.level) selectLevel(entry, entry.m.firstLevel, false);
        entry.panel.hidden = false;
        void entry.panel.offsetHeight; // part de l'état replié pour que la transition joue
        entry.panel.classList.add('is-open');
        placeIndicator(entry);
        var pane = entry.panel.querySelector('.level-pane:not([hidden])');
        if (pane) replay(pane);
      } else {
        entry.panel.classList.remove('is-open');
        var wait = reduce.matches ? 0 : ms('--ds-dur-slow') + 60;
        entry.timer = win.setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, wait);
      }
    }
    function reveal(entry) {
      // une fois le panneau déplié, la carte et le début du panneau doivent être à l'écran
      var wait = reduce.matches ? 0 : ms('--ds-dur-slow') * .6;
      win.setTimeout(function () {
        var r = entry.card.getBoundingClientRect(), vh = win.innerHeight || 800;
        if (r.top < 64 || r.top > vh * .45) entry.card.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
      }, wait);
    }
    function setHash(entry) {
      // « matière-niveau » : sans ambiguïté avec les dossiers (maths = Terminale), et rechargeable tel quel
      if (win.history && win.history.replaceState) win.history.replaceState(null, '', '#' + entry.m.id + '-' + entry.level);
    }
    function clearHash() {
      if (win.history && win.history.replaceState) win.history.replaceState(null, '', win.location.pathname + win.location.search);
    }
    function toggle(id, levelId) {
      var entry = entries[id];
      if (!entry || !entry.panel) return;
      if (openId === id && !levelId) { setOpen(entry, false); openId = null; clearHash(); return; }
      if (openId && openId !== id) setOpen(entries[openId], false);
      if (levelId) selectLevel(entry, levelId, openId === id);
      setOpen(entry, true);
      openId = id;
      setHash(entry);
      reveal(entry);
    }
    function fromHash() {
      var t = resolveHash(COURSE, win.location.hash);
      if (!t || !entries[t.matiere]) return;
      var entry = entries[t.matiere];
      if (entry.panel) toggle(t.matiere, t.level || entry.m.firstLevel);
      else entry.card.scrollIntoView({ block: 'center' });
    }

    if (win.ResizeObserver) {
      var ro = new win.ResizeObserver(function () { if (openId) placeIndicator(entries[openId]); });
      ro.observe(host);
    }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (openId) placeIndicator(entries[openId]); });
    win.addEventListener('hashchange', fromHash);

    /* apparition au défilement */
    var items = doc.querySelectorAll('[data-reveal]');
    if (!reduce.matches && win.IntersectionObserver) {
      var io = new win.IntersectionObserver(function (list) {
        list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      Array.prototype.forEach.call(items, function (n) { io.observe(n); });
    } else {
      Array.prototype.forEach.call(items, function (n) { n.classList.add('is-in'); });
    }
    fromHash();
  }

  return { catalog: catalog, resolveHash: resolveHash, mount: mount };
});
