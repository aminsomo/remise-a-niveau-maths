// Tests unitaires de l'accueil (assets/home.js) : catalogue matière → niveau → tronc commun / spécialité.
// Lancer : node --test tests/js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const H = require('../../assets/home.js');

const ROOT = path.resolve(__dirname, '..', '..');
const manifest = JSON.parse(/\/\* BEGIN-JSON \*\/([\s\S]*)\/\* END-JSON \*\//
  .exec(fs.readFileSync(path.join(ROOT, 'assets', 'chapters.js'), 'utf8'))[1]);

const ch = (slug, extra) => Object.assign({ slug, title: slug.toUpperCase(), summary: 'résumé ' + slug, tags: [] }, extra);
const LEVELS = [{ id: '1re', title: 'Première STI2D', short: 'Première' }, { id: 'tle', title: 'Terminale STI2D', short: 'Terminale' }, { id: 'prepa', title: 'Vers la prépa', short: 'Prépa' }];
const TRACKS = [{ id: 'tc', title: 'Tronc commun' }, { id: 'spe', title: 'Spécialité' }];
function course(subjects, matieres) {
  return {
    levels: LEVELS, tracks: TRACKS, subjects,
    matieres: matieres || [{ id: 'maths', title: 'Mathématiques' }, { id: 'physique', title: 'Physique-chimie' }, { id: 'philo', title: 'Philosophie', levels: ['tle'] }]
  };
}

test('seuls les chapitres publiés apparaissent', () => {
  const c = course([{ id: 'physique-1re', matiere: 'physique', level: '1re', track: 'spe', chapters: [
    ch('a', { published: true }), ch('b', { published: false }), ch('c'), ch('d', { published: true })
  ] }]);
  const phys = H.catalog(c).find((m) => m.id === 'physique');
  const g = phys.levels[0].groups[0];
  assert.deepEqual(g.chapters.map((x) => x.slug), ['a', 'd'], '« published » absent ou false : caché');
  assert.deepEqual(g.chapters.map((x) => x.num), [1, 2], 'numérotation continue parmi les chapitres affichés');
  assert.equal(phys.total, 2);
});

test('les URL restent celles des dossiers actuels', () => {
  const c = course([{ id: 'maths', matiere: 'maths', level: 'tle', chapters: [ch('suites', { published: true, track: 'tc' })] }]);
  const row = H.catalog(c)[0].levels[1].groups[0].chapters[0];
  assert.equal(row.href, 'maths/suites.html');
  assert.equal(row.key, 'maths/suites');
});

test('tronc commun et spécialité séparés, dans l’ordre des parcours', () => {
  const c = course([{ id: 'maths-1re', matiere: 'maths', level: '1re', chapters: [
    ch('derivees', { published: true, track: 'spe' }), ch('suites', { published: true, track: 'tc' }), ch('stats', { published: true, track: 'tc' })
  ] }]);
  const lv = H.catalog(c)[0].levels[0];
  assert.deepEqual(lv.groups.map((g) => g.track), ['tc', 'spe']);
  assert.deepEqual(lv.groups.map((g) => g.title), ['Tronc commun', 'Spécialité']);
  assert.deepEqual(lv.groups[0].chapters.map((x) => x.slug), ['suites', 'stats']);
});

test('le parcours du dossier sert par défaut, le chapitre peut le préciser', () => {
  const c = course([{ id: 'physique-1re', matiere: 'physique', level: '1re', track: 'spe', chapters: [
    ch('a', { published: true }), ch('b', { published: true, track: 'tc' })
  ] }]);
  const groups = H.catalog(c)[1].levels[0].groups;
  assert.deepEqual(groups.map((g) => [g.track, g.chapters.length]), [['tc', 1], ['spe', 1]]);
});

test('un parcours sans chapitre publié reste annoncé (bientôt disponible)', () => {
  const c = course([{ id: 'maths', matiere: 'maths', level: 'tle', chapters: [
    ch('suites', { published: false, track: 'tc' }), ch('exp', { published: true, track: 'spe' })
  ] }]);
  const lv = H.catalog(c)[0].levels[1];
  assert.equal(lv.available, true);
  assert.deepEqual(lv.groups.map((g) => [g.track, g.chapters.length, g.complete]), [['tc', 0, false], ['spe', 1, false]]);
});

test('« complete » retire le « bientôt disponible » de la section', () => {
  const sub = (complete) => course([{ id: 'maths-1re', matiere: 'maths', level: '1re', complete, chapters: [
    ch('a', { published: true, track: 'tc' }), ch('b', { published: true, track: 'spe' })
  ] }]);
  assert.deepEqual(H.catalog(sub([])).map((m) => m)[0].levels[0].groups.map((g) => g.complete), [false, false]);
  assert.deepEqual(H.catalog(sub(['spe']))[0].levels[0].groups.map((g) => g.complete), [false, true]);
  assert.deepEqual(H.catalog(sub(true))[0].levels[0].groups.map((g) => g.complete), [true, true]);
  assert.deepEqual(H.catalog(sub(undefined))[0].levels[0].groups.map((g) => g.complete), [false, false]);
});

test('niveau sans chapitre publié et matière sans niveau ouvert : bientôt disponibles', () => {
  const c = course([
    { id: 'physique-1re', matiere: 'physique', level: '1re', track: 'spe', chapters: [ch('a', { published: true })] },
    { id: 'physique', matiere: 'physique', level: 'tle', track: 'spe', chapters: [ch('meca')] },
    { id: 'maths', matiere: 'maths', level: 'tle', chapters: [ch('suites', { track: 'tc' })] }
  ]);
  const [maths, phys, philo] = H.catalog(c);
  assert.deepEqual(phys.levels.map((l) => [l.id, l.available]), [['1re', true], ['tle', false], ['prepa', false]]);
  assert.equal(phys.available, true);
  assert.equal(phys.firstLevel, '1re');
  assert.equal(maths.available, false, 'aucun chapitre publié');
  assert.equal(maths.firstLevel, null);
  assert.equal(philo.available, false, 'matière à venir, sans dossier');
  assert.deepEqual(philo.levels.map((l) => l.id), ['tle'], 'une matière peut restreindre ses niveaux');
});

test('ajouter une matière ou un niveau = ajouter une entrée', () => {
  const c = course([{ id: 'si-1re', matiere: 'si', level: '1re', chapters: [ch('cdc', { published: true })] }],
    [{ id: 'si', title: 'Ingénierie', levels: ['1re', 'bts'] }]);
  c.levels = LEVELS.concat({ id: 'bts', title: 'BTS', short: 'BTS' });
  const [si] = H.catalog(c);
  assert.equal(si.available, true);
  assert.deepEqual(si.levels.map((l) => [l.short, l.available]), [['Première', true], ['BTS', false]]);
  assert.equal(si.levels[0].groups[0].title, null, 'pas de parcours : liste sans intertitre');
});

test('progression : chapitres terminés comptés par groupe, niveau et matière', () => {
  const c = course([{ id: 'physique-1re', matiere: 'physique', level: '1re', track: 'spe', chapters: [
    ch('a', { published: true }), ch('b', { published: true }), ch('c', { published: false })
  ] }]);
  const done = new Set(['physique-1re/b', 'physique-1re/c']);
  const phys = H.catalog(c, (k) => done.has(k))[1];
  assert.deepEqual(phys.levels[0].groups[0].chapters.map((x) => x.done), [false, true]);
  assert.equal(phys.levels[0].done, 1, 'un chapitre caché terminé ne compte pas');
  assert.equal(phys.done, 1);
});

test('description du niveau : celle du dossier, sinon celle du niveau', () => {
  const c = course([{ id: 'physique-1re', matiere: 'physique', level: '1re', desc: 'Spé PCM, partie physique.', chapters: [ch('a', { published: true })] }]);
  c.levels = [{ id: '1re', title: 'Première', desc: 'Générique.' }, { id: 'tle', title: 'Terminale', desc: 'Générique Tle.' }];
  const phys = H.catalog(c)[1];
  assert.equal(phys.levels[0].desc, 'Spé PCM, partie physique.');
  assert.equal(phys.levels[1].desc, 'Générique Tle.');
});

test('resolveHash : dossier, matière-niveau, matière', () => {
  const c = course([{ id: 'physique-1re', matiere: 'physique', level: '1re', chapters: [] }, { id: 'maths', matiere: 'maths', level: 'tle', chapters: [] }]);
  assert.deepEqual(H.resolveHash(c, '#physique'), { matiere: 'physique', level: null });
  assert.deepEqual(H.resolveHash(c, '#physique-1re'), { matiere: 'physique', level: '1re' });
  assert.deepEqual(H.resolveHash(c, '#maths'), { matiere: 'maths', level: 'tle' }, 'le dossier « maths » (Terminale) prime sur la matière homonyme');
  assert.deepEqual(H.resolveHash(c, '#maths-tle'), { matiere: 'maths', level: 'tle' });
  assert.deepEqual(H.resolveHash(c, '#philo-tle'), { matiere: 'philo', level: 'tle' });
  assert.equal(H.resolveHash(c, '#inconnu'), null);
  assert.equal(H.resolveHash(c, ''), null);
  assert.equal(H.resolveHash(c, '#%E0%A4%A'), null, 'ancre mal encodée : pas d’exception');
});

test('manifeste réel : seuls les chapitres refaits de Physique 1re sont publiés', () => {
  const cat = H.catalog(manifest);
  assert.deepEqual(cat.map((m) => [m.id, m.available]),
    [['maths', false], ['physique', true], ['ingenierie', false], ['philosophie', false]]);
  const phys = cat.find((m) => m.id === 'physique');
  assert.deepEqual(phys.levels.map((l) => [l.id, l.available]), [['1re', true], ['tle', false], ['prepa', false]]);
  const g = phys.levels[0].groups;
  assert.equal(g.length, 1);
  assert.equal(g[0].track, 'spe');
  assert.equal(g[0].complete, false, 'Physique 1re pas terminée : « bientôt disponible » affiché');
  assert.deepEqual(g[0].chapters.map((x) => x.slug), [
    'energie-enjeux', 'energie-interne', 'energie-chimique', 'combustions', 'electricite-continu', 'electricite-variable',
    'energie-electrique', 'solutions-aqueuses', 'oxydoreduction', 'ondes', 'ondes-sonores', 'ondes-electromagnetiques'
  ]);
  // les ancres des pages de chapitre (barre du haut) mènent toutes à une matière connue
  for (const s of manifest.subjects) assert.equal(H.resolveHash(manifest, '#' + s.id).matiere, s.matiere, s.id);
});
