// Chapitres en 6 étapes (physique-1re : energie-enjeux, energie-interne, energie-chimique, combustions, electricite-continu,
// electricite-variable, energie-electrique, solutions-aqueuses, oxydoreduction, ondes, ondes-sonores,
// ondes-electromagnetiques) : parcours complet,
// widgets « Manipuler », brouillon intégré, calculatrice d'entraînement / d'examen, aucune erreur dans la console.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const URL = 'physique-1re/energie-enjeux.html';
const KEY = 'progress:physique-1re/energie-enjeux';
// chapitres refondus : même parcours (série de 5, évaluation sur 20, validation)
const CHAPTERS = [
  { url: URL, key: 'physique-1re/energie-enjeux', widget: '#w-energie', next: /energie-interne\.html$/ },
  { url: 'physique-1re/energie-interne.html', key: 'physique-1re/energie-interne', widget: '#w-du', next: /energie-chimique\.html$/ },
  { url: 'physique-1re/energie-chimique.html', key: 'physique-1re/energie-chimique', widget: '#w-pc', next: /combustions\.html$/ },
  { url: 'physique-1re/combustions.html', key: 'physique-1re/combustions', widget: '#w-avancement', next: /electricite-continu\.html$/ },
  { url: 'physique-1re/electricite-continu.html', key: 'physique-1re/electricite-continu', widget: '#w-maille', next: /electricite-variable\.html$/ },
  { url: 'physique-1re/electricite-variable.html', key: 'physique-1re/electricite-variable', widget: '#w-creneau', next: /energie-electrique\.html$/ },
  { url: 'physique-1re/energie-electrique.html', key: 'physique-1re/energie-electrique', widget: '#w-sinus', next: /solutions-aqueuses\.html$/ },
  { url: 'physique-1re/solutions-aqueuses.html', key: 'physique-1re/solutions-aqueuses', widget: '#w-dilution', next: /oxydoreduction\.html$/ },
  { url: 'physique-1re/oxydoreduction.html', key: 'physique-1re/oxydoreduction', widget: '#w-demi', next: /ondes\.html$/ },
  { url: 'physique-1re/ondes.html', key: 'physique-1re/ondes', widget: '#w-onde', next: /ondes-sonores\.html$/ },
  { url: 'physique-1re/ondes-sonores.html', key: 'physique-1re/ondes-sonores', widget: '#w-echo', next: /ondes-electromagnetiques\.html$/ },
  { url: 'physique-1re/ondes-electromagnetiques.html', key: 'physique-1re/ondes-electromagnetiques', widget: '#w-wien', next: /mesures-incertitudes\.html$/ }
];
const SIX_STEPS = CHAPTERS.map((c) => c.url);
const ROOT = path.resolve(__dirname, '..', '..');
const manifest = JSON.parse(/\/\* BEGIN-JSON \*\/([\s\S]*)\/\* END-JSON \*\//
  .exec(fs.readFileSync(path.join(ROOT, 'assets', 'chapters.js'), 'utf8'))[1]);
const PAGES = ['index.html'].concat(...manifest.subjects.map((s) => s.chapters.map((c) => `${s.id}/${c.slug}.html`)));

async function openPage(page, url = URL) {
  await page.goto(url);
  await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}
const open = (page, url = URL) => openPage(page, url);
const progress = (page, key = KEY) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), key);
const typed = (x) => String(Number(x.toPrecision(4))).replace('.', ',');

/** Remplit les cases d'une équation à compléter (une case laissée vide vaut 1). */
async function fillCoefs(inputs, values) {
  for (let j = 0; j < values.length; j++) await inputs.nth(j).fill(values[j] === 1 && j > 0 ? '' : String(values[j]));
}
/** Donne la bonne réponse à la question d'entraînement en cours (QCM, nombre ou équation à compléter). */
async function submitRight(page) {
  const cur = await page.evaluate(() => { const c = document.querySelector('#w-drill').courseDrill.current(); return { mcq: !!c.choices, eq: !!c.equation, a: c.answer }; });
  if (cur.mcq) await page.locator('#w-drill .choice').nth(cur.a).click();
  else if (cur.eq) {
    await fillCoefs(page.locator('#w-drill .eq-fill .coef'), cur.a);
    await page.locator('#w-drill .eq-check').click();
  } else {
    await page.locator('#w-drill .answer input').fill(typed(cur.a));
    await page.locator('#w-drill .drill-check').click();
  }
}
/** Répond juste à la question d'entraînement en cours, puis passe à la suivante. */
async function answerRight(page) {
  await submitRight(page);
  await expect(page.locator('#w-drill .verdict.ok')).toBeVisible();
  await page.locator('#w-drill .verdict .btn', { hasText: 'Question suivante' }).click();
}
/** Remplit la copie : juste (ok = true) ou fausse. */
async function fillExam(page, ok) {
  const qs = await page.evaluate(() => document.querySelector('#exam').courseExam.questions().map((q) => ({ mcq: !!q.choices, eq: !!q.equation, a: q.answer, n: q.choices ? q.choices.length : 0 })));
  const cards = page.locator('#exam .exam-q');
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i], card = cards.nth(i);
    if (q.mcq) await card.locator('.choice').nth(ok ? q.a : (q.a + 1) % q.n).click();
    else if (q.eq) await fillCoefs(card.locator('.eq-fill .coef'), ok ? q.a : q.a.map((k, j) => (j === 0 ? k + 1 : k)));
    else await card.locator('input').fill(ok ? typed(q.a) : typed(q.a * 3.7));
  }
}

for (const ch of CHAPTERS) test.describe(`chapitre en 6 étapes : ${ch.key}`, () => {
  const KEY = 'progress:' + ch.key;
  const open = (page, url = ch.url) => openPage(page, url);
  test('structure : six étapes dans l’ordre, grille bento à 2 colonnes sur ordinateur, 1 sur téléphone', async ({ page }) => {
    await open(page);
    const ids = await page.locator('main section.step').evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(['cours', 'exemples', 'manipuler', 'entrainement', 'evaluation', 'validation']);
    await expect(page.locator('.steps a')).toHaveCount(6);
    const cols = await page.locator('#cours .bento').first().evaluate((b) => getComputedStyle(b).gridTemplateColumns.split(' ').length);
    const width = page.viewportSize().width;
    expect(cols).toBe(width > 860 ? 2 : 1);
    // les éléments larges prennent toute la ligne
    const w = await page.locator(ch.widget).boundingBox(), g = await page.locator('#manipuler .bento').boundingBox();
    expect(Math.abs(w.width - g.width)).toBeLessThan(2);
    // conteneur élargi sur ordinateur (1200–1280 px)
    if (width >= 1366) {
      const main = await page.locator('main.chapter').boundingBox();
      expect(main.width).toBeGreaterThan(1150);
      expect(main.width).toBeLessThanOrEqual(1280);
    }
  });

  test('parcours : série de 5 → évaluation ; < 15/20 reverrouille ; ≥ 15/20 valide', async ({ page, isMobile }) => {
    test.skip(isMobile, 'logique indépendante de l’appareil : vérifiée sur ordinateur');
    // le plus long des tests (deux séries de 5, deux copies) : 25 s seul, plus de 60 s quand toute la suite tourne en parallèle
    test.slow();
    await open(page);
    await page.evaluate((k) => localStorage.removeItem(k), KEY);
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await expect(page.locator('#exam .exam-lock h3')).toHaveText('Évaluation verrouillée');
    await expect(page.locator('.steps a[data-step="evaluation"]')).toHaveClass(/is-locked/);
    await expect(page.locator('#validation-card .btn.is-locked')).toBeDisabled();

    // une erreur casse la série
    for (let i = 0; i < 3; i++) await answerRight(page);
    expect((await progress(page, KEY)).streak).toBe(3);
    // passer une question coûte la série : il faut confirmer
    await page.locator('#w-drill .drill-new').click();
    await expect(page.locator('#w-drill .drill-new')).toContainText('série repart à 0');
    expect((await progress(page, KEY)).streak).toBe(3);
    await page.locator('#w-drill .drill-new').click();
    expect((await progress(page, KEY)).streak).toBe(0);
    for (let i = 0; i < 4; i++) await answerRight(page);
    // 5e bonne réponse : le déblocage est le bouton principal
    await submitRight(page);
    await expect(page.locator('#w-drill .verdict.unlock .v-title')).toHaveText('Évaluation débloquée !');
    await expect(page.locator('#w-drill .verdict.unlock a.btn:not(.ghost)')).toHaveText(/Passer l’évaluation/);
    await page.locator('#w-drill .verdict .btn', { hasText: 'Question suivante' }).click();
    await expect(page.locator('#exam .exam-lock h3')).toHaveText('Évaluation débloquée');
    await expect(page.locator('#w-drill .streak')).toContainText('5');

    // progression conservée après rechargement
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await expect(page.locator('#exam .exam-lock h3')).toHaveText('Évaluation débloquée');

    // copie ratée : note < 15, évaluation reverrouillée
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    await expect(page.locator('#exam .exam-q')).toHaveCount(8);
    await expect(page.locator('#ws-exam .sheet[data-exam="1"]')).toHaveCount(1);
    await fillExam(page, false);
    await page.locator('#exam .btn', { hasText: 'Rendre ma copie' }).click();
    await expect(page.locator('#exam .score.fail')).toBeVisible();
    await expect(page.locator('#exam .score.fail .review a').first()).toHaveAttribute('href', /^#c-/); // notions à revoir
    await expect(page.locator('#exam .score')).toBeFocused();
    let st = await progress(page, KEY);
    expect(st.unlocked).toBe(false);
    expect(st.lastScore).toBeLessThan(15);
    await expect(page.locator('.steps a[data-step="evaluation"]')).toHaveClass(/is-locked/);
    await expect(page.locator('#ws-train .sheet:not([data-exam])')).toHaveCount(1); // brouillon revenu en entraînement

    // nouvelle série de 5, puis copie juste
    for (let i = 0; i < 5; i++) await answerRight(page);
    await page.locator('#exam .btn', { hasText: 'Nouvelle copie' }).click();
    await fillExam(page, true);
    await page.locator('#exam .btn', { hasText: 'Rendre ma copie' }).click();
    await expect(page.locator('#exam .score.pass .score-num')).toContainText('20');
    st = await progress(page, KEY);
    expect(st.validated).toBe(true);
    expect(await page.evaluate((k) => localStorage.getItem('done:' + k), ch.key)).toBe('1');
    await expect(page.locator('#validation-card.is-valid h3')).toHaveText('Chapitre validé');
    await expect(page.locator('#validation-card a.btn', { hasText: 'Chapitre suivant' })).toHaveAttribute('href', ch.next);
    // l'accueil marque le chapitre comme terminé
    await open(page, 'index.html#physique-1re');
    await expect(page.locator('#panneau-physique a.chapter-row.is-done')).toHaveCount(1);
    await expect(page.locator(`#panneau-physique a.chapter-row.is-done[data-key="${ch.key}"]`)).toBeVisible();
  });

  test('copie incomplète : confirmation avant de rendre', async ({ page, isMobile }) => {
    test.skip(isMobile, 'logique indépendante de l’appareil');
    await open(page);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ unlocked: true, streak: 5, best: 5 })), KEY);
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    await page.locator('#exam .btn', { hasText: 'Rendre ma copie' }).click();
    await expect(page.locator('#exam .exam-actions .note')).toContainText('sans réponse');
    await expect(page.locator('#exam .btn', { hasText: 'Rendre quand même' })).toBeVisible();
    await expect(page.locator('#exam .score')).toHaveCount(0);
  });

  test('évaluation : la copie en cours survit à un rechargement', async ({ page, isMobile }) => {
    test.skip(isMobile, 'logique indépendante de l’appareil');
    await open(page);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ unlocked: true, streak: 5, best: 5 })), KEY);
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    await expect(page.locator('#exam .exam-title')).toBeFocused();
    const before = await page.evaluate(() => document.querySelector('#exam').courseExam.questions().map((q) => q.html));
    // une réponse saisie : un nombre, ou une case d'équation à compléter (copie sans question numérique)
    const numeric = await page.locator('#exam .exam-q .answer input').count();
    const field = numeric ? '#exam .exam-q .answer input' : '#exam .exam-q .eq-fill .coef', value = numeric ? '12,5' : '3';
    await page.locator(field).first().fill(value);
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await expect(page.locator('#exam .exam-note')).toContainText('Copie reprise');
    expect(await page.evaluate(() => document.querySelector('#exam').courseExam.questions().map((q) => q.html))).toEqual(before);
    await expect(page.locator(field).first()).toHaveValue(value);
    // chaque question numérique a son bouton calculatrice
    await expect(page.locator('#exam .exam-q .drill-calc')).toHaveCount(numeric);
  });

  test('entraînement : bordure verte quand c’est juste, jamais rouge', async ({ page }) => {
    await open(page);
    await page.evaluate(() => { const r = document.querySelector('#w-drill'); for (let i = 0; i < 80 && (r.courseDrill.current().choices || r.courseDrill.current().equation); i++) r.courseDrill.next(); });
    const a = await page.evaluate(() => document.querySelector('#w-drill').courseDrill.current().answer);
    await page.locator('#w-drill .answer input').fill('0,000001');
    await page.locator('#w-drill .drill-check').click();
    await expect(page.locator('#w-drill .answer')).toHaveClass(/is-ko/);
    await page.locator('#w-drill .answer input').fill(typed(a));
    await page.locator('#w-drill .drill-check').click();
    await expect(page.locator('#w-drill .answer')).toHaveClass(/is-ok/);
    await expect(page.locator('#w-drill .answer')).not.toHaveClass(/is-ko/);
    await expect(page.locator('#w-drill .drill-new')).toBeHidden(); // un seul « Question suivante »
  });

  test('entraînement : un QCM peut aussi être passé', async ({ page }) => {
    await open(page);
    await page.evaluate(() => { const r = document.querySelector('#w-drill'); for (let i = 0; i < 80 && !r.courseDrill.current().choices; i++) r.courseDrill.next(); });
    const before = await page.evaluate(() => document.querySelector('#w-drill').courseDrill.current().html);
    const skip = page.locator('#w-drill .drill-new');
    await expect(skip).toBeVisible();
    await expect(page.locator('#w-drill .mcq-actions .drill-new')).toHaveCount(1);
    await skip.click();
    expect(await page.evaluate(() => document.querySelector('#w-drill').courseDrill.current().html)).not.toBe(before);
    // revenu dans la ligne de réponse pour une question à saisir
    await page.evaluate(() => { const r = document.querySelector('#w-drill'); for (let i = 0; i < 80 && (r.courseDrill.current().choices || r.courseDrill.current().equation); i++) r.courseDrill.next(); });
    await expect(page.locator('#w-drill .answer .drill-new')).toBeVisible();
    await expect(page.locator('#w-drill .mcq-actions')).toBeHidden();
  });

  test('entraînement : une erreur fréquente est expliquée avant la solution', async ({ page }) => {
    await open(page);
    await page.evaluate(() => { const r = document.querySelector('#w-drill'); for (let i = 0; i < 50 && !(r.courseDrill.current().traps || []).length; i++) r.courseDrill.next(); });
    const { trap, answer } = await page.evaluate(() => {
      const c = document.querySelector('#w-drill').courseDrill.current();
      const t = c.traps.find((x) => Math.abs(x.value - c.answer) > Math.abs(c.answer) * 0.02);
      return { trap: t.value, answer: c.answer };
    });
    await page.locator('#w-drill .answer input').fill(typed(trap));
    await page.locator('#w-drill .drill-check').click();
    await expect(page.locator('#w-drill .verdict.hint .v-title')).toHaveText('Erreur fréquente');
    await expect(page.locator('#w-drill .solution-panel')).toHaveCount(0);
    // seconde réponse forcément fausse (« 1 » peut être la bonne réponse : nombre stœchiométrique, 1 mol restante…)
    await page.locator('#w-drill .answer input').fill(typed(answer * 3.7 + 1));
    await page.locator('#w-drill .drill-check').click();
    await expect(page.locator('#w-drill .verdict.ko')).toBeVisible();
    await expect(page.locator('#w-drill .solution-panel')).toBeVisible();
  });
});

/* ---------- Chapitre 1 : widgets propres au chapitre ---------- */
test.describe('chapitre 1 : L’énergie et ses enjeux', () => {
  test('couleurs : la grandeur a la même couleur dans la formule, le curseur et le graphique', async ({ page }) => {
    await open(page);
    const c = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const formulaP = getComputedStyle(document.querySelector('#w-energie .lab-formula .q-P')).color;
      const sliderTone = getComputedStyle(document.querySelector('#w-energie .slider')).getPropertyValue('--tone').trim();
      return { qP: rgb(css('--q-P')), formulaP, slider: sliderTone, plot: window.Course.color('--q-P') };
    });
    expect(c.formulaP).toBe(c.qP);
    expect(c.slider.toLowerCase()).toBe(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--q-P').trim().toLowerCase()));
    expect(c.plot.toLowerCase()).toBe(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--q-P').trim().toLowerCase()));
  });

  test('manipuler : préréglages et cartes d’indicateurs réactives', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-energie');
    await w.locator('.preset', { hasText: 'Four' }).click();
    await expect(w.locator('.preset', { hasText: 'Four' })).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toContainText('3,3'); // 2,2 kW × 1,5 h
    await expect(w.locator('.dt-out')).toHaveText('1 h 30 min');
    const c = page.locator('#w-chaine');
    await c.locator('.preset', { hasText: 'électrique' }).click();
    await expect(c.locator('.live-chain')).toContainText('Moteur électrique');
    await expect(c.locator('.badge.good').first()).toBeVisible();
    await expect(c.locator('.kpi').first().locator('.kpi-value')).toContainText('45'); // 0,9 × 50 kWh
  });

  test('chaînes énergétiques : rien n’est rogné, le convertisseur est un ovale', async ({ page }) => {
    await open(page);
    const r = await page.locator('.chain').evaluateAll((chains) => chains.map((c) => ({ over: c.scrollWidth - c.clientWidth, radius: getComputedStyle(c.querySelector('.chain-conv')).borderTopLeftRadius })));
    for (const x of r) expect(x.over).toBeLessThanOrEqual(1);
    expect(r[0].radius).toContain('%');
  });

});

/* ---------- Chapitre 2 : énergie interne ---------- */
test.describe('chapitre 2 : énergie interne', () => {
  const URL2 = 'physique-1re/energie-interne.html';
  test('couleurs : T, c et m ont la même couleur dans la formule, le curseur et le graphique', async ({ page }) => {
    await open(page, URL2);
    const r = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const w = document.querySelector('#w-du');
      return ['T', 'c', 'm'].map((q) => ({
        q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
        formula: getComputedStyle(w.querySelector('.lab-formula .q-' + q)).color,
        slider: getComputedStyle(w.querySelector(`.slider[style*="--q-${q})"]`)).getPropertyValue('--tone').trim().toLowerCase(),
        plot: window.Course.color('--q-' + q).toLowerCase()
      }));
    });
    for (const x of r) {
      expect(x.formula, x.q).toBe(x.rgb);
      expect(x.slider, x.q).toBe(x.want);
      expect(x.plot, x.q).toBe(x.want);
    }
  });

  test('manipuler : ΔU = m·c·ΔT, signe de ΔU et matériau le plus proche', async ({ page }) => {
    await open(page, URL2);
    const w = page.locator('#w-du');
    await w.locator('.preset', { hasText: 'Lait' }).click();
    await expect(w.locator('.preset', { hasText: 'Lait' })).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('−33'); // ΔT = 37 − 70 (vrai signe moins)
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toContainText('37,6'); // 0,3 × 3 800 × (−33) J = −37,6 kJ
    await expect(w.locator('.kpi').nth(1).locator('.kpi-sub')).toContainText('perd');
    await expect(w.locator('.kpi').nth(3).locator('.kpi-value')).toHaveText('lait');
    await w.locator('.preset', { hasText: 'Eau' }).click();
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toContainText('878'); // exercice 2.1 : 877 800 J
    await expect(w.locator('.kpi').nth(1).locator('.kpi-sub')).toContainText('gagne');
  });

  test('manipuler : paliers de changement d’état à température constante', async ({ page }) => {
    await open(page, URL2);
    const w = page.locator('#w-chauffe');
    await w.locator('.preset', { hasText: 'Glace qui fond' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText(/^0\s*°C/);
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toHaveText('En fusion');
    await expect(w.locator('.kpi').nth(1).locator('.kpi-sub')).toContainText('% de la glace a fondu');
    await w.locator('.preset', { hasText: 'Eau qui bout' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('100');
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toHaveText('En ébullition');
    // le curseur d'énergie s'adapte à la masse : 0,5 kg demande moitié moins d'énergie
    await w.locator('.preset', { hasText: '0,5 kg' }).click();
    expect(Number(await w.locator('[data-k="Q"]').getAttribute('max'))).toBe(1574);
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toHaveText('Vapeur');
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('120');
  });

  test('manipuler : calorimètre isolé, la somme des ΔU est nulle', async ({ page }) => {
    await open(page, URL2);
    const w = page.locator('#w-calo');
    for (const p of ['Aluminium', 'Plomb', 'Zinc']) {
      await w.locator('.preset', { hasText: p }).click();
      await expect(w.locator('.kpi').nth(4).locator('.kpi-value')).toHaveText(/^0\s*J$/);
      await expect(w.locator('.kpi').nth(4).locator('.badge.good')).toBeVisible();
    }
    await w.locator('.preset', { hasText: 'Aluminium' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('25'); // exemple de la page : 25 °C
    await expect(w.locator('.kpi').nth(3).locator('.kpi-sub')).toContainText('cède');
  });

  test('cours : figures lisibles, rien ne déborde des cartes', async ({ page }) => {
    await open(page, URL2);
    const r = await page.locator('#cours .fig').evaluateAll((f) => f.map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.box').getBoundingClientRect().width })));
    expect(r.length).toBe(2);
    for (const x of r) { expect(x.w).toBeGreaterThan(240); expect(x.w).toBeLessThanOrEqual(x.card); }
    const over = await page.locator('#cours .box, #exemples .box').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).length);
    expect(over).toBe(0);
  });
});

/* ---------- Chapitre 3 : énergie chimique ---------- */
test.describe('chapitre 3 : énergie chimique', () => {
  const URL3 = 'physique-1re/energie-chimique.html';
  test('couleurs : E, PC et m ont la même couleur dans la formule, le curseur et le graphique', async ({ page }) => {
    await open(page, URL3);
    const r = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const w = document.querySelector('#w-pc');
      return ['E', 'PC', 'm'].map((q) => ({
        q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
        formula: getComputedStyle(w.querySelector('.lab-formula .q-' + q)).color,
        slider: q === 'E' ? css('--q-E') : getComputedStyle(w.querySelector(`.slider[style*="--q-${q})"]`)).getPropertyValue('--tone').trim().toLowerCase(),
        plot: window.Course.color('--q-' + q).toLowerCase()
      }));
    });
    for (const x of r) {
      expect(x.formula, x.q).toBe(x.rgb);
      expect(x.slider, x.q).toBe(x.want);
      expect(x.plot, x.q).toBe(x.want);
    }
  });

  test('manipuler : E = m × PC (exercice 11), masses équivalentes', async ({ page }) => {
    await open(page, URL3);
    const w = page.locator('#w-pc');
    await w.locator('.preset', { hasText: 'Butane' }).click();
    await expect(w.locator('.preset', { hasText: 'Butane' })).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('592,8'); // 13 × 45,6
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toHaveText('Butane');
    await expect(w.locator('.kpi').nth(2).locator('.kpi-value')).toContainText('13,9'); // 592,8 / 42,7 kg d'essence
    await w.locator('.preset', { hasText: 'Dihydrogène' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toContainText('120,5');
    await expect(w.locator('.kpi').nth(1).locator('.kpi-value')).toHaveText('Dihydrogène');
    await expect(w.locator('.kpi').nth(2).locator('.kpi-value')).toContainText('2,82'); // ≈ 3 fois plus que l'essence
  });

  test('manipuler : TP, le PC mesuré est trop petit à cause des pertes', async ({ page }) => {
    await open(page, URL3);
    const w = page.locator('#w-tp');
    await w.locator('.preset', { hasText: 'Éthanol' }).click();
    await expect(w.locator('.kpi').nth(2).locator('.kpi-value')).toContainText('38'); // 18 °C + 20 °C (exemple de la page)
    await expect(w.locator('.kpi').nth(3).locator('.kpi-value')).toContainText('13,9');
    await expect(w.locator('.kpi').nth(3).locator('.kpi-sub')).toContainText('52 %');
    await w.locator('.preset', { hasText: 'Sans aucune perte' }).click();
    await expect(w.locator('.kpi').nth(3).locator('.kpi-value')).toContainText('26,8');
    await expect(w.locator('.kpi').nth(3).locator('.badge.good')).toBeVisible();
    await w.locator('.preset', { hasText: 'l’eau bout' }).click();
    await expect(w.locator('.kpi').nth(2).locator('.kpi-value')).toContainText('100');
    await expect(w.locator('.kpi').nth(3).locator('.badge.mid')).toBeVisible();
  });

  test('manipuler : à masse égale le dihydrogène gagne, à volume égal le kérosène', async ({ page }) => {
    await open(page, URL3);
    const w = page.locator('#w-compare');
    await w.locator('.preset', { hasText: '1 kg' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toHaveText('Dihydrogène');
    await expect(w.locator('.seg button[data-set="kg"]')).toHaveAttribute('aria-pressed', 'true');
    await w.locator('.preset', { hasText: '1 L' }).click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toHaveText('Kérosène');
    await expect(w.locator('.seg button[data-set="L"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.qty-unit')).toHaveText('L');
    await expect(w.locator('.lab-formula [data-mode="L"]')).toBeVisible();
    await expect(w.locator('.lab-formula [data-mode="kg"]')).toBeHidden();
    // l'interrupteur repasse à masse égale et désélectionne le préréglage
    await w.locator('.seg button[data-set="kg"]').click();
    await expect(w.locator('.kpi').nth(0).locator('.kpi-value')).toHaveText('Dihydrogène');
    await expect(w.locator('.preset', { hasText: '1 L' })).toHaveAttribute('aria-pressed', 'false');
    await expect(w.locator('.qty-unit')).toHaveText('kg');
  });

  test('cours : figures lisibles, rien ne déborde des cartes', async ({ page }) => {
    await open(page, URL3);
    const r = await page.locator('#cours .fig').evaluateAll((f) => f.map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.box').getBoundingClientRect().width })));
    expect(r.length).toBe(2);
    for (const x of r) { expect(x.w).toBeGreaterThan(240); expect(x.w).toBeLessThanOrEqual(x.card); }
    const over = await page.locator('#cours .box, #exemples .box').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).length);
    expect(over).toBe(0);
  });
});

/* ---------- Chapitre 4 : équation de réaction et molécules ---------- */
test.describe('chapitre 4 : équation de réaction et molécules', () => {
  const URL4 = 'physique-1re/combustions.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  test('couleurs : chaque espèce a la même couleur dans l’équation, le curseur, la légende et le graphique', async ({ page }) => {
    await open(page, URL4);
    const r = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const w = document.querySelector('#w-avancement');
      return ['fuel', 'O2'].map((q) => ({
        q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
        formula: getComputedStyle(w.querySelector('.eq-live .q-' + q)).color,
        slider: getComputedStyle(w.querySelector(`.slider[style*="--q-${q})"]`)).getPropertyValue('--tone').trim().toLowerCase(),
        legend: getComputedStyle(w.querySelector(`.legend i[style*="--q-${q})"]`)).backgroundColor,
        plot: window.Course.color('--q-' + q).toLowerCase()
      }));
    });
    for (const x of r) {
      expect(x.formula, x.q).toBe(x.rgb);
      expect(x.slider, x.q).toBe(x.want);
      expect(x.legend, x.q).toBe(x.rgb);
      expect(x.plot, x.q).toBe(x.want);
    }
    // la masse m : même couleur dans la formule et le curseur du troisième graphique
    const m = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const w = document.querySelector('#w-alcane');
      return { want: css('--q-m'), rgb: rgb(css('--q-m')), formula: getComputedStyle(w.querySelector('.lab-formula .q-m')).color,
        slider: getComputedStyle(w.querySelector('.slider[style*="--q-m)"]')).getPropertyValue('--tone').trim().toLowerCase() };
    });
    expect(m.formula).toBe(m.rgb);
    expect(m.slider).toBe(m.want);
  });

  test('manipuler : tableau d’avancement du cours et des exercices 1 et 3', async ({ page }) => {
    await open(page, URL4);
    const w = page.locator('#w-avancement');
    await w.locator('.preset', { hasText: 'Cours' }).click();
    await expect(w.locator('.preset', { hasText: 'Cours' })).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^5\s*mol/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText('CH₄');
    await expect(kpi(w, 1).locator('.kpi-sub')).toContainText('il reste 2 mol de O₂');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^5\s*mol/);
    await expect(kpi(w, 2).locator('.kpi-sub')).toContainText('120 L');
    const finals = w.locator('.adv-live tbody tr:last-child td');
    await expect(finals).toHaveCount(5);
    for (const [i, v] of [[1, '0'], [2, '2'], [3, '5'], [4, '10']]) await expect(finals.nth(i)).toHaveText(v);
    await expect(finals.nth(1)).toHaveClass(/is-zero/);
    // exercice 3 : c'est le dioxygène qui limite, alors qu'il y en a plus que d'éthanol
    await w.locator('.preset', { hasText: 'Exercice 3' }).click();
    await expect(w.locator('.fuel-seg button[data-fuel="ethanol"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^2\s*mol/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText('O₂');
    await expect(kpi(w, 3).locator('.kpi-sub')).toContainText('108 g');
    await expect(finals.nth(2)).toHaveClass(/is-zero/);
    // exercice 1 : 0,1 mol de pentane
    await w.locator('.preset', { hasText: 'Exercice 1' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('0,1');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('0,5');
    await expect(w.locator('.eq-live')).toContainText('C5H12');
    // l'interrupteur montre les produits, la légende suit
    await w.locator('.view-seg button[data-view="prod"]').click();
    await expect(w.locator('.view-seg button[data-view="prod"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.legend li[data-for="prod"]').first()).toBeVisible();
    await expect(w.locator('.legend li[data-for="reac"]').first()).toBeHidden();
    await expect(w.locator('.preset', { hasText: 'Exercice 1' })).toHaveAttribute('aria-pressed', 'true');
    // changer de combustible désélectionne le préréglage
    await w.locator('.fuel-seg button[data-fuel="propane"]').click();
    await expect(w.locator('.preset', { hasText: 'Exercice 1' })).toHaveAttribute('aria-pressed', 'false');
    await expect(w.locator('.slider .fuel-name').first()).toHaveText('C₃H₈');
  });

  test('manipuler : ajuster une équation, atome par atome', async ({ page }) => {
    await open(page, URL4);
    const w = page.locator('#w-ajuster');
    await w.locator('.preset', { hasText: 'à ajuster' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText('3 ≠ 1');
    await expect(kpi(w, 0).locator('.badge')).toHaveClass(/mid/);
    await expect(kpi(w, 3).locator('.kpi-value')).toHaveText('À ajuster');
    await w.locator('.preset', { hasText: 'Propane · ajustée' }).click();
    for (const i of [0, 1, 2]) await expect(kpi(w, i).locator('.badge.good')).toBeVisible();
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText('10 = 10');
    await expect(kpi(w, 3).locator('.kpi-sub')).toContainText('Plus petits entiers');
    await w.locator('.preset', { hasText: 'Butane' }).click();
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText('26 = 26');
    await expect(kpi(w, 3).locator('.badge.good')).toBeVisible();
    // un autre combustible repart de 1 partout
    await w.locator('.fuel-seg button[data-fuel="ethanol"]').click();
    expect(await w.locator('[data-k="b"]').inputValue()).toBe('1');
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText('3 = 3'); // C2H6O + O2 → CO2 + H2O : O 1 + 2 = 2 + 1
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText('2 ≠ 1');
  });

  test('manipuler : masses d’un alcane brûlé, exercices 1 et 4, conservation de la masse', async ({ page }) => {
    await open(page, URL4);
    const w = page.locator('#w-alcane');
    await w.locator('.preset', { hasText: 'Hentriacontane' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText('Hentriacontane');
    await expect(kpi(w, 0).locator('.kpi-sub')).toContainText('436 g/mol');
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('0,0459');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('62,6');
    await expect(kpi(w, 3).locator('.badge.good')).toBeVisible();
    await w.locator('.preset', { hasText: 'Pentane' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('0,1');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('22'); // 5 × 0,1 mol × 44 g/mol
    await expect(w.locator('.eq-live')).toContainText('C5H12');
  });

  test('cours : figures lisibles, tableaux défilants, rien ne déborde des cartes', async ({ page }) => {
    await open(page, URL4);
    const r = await page.locator('#cours .fig').evaluateAll((f) => f.map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.box').getBoundingClientRect().width })));
    expect(r.length).toBe(2);
    for (const x of r) { expect(x.w).toBeGreaterThan(240); expect(x.w).toBeLessThanOrEqual(x.card); }
    // les solutions s'ouvrent : les tableaux d'avancement restent dans leur carte
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const over = await page.locator('#cours .box, #exemples .box, .widget').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
    expect(await page.locator('table.adv').count()).toBeGreaterThanOrEqual(7);
    for (const t of await page.locator('table.adv').all()) expect(await t.evaluate((x) => !!x.closest('.table-scroll'))).toBe(true);
  });
});

test.describe('chapitre 5 : électricité en régime continu', () => {
  const URL5 = 'physique-1re/electricite-continu.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  test('couleurs : chaque grandeur a la même couleur dans la formule, le curseur, la légende, le graphique et le schéma', async ({ page }) => {
    await open(page, URL5);
    const r = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const one = (wid, q) => {
        const w = document.querySelector(wid);
        const leg = w.querySelector(`.legend i[style*="--q-${q})"]`);
        return {
          q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
          formula: getComputedStyle(w.querySelector('.lab-formula .q-' + q)).color,
          slider: (() => { const s = w.querySelector(`.slider[style*="--q-${q})"]`); return s ? getComputedStyle(s).getPropertyValue('--tone').trim().toLowerCase() : null; })(),
          legend: leg ? getComputedStyle(leg).backgroundColor : null,
          plot: window.Course.color('--q-' + q).toLowerCase()
        };
      };
      // schéma en direct : la flèche de E est bleue, celles des résistances orange
      const arrows = [...document.querySelectorAll('#w-maille .circuit-live .arr:not(.cur) .hd')].map((h) => getComputedStyle(h).fill);
      return { list: [one('#w-ohm', 'R'), one('#w-ohm', 'I'), one('#w-maille', 'gen'), one('#w-maille', 'u'), one('#w-noeud', 'I1'), one('#w-noeud', 'I2'), one('#w-noeud', 'I')], arrows, gen: rgb(css('--q-gen')), u: rgb(css('--q-u')) };
    });
    for (const x of r.list) {
      expect(x.formula, x.q).toBe(x.rgb);
      if (x.slider !== null) expect(x.slider, x.q).toBe(x.want);
      if (x.legend !== null) expect(x.legend, x.q).toBe(x.rgb);
      expect(x.plot, x.q).toBe(x.want);
    }
    expect(r.arrows.filter((c) => c === r.gen)).toHaveLength(1);
    expect(r.arrows.filter((c) => c === r.u)).toHaveLength(3);
  });

  test('manipuler : loi d’Ohm, exercice 4 (n° 13 et 14)', async ({ page }) => {
    await open(page, URL5);
    const w = page.locator('#w-ohm');
    await w.locator('.preset', { hasText: 'n° 13' }).click();
    await expect(w.locator('.preset', { hasText: 'n° 13' })).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^5\s*V/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('0,005');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^1\s*V par mA/);
    await w.locator('.preset', { hasText: 'n° 14' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('1,52');
    await expect(kpi(w, 0).locator('.kpi-sub')).toContainText('0,0069 A');
  });

  test('manipuler : loi des mailles, la somme des tensions des résistances vaut E', async ({ page }) => {
    await open(page, URL5);
    const w = page.locator('#w-maille');
    await w.locator('.preset', { hasText: 'Cours' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^20\s*mA/); // 12 V ÷ 600 Ω
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('U₃ = 6');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^12\s*V/);
    await expect(kpi(w, 3).locator('.badge.good')).toBeVisible();
    await expect(w.locator('.circuit-live svg')).toContainText('= 6 V');
    await expect(w.locator('.circuit-live svg')).toContainText('= 20 mA');
    await w.locator('.preset', { hasText: 'égales' }).click();
    await expect(kpi(w, 2).locator('.kpi-sub')).toContainText('3 + 3 + 3');
  });

  test('manipuler : loi des nœuds, le courant se partage', async ({ page }) => {
    await open(page, URL5);
    const w = page.locator('#w-noeud');
    await w.locator('.preset', { hasText: 'R₂ = 2 × R₁' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^120\s*mA/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^60\s*mA/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^180\s*mA/);
    await expect(w.locator('.circuit-live svg')).toContainText('= 180 mA');
    await w.locator('.preset', { hasText: 'égales' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^50\s*mA/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^100\s*mA/);
  });

  test('cours et exemples : tous les schémas sont dessinés, lisibles, rien ne déborde', async ({ page }) => {
    await open(page, URL5);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.circuit'), card = x.closest('.box').getBoundingClientRect();
      // taille réelle des étiquettes (15 unités du dessin), une fois le schéma mis à l'échelle
      const font = svg ? 15 * svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 0;
      return { name: x.dataset.fig, ok: !!svg && svg.getAttribute('aria-label').length > 20, w: svg ? svg.getBoundingClientRect().width : 0, font, card: card.width };
    }));
    expect(figs.length).toBeGreaterThanOrEqual(15);
    for (const f of figs) {
      expect(f.ok, f.name).toBe(true);
      expect(f.w, f.name).toBeGreaterThan(230);
      expect(f.font, f.name).toBeGreaterThanOrEqual(9); // lisible même sur iPhone SE
      expect(f.w, f.name).toBeLessThanOrEqual(f.card);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });

  test('entraînement : les questions avec schéma restent dans la carte', async ({ page }) => {
    await open(page, URL5);
    // fait défiler les questions jusqu'à en voir plusieurs avec un schéma
    let seen = 0;
    for (let i = 0; i < 40 && seen < 4; i++) {
      const fig = page.locator('#w-drill svg.circuit');
      if (await fig.count()) {
        seen++;
        const r = await fig.first().evaluate((s) => ({ w: s.getBoundingClientRect().width, card: s.closest('.widget').getBoundingClientRect().width }));
        expect(r.w).toBeGreaterThan(200);
        expect(r.w).toBeLessThanOrEqual(r.card);
      }
      await page.evaluate(() => document.querySelector('#w-drill').courseDrill.next());
    }
    expect(seen).toBeGreaterThan(0);
    const over = await page.locator('#w-drill').evaluate((x) => x.scrollWidth > x.clientWidth + 1);
    expect(over).toBe(false);
  });
});

test.describe('chapitre 6 : électricité en régime variable', () => {
  const URL6 = 'physique-1re/electricite-variable.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  test('couleurs : chaque grandeur a la même couleur dans la formule, le curseur, la légende et le graphique', async ({ page }) => {
    await open(page, URL6);
    const list = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const one = (wid, q) => {
        const w = document.querySelector(wid), f = w.querySelector('.lab-formula .q-' + q), s = w.querySelector(`.slider[style*="--q-${q})"]`);
        const leg = w.querySelector(`.legend i[style*="--q-${q})"]`);
        return {
          q: wid + ' ' + q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
          formula: f ? getComputedStyle(f).color : null,
          slider: s ? getComputedStyle(s).getPropertyValue('--tone').trim().toLowerCase() : null,
          legend: leg ? getComputedStyle(leg)[leg.classList.contains('dash') ? 'color' : 'backgroundColor'] : null,
          plot: window.Course.color('--q-' + q).toLowerCase()
        };
      };
      return [one('#w-sinus', 'u'), one('#w-sinus', 'per'), one('#w-sinus', 'f'), one('#w-sinus', 'eff'), one('#w-creneau', 'u'), one('#w-creneau', 'moy'), one('#w-creneau', 'eff'),
        one('#w-composante', 'moy'), one('#w-composante', 'u'), one('#w-composante', 'eff')];
    });
    for (const x of list) {
      if (x.formula !== null) expect(x.formula, x.q).toBe(x.rgb);
      if (x.slider !== null) expect(x.slider, x.q).toBe(x.want);
      if (x.legend !== null) expect(x.legend, x.q).toBe(x.rgb);
      expect(x.plot, x.q).toBe(x.want);
    }
    // chaque grandeur citée apparaît au moins une fois dans une formule, un curseur ou une légende
    for (const x of list) expect([x.formula, x.slider, x.legend].some((v) => v !== null), x.q).toBe(true);
  });

  test('manipuler : période et fréquence (exercice 2, oscillogramme 1)', async ({ page }) => {
    await open(page, URL6);
    const w = page.locator('#w-sinus');
    await w.locator('.preset', { hasText: 'Exercice 2' }).click();
    await expect(w.locator('.preset', { hasText: 'Exercice 2' })).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('0,02');
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^50\s*Hz/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^5\s*motifs/);
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('17,7');
    await w.locator('.preset', { hasText: 'Oscillogramme 1' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('14,3');
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('2,83');
  });

  test('manipuler : créneaux, valeur moyenne, valeur efficace, alternatif ou non', async ({ page }) => {
    await open(page, URL6);
    const w = page.locator('#w-creneau');
    await w.locator('.preset', { hasText: 'Exercice 3 a' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('−2');
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('4,47');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('non');
    await expect(kpi(w, 2).locator('.badge')).toContainText('change de signe');
    await w.locator('.preset', { hasText: 'Exercice 5' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('−1');
    await w.locator('.preset', { hasText: 'Alternatif sans symétrie' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^0\s*V/);
    await expect(kpi(w, 2).locator('.badge.good')).toBeVisible();
  });

  test('manipuler : composante continue et composante alternative (exemple du cours)', async ({ page }) => {
    await open(page, URL6);
    const w = page.locator('#w-composante');
    await w.locator('.preset', { hasText: 'Exemple du cours' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^2\s*V/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('2,12');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('2,92');
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('5 / −1');
    await w.locator('.preset', { hasText: 'Continue' }).click();
    await expect(kpi(w, 2).locator('.badge.info')).toBeVisible();
    await w.locator('.preset', { hasText: 'Alternative' }).click();
    await expect(kpi(w, 2).locator('.badge.good')).toBeVisible();
  });

  test('cours et exemples : tous les chronogrammes sont dessinés, lisibles, rien ne déborde', async ({ page }) => {
    await open(page, URL6);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.chrono'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0, t = svg && (svg.querySelector('.tk') || svg.querySelector('.lab'));
      // taille réelle des graduations (ou des étiquettes), une fois le dessin mis à l'échelle
      const font = t ? parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width : null;
      return { name: x.dataset.fig, ok: !!svg && svg.getAttribute('aria-label').length > 20, w, font, card: card.width };
    }));
    expect(figs.length).toBeGreaterThanOrEqual(25);
    for (const f of figs) {
      expect(f.ok, f.name).toBe(true);
      expect(f.w, f.name).toBeGreaterThan(230);
      if (f.font !== null) expect(f.font, f.name).toBeGreaterThanOrEqual(9.5); // lisible même sur iPhone SE
      expect(f.w, f.name).toBeLessThanOrEqual(f.card);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });

  test('entraînement : chronogrammes et tracés à choisir restent lisibles dans la carte', async ({ page }) => {
    await open(page, URL6);
    const seen = new Set();
    for (let i = 0; i < 80 && seen.size < 4; i++) {
      const kind = await page.evaluate(() => document.querySelector('#w-drill').courseDrill.current().kind);
      // les choix d'un QCM précédent restent dans la page, masqués : seuls les dessins affichés comptent
      const figs = await page.locator('#w-drill svg.chrono').evaluateAll((s) => s.filter((x) => !x.closest('[hidden]')).map((x) => {
        const w = x.getBoundingClientRect().width, t = x.querySelector('.tk');
        return { w, card: x.closest('.widget').getBoundingClientRect().width, font: t ? parseFloat(getComputedStyle(t).fontSize) * w / x.viewBox.baseVal.width : null };
      }));
      if (figs.length && ['tracer', 'lectureSinus', 'oscillogramme', 'moyenneCreneau'].includes(kind)) {
        seen.add(kind);
        for (const f of figs) {
          expect(f.w, kind).toBeGreaterThan(200);
          expect(f.w, kind).toBeLessThanOrEqual(f.card);
          if (f.font !== null) expect(f.font, kind).toBeGreaterThanOrEqual(9.5);
        }
        if (kind === 'tracer') await expect(page.locator('#w-drill .choice svg.chrono')).toHaveCount(3);
      }
      await page.evaluate(() => document.querySelector('#w-drill').courseDrill.next());
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
    const over = await page.locator('#w-drill').evaluate((x) => x.scrollWidth > x.clientWidth + 1);
    expect(over).toBe(false);
  });
});

test.describe('chapitre 7 : puissance électrique', () => {
  const URL7 = 'physique-1re/energie-electrique.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  test('couleurs : chaque grandeur a la même couleur dans la formule, le curseur, la légende et le graphique', async ({ page }) => {
    await open(page, URL7);
    const list = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const one = (wid, q) => {
        const w = document.querySelector(wid), f = w.querySelector('.lab-formula .q-' + q), s = w.querySelector(`.slider[style*="--q-${q})"]`);
        const leg = w.querySelector(`.legend i[style*="--q-${q})"]`);
        return {
          q: wid + ' ' + q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
          formula: f ? getComputedStyle(f).color : null,
          slider: s ? getComputedStyle(s).getPropertyValue('--tone').trim().toLowerCase() : null,
          legend: leg ? getComputedStyle(leg)[leg.classList.contains('dash') ? 'color' : 'backgroundColor'] : null,
          plot: window.Course.color('--q-' + q).toLowerCase()
        };
      };
      return [one('#w-convention', 'P'), one('#w-convention', 'u'), one('#w-convention', 'I'), one('#w-convention', 'gen'),
        one('#w-sinus', 'P'), one('#w-sinus', 'u'), one('#w-sinus', 'I'), one('#w-sinus', 'eta'),
        one('#w-joule', 'P'), one('#w-joule', 'R'), one('#w-joule', 'I'), one('#w-joule', 't')];
    });
    for (const x of list) {
      if (x.formula !== null) expect(x.formula, x.q).toBe(x.rgb);
      if (x.slider !== null) expect(x.slider, x.q).toBe(x.want);
      if (x.legend !== null) expect(x.legend.replace(/rgba\((\d+), (\d+), (\d+), [\d.]+\)/, 'rgb($1, $2, $3)'), x.q).toBe(x.rgb);
      expect(x.plot, x.q).toBe(x.want);
      expect([x.formula, x.slider, x.legend].some((v) => v !== null), x.q).toBe(true);
    }
    // u(t) en orange et i(t) en vert dans le chronogramme, jamais sur le graphique rose de p(t)
    const sig = await page.locator('#w-sinus .chrono-live .sig').evaluateAll((g) => g.map((x) => getComputedStyle(x.querySelector('path')).stroke));
    const want = await page.evaluate(() => ['--q-u', '--q-I'].map((v) => { const n = parseInt(getComputedStyle(document.documentElement).getPropertyValue(v).trim().slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; }));
    expect(sig).toEqual(want);
  });

  test('manipuler : convention et signe de P (exercices 1 et 2, batterie qui alimente)', async ({ page }) => {
    await open(page, URL7);
    const w = page.locator('#w-convention');
    await w.locator('.preset', { hasText: 'Exercice 1' }).click();
    await expect(w.locator('.preset', { hasText: 'Exercice 1' })).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.seg button[data-set="gen"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^−48\s*W/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('en récepteur');
    await expect(kpi(w, 1).locator('.badge')).toContainText('il reçoit 48 W');
    await expect(w.locator('.circuit-live svg')).toContainText('= −12 V');
    await expect(w.locator('.circuit-live svg')).toHaveAttribute('aria-label', /convention générateur/);
    await w.locator('.preset', { hasText: 'Exercice 2' }).click();
    await expect(w.locator('.seg button[data-set="rec"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^72\s*W/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('en récepteur');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^4\s320\s*J/);
    await w.locator('.preset', { hasText: 'alimente' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('en générateur');
    // changer de convention avec les mêmes valeurs : le dipôle change de fonctionnement
    await w.locator('.seg button[data-set="gen"]').click();
    await expect(w.locator('.preset[aria-pressed="true"]')).toHaveCount(0);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText('en récepteur');
    await expect(w.locator('.circuit-live svg')).toHaveAttribute('aria-label', /convention générateur/);
  });

  test('manipuler : puissance moyenne en sinusoïdal, P = k × Ueff × Ieff', async ({ page }) => {
    await open(page, URL7);
    const w = page.locator('#w-sinus');
    await w.locator('.preset', { hasText: 'Radiateur' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^2\s000\s*W/);
    await expect(kpi(w, 2).locator('.badge.good')).toBeVisible();
    await expect(kpi(w, 3).locator('.badge.good')).toBeVisible(); // p(t) ≥ 0 : en phase
    await w.locator('.preset', { hasText: 'k = 0,75' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^86[23]\s*W/); // 0,75 × 230 × 5 = 862,5 W
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('−');
    await expect(kpi(w, 3).locator('.badge.info')).toBeVisible();
    await w.locator('.preset', { hasText: 'k = 0,95' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^1\s090\s*W/);
    await expect(w.locator('.chrono-live svg')).toHaveAttribute('aria-label', /en retard/);
  });

  test('manipuler : effet Joule, P = R × I² (exercice 4)', async ({ page }) => {
    await open(page, URL7);
    const w = page.locator('#w-joule');
    await w.locator('.preset', { hasText: 'R₁' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^9\s*V/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^8,1\s*W/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^4\s860\s*J/);
    await w.locator('.preset', { hasText: 'R₂' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^16,2\s*W/);
    await w.locator('.preset', { hasText: 'doublée' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^32,4\s*W/); // 4 × 8,1 W
  });

  test('cours et exemples : schémas et chronogrammes dessinés, lisibles, rien ne déborde', async ({ page }) => {
    await open(page, URL7);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.circuit, svg.chrono'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0, t = svg && (svg.querySelector('.tk') || svg.querySelector('.lab') || svg.querySelector('text'));
      // taille réelle des textes, une fois le dessin mis à l'échelle
      const font = t ? parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width : null;
      return { name: x.dataset.fig, ok: !!svg && svg.getAttribute('aria-label').length > 20, w, font, card: card.width };
    }));
    expect(figs.length).toBeGreaterThanOrEqual(9);
    for (const f of figs) {
      expect(f.ok, f.name).toBe(true);
      expect(f.w, f.name).toBeGreaterThan(230);
      if (f.font !== null) expect(f.font, f.name).toBeGreaterThanOrEqual(9); // lisible même sur iPhone SE
      expect(f.w, f.name).toBeLessThanOrEqual(f.card);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });

  test('entraînement : les questions avec schéma restent dans la carte', async ({ page }) => {
    await open(page, URL7);
    let seen = 0;
    for (let i = 0; i < 60 && seen < 4; i++) {
      const figs = await page.locator('#w-drill svg.circuit').evaluateAll((s) => s.filter((x) => !x.closest('[hidden]')).map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.widget').getBoundingClientRect().width })));
      if (figs.length) {
        seen++;
        for (const f of figs) { expect(f.w).toBeGreaterThan(200); expect(f.w).toBeLessThanOrEqual(f.card); }
      }
      await page.evaluate(() => document.querySelector('#w-drill').courseDrill.next());
    }
    expect(seen).toBeGreaterThan(0);
    const over = await page.locator('#w-drill').evaluate((x) => x.scrollWidth > x.clientWidth + 1);
    expect(over).toBe(false);
  });
});

test.describe('chapitre 8 : préparations de solutions aqueuses', () => {
  const URL8 = 'physique-1re/solutions-aqueuses.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  test('couleurs : chaque grandeur a la même couleur dans la formule, le curseur, la légende et le graphique', async ({ page }) => {
    await open(page, URL8);
    const list = await page.evaluate(() => {
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().toLowerCase();
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
      const one = (wid, q) => {
        const w = document.querySelector(wid), f = w.querySelector('.lab-formula .q-' + q), s = w.querySelector(`.slider[style*="--q-${q})"]`);
        const leg = w.querySelector(`.legend i[style*="--q-${q})"]`);
        return {
          q: wid + ' ' + q, want: css('--q-' + q), rgb: rgb(css('--q-' + q)),
          formula: f ? getComputedStyle(f).color : null,
          slider: s ? getComputedStyle(s).getPropertyValue('--tone').trim().toLowerCase() : null,
          legend: leg ? getComputedStyle(leg)[leg.classList.contains('dash') ? 'color' : 'backgroundColor'] : null,
          plot: window.Course.color('--q-' + q).toLowerCase()
        };
      };
      return [one('#w-dissolution', 'm'), one('#w-dissolution', 'C'), one('#w-dissolution', 'V'), one('#w-dissolution', 'M'),
        one('#w-dilution', 'C'), one('#w-dilution', 'V')];
    });
    for (const x of list) {
      if (x.formula !== null) expect(x.formula, x.q).toBe(x.rgb);
      if (x.slider !== null) expect(x.slider, x.q).toBe(x.want);
      if (x.legend !== null) expect(x.legend.replace(/rgba\((\d+), (\d+), (\d+), [\d.]+\)/, 'rgb($1, $2, $3)'), x.q).toBe(x.rgb);
      expect(x.plot, x.q).toBe(x.want);
      expect([x.formula, x.slider, x.legend].some((v) => v !== null), x.q).toBe(true);
    }
    // la solution dessinée est teintée du bleu de la concentration : plus claire quand elle est diluée
    const fills = await page.locator('#w-dilution .dil-live .liq').evaluateAll((p) => p.map((x) => getComputedStyle(x).fill));
    expect(fills.length).toBe(3);
    expect(fills[0]).toBe(fills[1]);
    const lum = (c) => { const v = c.match(/[\d.]+/g).map(Number); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    expect(lum(fills[2])).toBeGreaterThan(lum(fills[0])); // la solution fille, plus claire, tire vers l'eau
  });

  test('manipuler : dissolution, m = C × V × M (cours, exercice 2, sérum physiologique)', async ({ page }) => {
    await open(page, URL8);
    const w = page.locator('#w-dissolution');
    await w.locator('.preset', { hasText: 'Cours' }).click();
    await expect(w.locator('.seg button[data-sp="I2"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^254\s*g\/mol/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^0,002\s*mol/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^0,508\s*g/);
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText(/^5,08\s*g\/L/);
    await w.locator('.preset', { hasText: 'Exercice 2' }).click();
    await expect(w.locator('.seg button[data-sp="KMnO4"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^0,395\s*g/);
    await expect(w.locator('.v-v')).toHaveText('50');
    await w.locator('.preset', { hasText: 'Sérum' }).click();
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^9,01\s*g/);
    // changer de soluté garde C et V : seule la masse molaire change
    await w.locator('.seg button[data-sp="glucose"]').click();
    await expect(w.locator('.preset[aria-pressed="true"]')).toHaveCount(0);
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^180\s*g\/mol/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^27,7\s*g/); // 0,154 × 1 × 180
  });

  test('manipuler : dilution, la quantité de matière se conserve (cours, exercice 4, livre 19)', async ({ page }) => {
    await open(page, URL8);
    const w = page.locator('#w-dilution');
    await w.locator('.preset', { hasText: 'Cours' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^0,001\s*mol\/L/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^10$/);
    await expect(w.locator('.dil-live svg')).toHaveAttribute('aria-label', /5 mL[^]*50 mL/);
    await w.locator('.preset', { hasText: 'Exercice 4' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^2 × 10⁻⁴\s*mol/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^0,002\s*mol\/L/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^5$/);
    await w.locator('.preset', { hasText: 'Livre 19' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^0,005\s*mol\/L/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText(/^100$/);
    // une fiole plus petite que le prélèvement : pas de dilution possible (clavier : événements de l'élève)
    await w.locator('#sl-vp').focus();
    await page.keyboard.press('End');
    await w.locator('#sl-vf').focus();
    await page.keyboard.press('Home');
    await expect(w.locator('.v-vp')).toHaveText('50');
    await expect(w.locator('.v-vf')).toHaveText('50');
    await expect(kpi(w, 1).locator('.badge.mid')).toBeVisible();
    await expect(w.locator('.preset[aria-pressed="true"]')).toHaveCount(0);
  });

  test('cours et exemples : verrerie dessinée, lisible, rien ne déborde', async ({ page }) => {
    await open(page, URL8);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.verre'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0, t = svg && (svg.querySelector('.cap') || svg.querySelector('text'));
      const font = t ? parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width : null;
      return { name: x.dataset.fig, ok: !!svg && svg.getAttribute('aria-label').length > 20, w, font, card: card.width };
    }));
    expect(figs.map((f) => f.name).sort()).toEqual(['dilution', 'dissolution', 'menisque', 'verrerie']);
    for (const f of figs) {
      expect(f.ok, f.name).toBe(true);
      expect(f.w, f.name).toBeGreaterThan(200);
      expect(f.font, f.name).toBeGreaterThanOrEqual(9); // lisible même sur iPhone SE
      expect(f.w, f.name).toBeLessThanOrEqual(f.card);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });

  test('entraînement : les QCM de verrerie montrent un dessin par choix, dans la carte', async ({ page }) => {
    await open(page, URL8);
    const found = await page.evaluate(() => { const r = document.querySelector('#w-drill'); for (let i = 0; i < 400; i++) { if (r.courseDrill.current().type === 'Choisir la verrerie') return true; r.courseDrill.next(); } return false; });
    expect(found).toBe(true);
    const minis = await page.locator('#w-drill .choice svg.verre.mini').evaluateAll((s) => s.map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.widget').getBoundingClientRect().width })));
    expect(minis.length).toBeGreaterThanOrEqual(3);
    for (const m of minis) { expect(m.w).toBeGreaterThan(30); expect(m.w).toBeLessThan(m.card); }
    const cur = await page.evaluate(() => document.querySelector('#w-drill').courseDrill.current().answer);
    await page.locator('#w-drill .choice').nth(cur).click();
    await expect(page.locator('#w-drill .verdict.ok')).toBeVisible();
    expect(await page.locator('#w-drill').evaluate((x) => x.scrollWidth > x.clientWidth + 1)).toBe(false);
  });
});

test.describe('chapitre 9 : oxydoréduction et piles', () => {
  const URL9 = 'physique-1re/oxydoreduction.html';
  const kpi = (w, i) => w.locator('.kpi').nth(i);
  /** Avance l'entraînement jusqu'à une équation à compléter (type facultatif). */
  const toEquation = (page, type) => page.evaluate((t) => {
    const r = document.querySelector('#w-drill');
    for (let i = 0; i < 400; i++) { const c = r.courseDrill.current(); if (c.equation && (!t || c.type === t)) return c.answer; r.courseDrill.next(); }
    return null;
  }, type || null);

  test('entraînement : équation à compléter, cases vides, erreur expliquée par la méthode, puis bonne réponse', async ({ page }) => {
    await open(page, URL9);
    const a = await toEquation(page, 'Équation d’oxydoréduction');
    expect(a).not.toBeNull();
    const wrap = page.locator('#w-drill .eq-wrap'), boxes = page.locator('#w-drill .eq-fill .coef');
    await expect(wrap).toBeVisible();
    await expect(page.locator('#w-drill .answer')).toBeHidden();
    await expect(boxes).toHaveCount(a.length);
    // toutes les cases vides : on explique quoi faire, sans compter d'erreur
    await page.locator('#w-drill .eq-check').click();
    await expect(page.locator('#w-drill .verdict')).toContainText('Toutes les cases sont vides');
    expect((await progress(page, 'progress:physique-1re/oxydoreduction')).streak || 0).toBe(0);
    // le premier nombre faux : le diagnostic dit ce qui ne va pas (électrons, atomes ou charge), sans la solution
    await boxes.first().fill(String(a[0] + 1));
    await page.locator('#w-drill .eq-check').click();
    await expect(wrap).toHaveClass(/is-ko/);
    await expect(page.locator('#w-drill .verdict .v-title')).toHaveText('À corriger');
    await expect(page.locator('#w-drill .verdict')).toContainText(/électrons ne sont pas équilibrés|ne sont pas conservés|charge n’est pas conservée/);
    await expect(page.locator('#w-drill .solution-panel')).toHaveCount(0);
    // corriger efface le rouge ; Entrée valide
    await page.locator('#w-drill .verdict .btn', { hasText: 'Réessayer' }).click();
    for (let j = 0; j < a.length; j++) await boxes.nth(j).fill(String(a[j]));
    await expect(wrap).not.toHaveClass(/is-ko/);
    await boxes.last().press('Enter');
    await expect(wrap).toHaveClass(/is-ok/);
    await expect(page.locator('#w-drill .verdict.ok')).toBeVisible();
    await expect(boxes.first()).toBeDisabled();
    // cases tactiles : au moins 40 px, rien ne déborde de la carte
    const sz = await boxes.first().boundingBox();
    expect(sz.height).toBeGreaterThanOrEqual(40);
    expect(await page.locator('#w-drill').evaluate((x) => x.scrollWidth > x.clientWidth + 1)).toBe(false);
  });

  test('évaluation : les équations à compléter sont notées et reprises après rechargement', async ({ page, isMobile }) => {
    test.skip(isMobile, 'logique indépendante de l’appareil');
    await open(page, URL9);
    await page.evaluate(() => localStorage.setItem('progress:physique-1re/oxydoreduction', JSON.stringify({ unlocked: true, streak: 5, best: 5 })));
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    const eqs = page.locator('#exam .exam-q .exam-eq');
    expect(await eqs.count()).toBeGreaterThanOrEqual(2); // demi-équation et équation de réaction
    const first = eqs.first().locator('.coef');
    await first.nth(0).fill('2');
    await first.nth(1).fill('7');
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await expect(page.locator('#exam .exam-note')).toContainText('Copie reprise');
    await expect(page.locator('#exam .exam-q .exam-eq').first().locator('.coef').nth(0)).toHaveValue('2');
    await expect(page.locator('#exam .exam-q .exam-eq').first().locator('.coef').nth(1)).toHaveValue('7');
  });

  test('manipuler : demi-équation étape par étape (cours, fiche 5, éthylotest)', async ({ page }) => {
    await open(page, URL9);
    const w = page.locator('#w-demi');
    // départ : I₂ = I⁻, l'iode et la charge ne sont pas encore équilibrés
    await expect(w.locator('.eq-live')).toContainText('I');
    await expect(w.locator('.kpis .badge.good')).toHaveCount(2);
    await w.locator('.preset', { hasText: 'Fiche, exercice 5' }).click();
    await expect(w.locator('.seg button[data-cp="MnO4"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.kpis .badge.good')).toHaveCount(4); // tout est conservé
    await expect(w.locator('.eq-live')).toContainText('MnO');
    await expect(w.locator('.eq-live')).toContainText('5e');
    await w.locator('.preset', { hasText: 'Éthylotest' }).click();
    await expect(w.locator('.seg button[data-cp="Cr2O7"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(w.locator('.v-st')).not.toHaveText('');
    // changer de couple garde l'étape, et le préréglage n'est plus actif
    await w.locator('.seg button[data-cp="NO3"]').click();
    await expect(w.locator('.preset[aria-pressed="true"]')).toHaveCount(0);
    expect(await w.locator('.eq-live').evaluate((x) => x.scrollWidth > x.clientWidth + 1)).toBe(false);
  });

  test('manipuler : autant d’électrons cédés que captés (cours, fiche 6, MnO₄⁻ + Fe²⁺)', async ({ page }) => {
    await open(page, URL9);
    const w = page.locator('#w-electrons');
    await w.locator('.preset', { hasText: 'Fiche, exercice 6' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^6\s*e⁻/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^6\s*e⁻/);
    await expect(kpi(w, 2).locator('.kpi-value')).toContainText('équilibrés');
    await expect(w.locator('.eq-sum-tex .tex-line')).toHaveCount(3); // deux demi-équations et l'équation
    await expect(w.locator('.eq-sum-msg')).toBeHidden();
    await w.locator('.preset', { hasText: 'Pas encore équilibrée' }).click();
    await expect(w.locator('.eq-sum-tex .tex-line')).toHaveCount(2);
    await expect(w.locator('.eq-sum-msg')).toHaveText(/Il reste 4 électrons non échangés/);
    await expect(kpi(w, 2).locator('.badge')).toContainText('il faut × 1 et 5');
    // le réducteur multiplié par 5 : l'équation apparaît
    await w.locator('#sl-k2').focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
    await expect(w.locator('.v-k2')).toHaveText('5');
    await expect(w.locator('.eq-sum-tex .tex-line')).toHaveCount(3);
    expect(await w.locator('.eq-sum').evaluate((x) => x.scrollWidth > x.clientWidth + 1)).toBe(false);
  });

  test('manipuler : la pile Daniell s’use, le cuivre se dépose', async ({ page }) => {
    await open(page, URL9);
    const w = page.locator('#w-pile');
    await w.locator('.preset', { hasText: 'Pile neuve' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^0\s*mmol/);
    await w.locator('.preset', { hasText: 'mi-parcours' }).click();
    // 0,1 mol/L × 100 mL = 10 mmol d'ions cuivre ; à mi-parcours, 5 mmol de zinc oxydé, 10 mmol d'électrons
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText(/^10\s*mmol/);
    await expect(kpi(w, 1).locator('.kpi-value')).toContainText(/^327\s*mg/);
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('débite');
    await expect(w.locator('.pile-live svg')).toHaveAttribute('aria-label', /50 % [^]*5 millimoles de zinc oxydé/);
    await w.locator('.preset', { hasText: 'Pile usée' }).click();
    await expect(kpi(w, 3).locator('.kpi-value')).toContainText('usée');
    await expect(w.locator('.pile-live svg .flow')).toHaveCount(0); // plus de courant
  });

  test('cours et exemples : schémas de piles lisibles, rien ne déborde', async ({ page }) => {
    await open(page, URL9);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.verre'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0, t = svg && svg.querySelector('text');
      const font = t ? parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width : null;
      return { name: x.dataset.fig, ok: !!svg && svg.getAttribute('aria-label').length > 40, w, font, card: card.width };
    }));
    expect(figs.map((f) => f.name).sort()).toEqual(['daniell', 'daniellSol', 'pac', 'pacCours', 'pacSol', 'pileCours']);
    for (const f of figs) {
      expect(f.ok, f.name).toBe(true);
      expect(f.w, f.name).toBeGreaterThan(200);
      expect(f.font, f.name).toBeGreaterThanOrEqual(9);
      expect(f.w, f.name).toBeLessThanOrEqual(f.card);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });
});

/* ---------- Brouillon intégré : écran partagé, aiguillage des symboles, modes de la calculatrice ---------- */
async function readyWorkspace(page, host) {
  await page.locator(host).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${host} .sheet[data-ready="1"]`, { timeout: 30000 });
}
const setCalc = (page, host, latex) => page.locator(`${host} .calc-field`).evaluate((f, l) => {
  if (f.setValue) f.setValue(l); else f.value = l;
  f.dispatchEvent(new Event('input', { bubbles: true }));
}, latex);

test.describe('brouillon intégré', () => {
  test('ordinateur : feuille et calculatrice côte à côte, sélecteur « Utiliser les symboles sur »', async ({ page }) => {
    test.skip(page.viewportSize().width < 760, 'sur téléphone : bouton qui ouvre le brouillon en plein écran');
    await open(page);
    await readyWorkspace(page, '#ws-train');
    const sheet = page.locator('#ws-train .sheet');
    await expect(sheet).toHaveClass(/is-inline/);
    await expect(sheet).toHaveClass(/is-split/);
    const paper = await sheet.locator('.sheet-paper').boundingBox(), calc = await sheet.locator('.calc-view').boundingBox();
    expect(calc.x).toBeGreaterThan(paper.x + paper.width - 2); // côte à côte
    await expect(sheet.locator('.route-label')).toHaveText('Utiliser les symboles sur');
    // symboles vers la calculatrice
    await sheet.locator('.mode-opt[data-mode="calc"]').click();
    await sheet.locator('.kb-tab', { hasText: '123' }).click();
    await sheet.locator('.kb-pane.is-active .key[data-k="7"]').click();
    await expect(sheet.locator('.calc-result')).toHaveText('= 7');
    // symboles vers la feuille : la calculatrice ne bouge plus
    await sheet.locator('.mode-opt[data-mode="sheet"]').click();
    await sheet.locator('.kb-tab', { hasText: '123' }).click();
    await sheet.locator('.kb-pane.is-active .key[data-k="8"]').click();
    expect(await sheet.locator('.sheet-lines math-field, .sheet-lines .line').last().evaluate((f) => f.getValue ? f.getValue('latex') : f.value)).toContain('8');
    await expect(sheet.locator('.calc-result')).toHaveText('= 7');
  });

  test('entraînement : la calculatrice dérive, cherche une primitive et intègre', async ({ page }) => {
    test.skip(page.viewportSize().width < 760, 'vérifiée sur grand écran');
    await open(page);
    await readyWorkspace(page, '#ws-train');
    const res = page.locator('#ws-train .calc-result');
    await setCalc(page, '#ws-train', '\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(x^{3}\\right)');
    await expect(res).toHaveClass(/is-expr/);
    await expect(res.locator('.katex-mathml annotation')).toHaveText('=3x^{2}');
    await setCalc(page, '#ws-train', '\\int x^{2}\\,\\mathrm{d}x');
    await expect(res.locator('.katex-mathml annotation')).toHaveText('=\\frac{x^{3}}{3}+C');
    await setCalc(page, '#ws-train', '\\int_{0}^{1}x^{2}\\,\\mathrm{d}x');
    await expect(res).toHaveText('= 0,3333333333');
    // les touches avancées ne sont pas verrouillées en entraînement
    await expect(page.locator('#ws-train .sheet')).not.toHaveAttribute('data-exam', '1');
  });

  test('évaluation : calculatrice en mode examen (fonctions standard seulement)', async ({ page }) => {
    test.skip(page.viewportSize().width < 760, 'vérifiée sur grand écran');
    await open(page);
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ unlocked: true, streak: 5, best: 5 })), KEY);
    await page.reload();
    await page.waitForFunction(() => window.Course);
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    await readyWorkspace(page, '#ws-exam');
    const sheet = page.locator('#ws-exam .sheet');
    await expect(sheet).toHaveAttribute('data-exam', '1');
    await expect(sheet.locator('.exam-flag')).toBeVisible();
    const res = sheet.locator('.calc-result');
    await setCalc(page, '#ws-exam', '\\int_{0}^{1}x^{2}\\,\\mathrm{d}x');
    await expect(res).toContainText('Mode examen');
    await setCalc(page, '#ws-exam', '\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(x^{3}\\right)');
    await expect(res).toContainText('Mode examen');
    await setCalc(page, '#ws-exam', '\\frac{3}{4}+\\sqrt{16}');
    await expect(res).toHaveText('= 4,75');
    // touche intégrale refusée côté calculatrice, permise sur la feuille
    await sheet.locator('.mode-opt[data-mode="calc"]').click();
    await sheet.locator('.kb-tab', { hasText: 'Symboles' }).click();
    await sheet.locator('.kb-pane.is-active .key[data-k="\\\\int_a^b"]').click();
    await expect(res).toContainText('Mode examen');
    await sheet.locator('.mode-opt[data-mode="sheet"]').click();
    await sheet.locator('.kb-tab', { hasText: 'Symboles' }).click();
    await sheet.locator('.kb-pane.is-active .key[data-k="\\\\int_a^b"]').click();
    expect(await sheet.locator('.sheet-lines math-field').last().evaluate((f) => f.getValue('latex'))).toContain('\\int');
    // « Utiliser comme réponse » remplit la question qui a le focus
    await page.locator('#exam .exam-q input').first().focus();
    await setCalc(page, '#ws-exam', '2\\times3');
    await sheet.locator('.calc-use').click();
    await expect(page.locator('#exam .exam-q input').first()).toHaveValue('6');
  });

  test('téléphone : bouton « Brouillon et calculatrice » qui ouvre le plein écran', async ({ page }) => {
    test.skip(page.viewportSize().width >= 760, 'sur grand écran, le brouillon est intégré à la page');
    await open(page);
    const launch = page.locator('#ws-train .workspace-launch');
    await launch.scrollIntoViewIfNeeded();
    await expect(launch).toBeVisible();
    await expect(page.locator('#ws-train .sheet')).toBeHidden();
    await launch.click();
    const sheet = page.locator('body > .sheet');
    await expect(sheet).toBeVisible();
    await page.waitForSelector('body > .sheet[data-ready="1"]', { timeout: 30000 });
    const box = await sheet.boundingBox(), vp = page.viewportSize();
    expect(box.width).toBeGreaterThanOrEqual(vp.width - 1);
    await sheet.locator('.sheet-close').click();
    await expect(page.locator('#ws-train .sheet')).toHaveCount(1); // revenu à sa place
    expect(await page.evaluate(() => document.documentElement.classList.contains('fs-lock'))).toBe(false);
  });
});

/* ---------- Zéro erreur dans la console ---------- */
test.describe('aucune erreur dans la console', () => {
  test.skip(({ isMobile }) => isMobile, 'vérifié sur ordinateur (le code est le même)');
  for (const url of PAGES) {
    test(url, async ({ page }) => {
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' || (SIX_STEPS.includes(url) && m.type() === 'warning')) errors.push(`${m.type()}: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page, url);
      await page.waitForTimeout(300);
      expect(errors).toEqual([]);
    });
  }
});
