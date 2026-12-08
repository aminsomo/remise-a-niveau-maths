// Tests unitaires de la navigation à étages (assets/nav.js) : étages sélectionnés.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const H = require('../../assets/home.js');
const N = require('../../assets/nav.js');

const ch = (slug, extra) => Object.assign({ slug, title: slug, summary: '', published: true }, extra);
const cat = H.catalog({
  levels: [{ id: '1re', short: 'Première' }, { id: 'tle', short: 'Terminale' }],
  tracks: [{ id: 'tc', title: 'Tronc commun' }, { id: 'spe', title: 'Spécialité' }],
  matieres: [{ id: 'vide', title: 'Vide' }, { id: 'maths', title: 'Maths' }],
  subjects: [{ id: 'm1', matiere: 'maths', level: '1re', chapters: [ch('a', { track: 'tc' }), ch('b', { track: 'spe' })] }]
});

test('le chapitre en cours désigne son parcours', () => {
  const s = N.pick(cat, { matiere: 'maths', level: '1re', key: 'm1/b' });
  assert.equal(s.group.track, 'spe');
});

test('un parcours demandé l’emporte sur le chapitre en cours', () => {
  assert.equal(N.pick(cat, { matiere: 'maths', level: '1re', track: 'tc', key: 'm1/b' }).group.track, 'tc');
});

test('un étage indisponible se rabat sur le premier ouvert', () => {
  const s = N.pick(cat, { matiere: 'vide', level: 'tle' });
  assert.deepEqual([s.matiere.id, s.level.id, s.group.track], ['maths', '1re', 'tc']);
});

test('aucune matière ouverte : pas de sélection', () => {
  assert.equal(N.pick([], {}), null);
});

test('manifeste réel : le chapitre pilote est classé en physique, Première, spécialité', () => {
  const src = fs.readFileSync(path.resolve(__dirname, '..', '..', 'assets', 'chapters.js'), 'utf8');
  const manifest = JSON.parse(/\/\* BEGIN-JSON \*\/([\s\S]*)\/\* END-JSON \*\//.exec(src)[1]);
  const s = N.pick(H.catalog(manifest), { matiere: 'physique', level: '1re', key: 'physique-1re/energie-enjeux' });
  assert.deepEqual([s.matiere.id, s.level.id, s.group.track], ['physique', '1re', 'spe']);
});

test('le bouton suit la page ouverte, même sans chapitre publié', () => {
  const course = {
    levels: [{ id: '1re', short: 'Première' }], tracks: [{ id: 'tc', title: 'Tronc commun' }],
    matieres: [{ id: 'maths', title: 'Mathématiques' }],
    subjects: [{ id: 'm1', matiere: 'maths', level: '1re', chapters: [{ slug: 'a', track: 'tc', published: false }] }]
  };
  assert.deepEqual(N.trail(course, 'm1/a'), ['Mathématiques', 'Première', 'Tronc commun']);
  assert.deepEqual(N.trail(course, 'inconnu/a'), []);
});
