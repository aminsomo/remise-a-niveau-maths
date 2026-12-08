// Tests de bout en bout : affichage mobile, plein écran des graphiques, brouillon + calculatrice.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const manifest = JSON.parse(/\/\* BEGIN-JSON \*\/([\s\S]*)\/\* END-JSON \*\//
  .exec(fs.readFileSync(path.join(ROOT, 'assets', 'chapters.js'), 'utf8'))[1]);
const PAGES = ['index.html'].concat(...manifest.subjects.map((s) => s.chapters.map((c) => `${s.id}/${c.slug}.html`)));

async function open(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}

/**
 * Éléments visibles qui dépassent à droite de l'écran. Un élément rogné par un ancêtre
 * (overflow non visible) qui, lui, tient dans l'écran ne compte pas : c'est le cas des
 * zones défilantes prévues (formules longues, tableaux) et du MathML caché de KaTeX.
 */
async function overflowing(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const clipped = (el) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if ((cs.overflowX !== 'visible' || cs.clipPath !== 'none') && a.getBoundingClientRect().right <= W + 1) return true;
      }
      return false;
    };
    const bad = [];
    for (const el of document.querySelectorAll('main *, .topbar *, .hero *')) {
      if (el.closest('.katex-mathml') || (el.ownerSVGElement)) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.right <= W + 1) continue;
      if (clipped(el)) continue;
      bad.push(`${el.tagName.toLowerCase()}.${String(el.className)} « ${(el.textContent || '').trim().slice(0, 40)} » → ${Math.round(r.right)} > ${W}`);
    }
    return { scroll: document.documentElement.scrollWidth - W, bad: bad.slice(0, 6) };
  });
}

test.describe('aucun débordement horizontal', () => {
  for (const url of PAGES) {
    test(url, async ({ page }) => {
      await open(page, url);
      const o = await overflowing(page);
      expect(o.bad, 'éléments qui sortent de l’écran').toEqual([]);
      expect(o.scroll, 'la page ne doit pas défiler horizontalement').toBeLessThanOrEqual(1);
    });
  }
});

test('barre du haut d’une matière pas encore publiée : le bouton dit où l’on est', async ({ page }) => {
  await open(page, 'maths/suites.html');
  const trigger = page.locator('.floors-trigger');
  await expect(trigger).toHaveAttribute('aria-label', /Mathématiques, Terminale/);
  await trigger.click();
  await expect(page.locator('#floors-panel')).toBeVisible();
  await expect(page.locator('#floors-panel .floors-home')).toHaveAttribute('href', '../index.html');
});

test('le curseur inutile est vraiment masqué (attribut hidden)', async ({ page }) => {
  await open(page, 'maths/suites.html');
  const w = page.locator('#w-suite');
  await w.locator('select[data-k="type"]').selectOption('g');
  await expect(w.locator('.only-g')).toBeVisible();
  await expect(w.locator('.only-a')).toBeHidden();
  await w.locator('select[data-k="type"]').selectOption('a');
  await expect(w.locator('.only-a')).toBeVisible();
  await expect(w.locator('.only-g')).toBeHidden();
});

test('chaque graphique a un bouton plein écran qui fonctionne', async ({ page }) => {
  await open(page, 'maths/suites.html');
  const w = page.locator('#w-suite');
  const btn = w.locator('.fs-btn');
  await expect(btn).toBeVisible();
  const box = await btn.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(40); // cible tactile
  const before = await w.evaluate((n) => Array.from(n.children).map((c) => c.tagName + '.' + c.className).join('|'));
  const small = await w.locator('canvas').boundingBox();

  await btn.click();
  await expect(w).toHaveClass(/is-fs/);
  const vp = page.viewportSize();
  const full = await w.boundingBox();
  expect(full.width).toBeGreaterThanOrEqual(vp.width - 1);
  expect(full.height).toBeGreaterThanOrEqual(vp.height - 2);
  const big = await w.locator('canvas').boundingBox();
  expect(big.width * big.height).toBeGreaterThan(small.width * small.height * 0.99);
  // les réglages restent utilisables en plein écran
  const slider = w.locator('input[data-k="N"]');
  await slider.scrollIntoViewIfNeeded();
  await expect(slider).toBeVisible();
  await slider.fill('10');
  await expect(w.locator('output[data-show="N"]')).toHaveText('10');
  await expect(w.locator('.readout')).toContainText('u_9');
  // aucune barre de défilement de page pendant le plein écran
  expect(await page.evaluate(() => document.documentElement.classList.contains('fs-lock'))).toBe(true);

  await w.locator('.fs-btn').click();
  await expect(w).not.toHaveClass(/is-fs/);
  const after = await w.evaluate((n) => Array.from(n.children).map((c) => c.tagName + '.' + c.className).join('|'));
  expect(after).toBe(before);
  expect(await page.evaluate(() => document.documentElement.classList.contains('fs-lock'))).toBe(false);

  // Échap quitte aussi
  await btn.click();
  await expect(w).toHaveClass(/is-fs/);
  await page.keyboard.press('Escape');
  await expect(w).not.toHaveClass(/is-fs/);
});

test('tous les widgets à graphique de toutes les pages ont le bouton plein écran', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'vérification structurelle : une seule fois');
  // ouvre toutes les pages (47 et plus, KaTeX chargé depuis le CDN) : près d'une minute à elle seule
  test.slow();
  for (const url of PAGES.slice(1)) {
    await open(page, url);
    const missing = await page.evaluate(() => Array.from(document.querySelectorAll('.widget'))
      .filter((w) => w.querySelector('canvas') && !w.querySelector(':scope > .fs-btn')).length);
    expect(missing, url).toBe(0);
  }
});

test('chaque exercice a un bouton calculatrice juste après « Vérifier »', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'vérification structurelle : une seule fois');
  // ouvre toutes les pages (47 et plus, KaTeX chargé depuis le CDN) : près d'une minute à elle seule
  test.slow();
  let drills = 0;
  for (const url of PAGES.slice(1)) {
    await open(page, url);
    const r = await page.evaluate(() => Array.from(document.querySelectorAll('.drill-check')).map((c) =>
      !!(c.nextElementSibling && c.nextElementSibling.classList.contains('drill-calc') && c.nextElementSibling.querySelector('svg'))));
    drills += r.length;
    expect(r.every(Boolean), url).toBe(true);
  }
  expect(drills).toBeGreaterThan(10);
});

/* ---------- Brouillon : feuille et calculatrice « comme au stylo » ---------- */
async function openSheet(page) {
  await page.locator('#w-drill .drill-calc').click();
  await expect(page.locator('.sheet')).toBeVisible();
  await page.waitForSelector('.sheet[data-ready="1"]', { timeout: 30000 });
}
const kkey = (page, k) => page.locator(`.kb-pane.is-active .key[data-k="${k.replace(/\\/g, '\\\\')}"]`).first();
const tab = (page, name) => page.locator('.kb-tab', { hasText: name }).click();
const nextBox = (page) => page.locator('.key-nav[aria-label="Case suivante"]').click();

test('brouillon : feuille noire plein écran, maths écrites comme au stylo', async ({ page }) => {
  await open(page, 'maths/suites.html');
  await openSheet(page);
  const sheet = page.locator('.sheet');
  const vp = page.viewportSize(), box = await sheet.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(vp.width - 1);
  expect(box.height).toBeGreaterThanOrEqual(vp.height - 2);
  expect(await sheet.evaluate((n) => getComputedStyle(n).backgroundColor)).toBe('rgb(11, 12, 14)');
  await expect(page.locator('.sheet-q')).toContainText(/Calcule|calcule/);
  await page.locator('.mode-opt[data-mode="sheet"]').click();
  await expect(page.locator('.mode-opt[data-mode="sheet"]')).toHaveAttribute('aria-checked', 'true');

  // fraction : une barre et deux cases ; intégrale : deux bornes
  await tab(page, 'Symboles');
  await kkey(page, '\\frac{a}{b}').click();
  await tab(page, '123');
  await kkey(page, '1').click(); await nextBox(page); await kkey(page, '2').click();
  const line = page.locator('.sheet-lines math-field').first();
  expect(await line.evaluate((f) => f.getValue('latex'))).toMatch(/\\frac\{?1\}?\{?2\}?/);
  await page.locator('.key-eq').click(); // ↵ : nouvelle ligne
  await expect(page.locator('.sheet-lines math-field')).toHaveCount(2);
  await tab(page, 'Symboles');
  await kkey(page, '\\int_a^b').click();
  const l2 = await page.locator('.sheet-lines math-field').nth(1).evaluate((f) => f.getValue('latex'));
  expect(l2).toContain('\\int_');
  expect(l2).toContain('placeholder');

  // conservé après rechargement
  await page.keyboard.press('Escape');
  await page.reload();
  await page.waitForFunction(() => window.Course);
  await openSheet(page);
  await page.locator('.mode-opt[data-mode="sheet"]').click();
  expect(await page.locator('.sheet-lines math-field').first().evaluate((f) => f.getValue('latex'))).toMatch(/frac/);
});

test('brouillon : calculatrice avec intégrale, fraction, réponse', async ({ page }) => {
  await open(page, 'maths/suites.html');
  await openSheet(page);
  await page.locator('.mode-opt[data-mode="calc"]').click();
  await expect(page.locator('.mode-opt[data-mode="calc"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.kb-tab', { hasText: '123' })).toHaveAttribute('aria-selected', 'true');
  // ∫₀¹ x² dx
  await tab(page, 'Symboles');
  await kkey(page, '\\int_a^b').click();
  await tab(page, '123');
  await kkey(page, '0').click(); await nextBox(page);
  await kkey(page, '1').click(); await nextBox(page);
  await kkey(page, 'x').click(); await kkey(page, 'x^{2}').click();
  await expect(page.locator('.calc-result')).toHaveText('= 0,3333333333');
  await page.locator('.key-eq').click();
  await expect(page.locator('.calc-result')).toHaveClass(/is-done/);
  // erreur compréhensible : case vide
  await page.locator('.key-ctl', { hasText: 'AC' }).click();
  await kkey(page, '\\frac{a}{b}').click();
  await page.locator('.key-eq').click();
  await expect(page.locator('.calc-result')).toHaveText(/case est vide/i);
  // 3/4 + 1 → 1,75, utilisé comme réponse
  await page.locator('.key-ctl', { hasText: 'AC' }).click();
  await kkey(page, '3').click(); await kkey(page, '\\frac{a}{b}').click(); await kkey(page, '4').click();
  await page.locator('.key-nav[aria-label="Avancer"]').click();
  await kkey(page, '+').click(); await kkey(page, '1').click();
  await expect(page.locator('.calc-result')).toHaveText('= 1,75');
  // vers la feuille, puis réponse
  await page.locator('.calc-act', { hasText: 'Vers la feuille' }).click();
  await page.locator('.calc-use').click();
  await expect(page.locator('.sheet')).toBeHidden();
  await expect(page.locator('#w-drill input')).toHaveValue('1,75');
  expect(await page.evaluate(() => document.documentElement.classList.contains('fs-lock'))).toBe(false);
  // degrés
  await page.locator('#w-drill .drill-calc').click();
  await page.locator('.calc-flag').click();
  await expect(page.locator('.calc-flag')).toHaveText('DEG');
  await page.locator('.key-ctl', { hasText: 'AC' }).click();
  await kkey(page, '\\cos').click(); await kkey(page, '6').click(); await kkey(page, '0').click();
  await expect(page.locator('.calc-result')).toHaveText('= 0,5');
});

test('brouillon : écriture au stylo et effacement annulable', async ({ page }) => {
  await open(page, 'maths/suites.html');
  await openSheet(page);
  await page.locator('.mode-opt[data-mode="sheet"]').click();
  await page.locator('.seg-btn[data-tool="pen"]').click();
  const ink = await page.locator('.sheet-ink').boundingBox();
  await page.mouse.move(ink.x + 30, ink.y + 40);
  await page.mouse.down();
  await page.mouse.move(ink.x + 90, ink.y + 60, { steps: 6 });
  await page.mouse.move(ink.x + 140, ink.y + 30, { steps: 6 });
  await page.mouse.up();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('sheet-ink:maths/suites') || '[]').length);
  expect(await saved()).toBe(1);
  await page.locator('.sheet-tool').click();
  expect(await saved()).toBe(0);
  await expect(page.locator('.sheet-tool')).toContainText('Annuler');
  await page.locator('.sheet-tool').click();
  expect(await saved()).toBe(1);
});

test('brouillon sans réseau : repli sur une saisie simple', async ({ page }) => {
  await page.route('**/mathlive@*/**', (r) => r.abort());
  await open(page, 'maths/suites.html');
  await openSheet(page);
  await expect(page.locator('.load-note')).toContainText('saisie simple');
  await page.locator('.mode-opt[data-mode="calc"]').click();
  await page.locator('.calc-field').fill('3/4+1');
  await page.locator('.calc-field').press('Enter');
  await expect(page.locator('.calc-result')).toHaveText('= 1,75');
});

test('graphique lisible : texte des graduations d’au moins 12 px', async ({ page }) => {
  await open(page, 'maths/suites.html');
  // on relit la police réellement utilisée par le canevas lors du dernier dessin
  const size = await page.evaluate(() => {
    const c = document.querySelector('#w-suite canvas');
    return parseFloat(c.getContext('2d').font.match(/(\d+(\.\d+)?)px/)[1]);
  });
  expect(size).toBeGreaterThanOrEqual(12);
});

/* ---------- Chapitres de Première : chaque exercice généré est cohérent ---------- */
const PREMIERE = [].concat(...manifest.subjects.filter((s) => s.level === '1re')
  .map((s) => s.chapters.map((c) => ({ url: `${s.id}/${c.slug}.html`, sig: s.id.startsWith('physique') }))));

test.describe('exercices de Première : réponses finies et arrondis acceptés', () => {
  test.skip(({ isMobile }) => isMobile, 'logique indépendante de l’appareil : vérifiée sur ordinateur');
  for (const { url, sig } of PREMIERE) {
    test(url, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page, url);
      const n = await page.locator('.drill-check').count();
      expect(n, 'au moins un exercice auto-généré').toBeGreaterThan(0);
      const res = await page.evaluate(async ({ sig }) => {
        const bad = [];
        const roots = Array.from(document.querySelectorAll('.drill-check')).map((b) => b.closest('.widget'));
        for (const root of roots) {
          const input = root.querySelector('.drill input, .answer input'), check = root.querySelector('.drill-check'), fb = root.querySelector('.feedback');
          for (let i = 0; i < 25; i++) {
            root.courseDrill.next();
            const cur = root.courseDrill.current(), a = cur.answer;
            const q = root.querySelector('.drill-q').textContent.trim();
            if (!q) bad.push(`${root.id}: question vide`);
            if (cur.choices) { // QCM de l'entraînement des chapitres en 6 étapes
              root.querySelectorAll('.choice')[a].click();
              if (!fb.classList.contains('ok')) bad.push(`${root.id}: bon choix refusé pour « ${q} »`);
              continue;
            }
            if (cur.equation) { // équation à compléter : des entiers ≥ 1, acceptés par le diagnostic et par la page
              if (!Array.isArray(a) || !a.every((k) => Number.isInteger(k) && k >= 1) || cur.diagnose(a) !== null) { bad.push(`${root.id}: équation incohérente pour « ${q} »`); continue; }
              root.querySelectorAll('.eq-fill .coef').forEach((box, j) => { box.value = a[j] === 1 ? '' : String(a[j]); });
              if (a.every((k) => k === 1)) root.querySelector('.eq-fill .coef').value = '1'; // toutes vides : refusé, on écrit un 1
              root.querySelector('.eq-check').click();
              if (!fb.classList.contains('ok')) bad.push(`${root.id}: équation juste refusée pour « ${q} »`);
              continue;
            }
            if (typeof a !== 'number' || !isFinite(a)) { bad.push(`${root.id}: réponse non finie pour « ${q} »`); continue; }
            // ce qu'un élève taperait : un entier tel quel (5 273 K), sinon 3 chiffres significatifs (physique)
            // ou un arrondi au centième (maths)
            const typed = Number.isInteger(a) ? a : (sig || Math.abs(a) < 0.1) ? Number(a.toPrecision(3)) : Math.round(a * 100) / 100;
            input.value = String(typed).replace('.', ',');
            check.click();
            if (!fb.classList.contains('ok')) bad.push(`${root.id}: « ${input.value} » refusé pour « ${q} » (attendu ${a})`);
          }
        }
        return bad;
      }, { sig });
      expect(res.slice(0, 5)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});

/* ---------- Accueil : cartes par matière (assets/home.js) ---------- */
const PUBLISHED = manifest.subjects.flatMap((s) => s.chapters.filter((c) => c.published)
  .map((c) => ({ s, c, href: `${s.id}/${c.slug}.html` })));
const HIDDEN = manifest.subjects.flatMap((s) => s.chapters.filter((c) => !c.published).map((c) => `${s.id}/${c.slug}.html`));
function consoleErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

test.describe('accueil', () => {
  test('une carte par matière : disponibles cliquables, à venir non cliquables', async ({ page }) => {
    const errors = consoleErrors(page);
    await open(page, 'index.html');
    await expect(page.locator('#subjects > .subject-card')).toHaveCount(manifest.matieres.length);
    const open_ = new Set(PUBLISHED.map((p) => p.s.matiere));
    for (const m of manifest.matieres) {
      const card = page.locator(`.subject-card[data-matiere="${m.id}"]`);
      await expect(card).toContainText(m.title);
      if (open_.has(m.id)) {
        await expect(card.locator('button.subject-face')).toHaveAttribute('aria-expanded', 'false');
      } else {
        await expect(card.locator('button, a')).toHaveCount(0);
        await expect(card).toContainText('Bientôt disponible');
      }
    }
    await expect(page.locator('#stat-chapters')).toHaveText(String(PUBLISHED.length));
    // la liste de la méthode ne doit pas hériter du fil collant des chapitres (.steps de style.css)
    expect(await page.locator('#methode ol').evaluate((e) => getComputedStyle(e).position)).toBe('static');
    for (const href of HIDDEN) await expect(page.locator(`#subjects a[href="${href}"]`)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('déplier une matière : niveaux, chapitres publiés, liens intacts, rien ne déborde', async ({ page, request }) => {
    const errors = consoleErrors(page);
    await open(page, 'index.html');
    const trigger = page.locator('#carte-physique');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator('#panneau-physique');
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL(/#physique-1re$/);
    const tabs = panel.getByRole('tab');
    await expect(tabs).toHaveCount(manifest.levels.length);
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    for (const [i, l] of manifest.levels.entries()) {
      await expect(tabs.nth(i)).toContainText(l.short);
      const any = PUBLISHED.some((p) => p.s.matiere === 'physique' && p.s.level === l.id);
      if (any) await expect(tabs.nth(i)).toBeEnabled(); else await expect(tabs.nth(i)).toBeDisabled();
    }
    const expected = PUBLISHED.filter((p) => p.s.matiere === 'physique' && p.s.level === '1re').map((p) => p.href);
    const rows = panel.locator('.level-pane:not([hidden]) a.chapter-row');
    await expect(rows).toHaveCount(expected.length);
    expect(await rows.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(expected);
    await expect(panel.locator('.soon-row')).toContainText('bientôt');
    for (const href of expected) expect((await request.get(href)).status(), href).toBe(200);
    await page.waitForTimeout(800); // fin du dépliage
    const o = await overflowing(page);
    expect(o.bad, 'éléments qui sortent de l’écran').toEqual([]);
    expect(o.scroll).toBeLessThanOrEqual(1);
    // refermer : le panneau se replie puis disparaît
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    // un chapitre s'ouvre bien depuis la liste
    await trigger.click();
    await rows.first().click();
    await expect(page).toHaveURL(new RegExp(expected[0].replace(/\./g, '\\.') + '$'));
    expect(errors).toEqual([]);
  });

  test('clavier : Entrée ouvre, flèches sur les onglets, Échap referme', async ({ page, isMobile }) => {
    test.skip(isMobile, 'clavier : vérifié sur ordinateur');
    await open(page, 'index.html');
    const trigger = page.locator('#carte-physique');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#panneau-physique')).toBeVisible();
    const tab = page.locator('#onglet-physique-1re');
    await tab.focus();
    await page.keyboard.press('ArrowRight'); // seuls les niveaux ouverts sont atteints
    await expect(tab).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#panneau-physique')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('ancres des pages de chapitre : la bonne carte s’ouvre sur le bon niveau', async ({ page }) => {
    const errors = consoleErrors(page);
    await open(page, 'index.html#physique-1re');
    await expect(page.locator('#panneau-physique')).toBeVisible();
    await expect(page.locator('#onglet-physique-1re')).toHaveAttribute('aria-selected', 'true');
    // matière sans chapitre publié (nouveau chargement) : la page reste stable, aucun panneau
    await page.goto('about:blank');
    await open(page, 'index.html#maths-1re');
    await expect(page.locator('.subject-panel:not([hidden])')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('mouvement réduit : tout est visible tout de suite', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'index.html');
    const opacity = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).opacity);
    expect(await opacity('#methode .method-steps li')).toBe('1');
    await page.locator('#carte-physique').click();
    // aucune animation : durées de transition ramenées à ~0 (style.css les force à 0,01 ms), puis opacité 1
    const durations = await page.locator('#panneau-physique .panel-body').evaluate((e) => getComputedStyle(e).transitionDuration.split(',').map(parseFloat));
    for (const d of durations) expect(d).toBeLessThan(0.02);
    await expect.poll(() => opacity('#panneau-physique .panel-body')).toBe('1');
    const anim = await page.locator('#panneau-physique .chapter-list > li').first().evaluate((e) => getComputedStyle(e).animationName);
    expect(anim).toBe('none');
  });
});

/* ---------- Se déplacer dans un graphique ---------- */
const view = (loc) => loc.evaluate((c) => { const v = c.coursePlot.ev; return { xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax }; });

test('graphique : zoom, déplacement, recentrage', async ({ page, isMobile }) => {
  await open(page, 'maths/suites.html');
  const w = page.locator('#w-suite'), canvas = w.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const v0 = await view(canvas);
  const home = w.locator('.plot-tool[aria-label="Recentrer le graphique"]');
  await expect(home).toBeHidden();

  await w.locator('.plot-tool[aria-label="Zoomer"]').click();
  const v1 = await view(canvas);
  expect((v1.xmax - v1.xmin) / (v0.xmax - v0.xmin)).toBeCloseTo(1 / 1.5, 3);
  await expect(home).toBeVisible();

  // glisser vers la gauche : on voit plus loin à droite
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const v2 = await view(canvas);
  expect(v2.xmin).toBeGreaterThan(v1.xmin + (v1.xmax - v1.xmin) * 0.3);

  // les curseurs de la page ne réinitialisent pas la vue de l'élève
  await w.locator('input[data-k="N"]').fill('30');
  const v3 = await view(canvas);
  expect(v3.xmin).toBeGreaterThan(v0.xmin);

  await home.click();
  const v4 = await view(canvas);
  expect(v4.xmax - v4.xmin).toBeCloseTo((await canvas.evaluate((c) => c.coursePlot.view.xmax - c.coursePlot.view.xmin)), 5);
  await expect(home).toBeHidden();

  if (!isMobile) {
    // Ctrl + molette zoome ; la molette seule laisse défiler la page
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -300);
    await page.keyboard.up('Control');
    const v5 = await view(canvas);
    expect(v5.xmax - v5.xmin).toBeLessThan(v4.xmax - v4.xmin);
    // clavier
    await canvas.focus();
    await page.keyboard.press('0');
    await page.keyboard.press('ArrowRight');
    const v6 = await view(canvas);
    expect(v6.xmin).toBeGreaterThan(v4.xmin);
  }
});

test('graphique où l’on déplace un point : le glisser reste au point, la main active le déplacement', async ({ page }) => {
  await open(page, 'maths/complexes.html');
  const canvas = page.locator('canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  const wrap = canvas.locator('xpath=..');
  const hand = wrap.locator('.plot-tool[aria-label="Se déplacer dans le repère"]');
  await expect(hand).toBeVisible();
  const v0 = await view(canvas);
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5, { steps: 4 });
  await page.mouse.up();
  expect(await view(canvas)).toEqual(v0);
  await hand.click();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.4, { steps: 4 });
  await page.mouse.up();
  expect((await view(canvas)).xmin).toBeGreaterThan(v0.xmin);
});

test('chaque graphique avec axes propose les outils de navigation', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'vérification structurelle : une seule fois');
  for (const url of PAGES.slice(1)) {
    await open(page, url);
    const r = await page.evaluate(() => Array.from(document.querySelectorAll('canvas.plot')).filter((c) => c.coursePlot && c.coursePlot.navigable)
      .map((c) => !!(c.parentElement.classList.contains('plot-wrap') && c.parentElement.querySelector('.plot-tools'))));
    expect(r.every(Boolean), url).toBe(true);
  }
});

/* ---------- Curseurs : aucune erreur aux valeurs extrêmes ---------- */
test.describe('curseurs poussés aux extrêmes : aucune erreur', () => {
  test.skip(({ isMobile }) => isMobile, 'logique indépendante de l’appareil : vérifiée sur ordinateur');
  for (const url of PAGES.slice(1)) {
    test(url, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page, url);
      const bad = await page.evaluate(() => {
        const out = [];
        const fire = (el) => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
        document.querySelectorAll('.widget input[type="range"]').forEach((r) => {
          const w = r.closest('.widget');
          const initial = r.value;
          for (const v of [r.min, r.max, initial]) {
            r.value = v; fire(r);
            w.querySelectorAll('.readout').forEach((ro) => {
              if (/NaN|undefined|Infinity/.test(ro.textContent)) out.push(`${w.id} ${r.dataset.k}=${v} : « ${ro.textContent.trim().slice(0, 80)} »`);
            });
          }
        });
        document.querySelectorAll('.widget select[data-k]').forEach((s) => {
          const initial = s.value;
          Array.from(s.options).forEach((o) => { s.value = o.value; fire(s); });
          s.value = initial; fire(s);
        });
        return out;
      });
      expect(bad.slice(0, 5)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});

/* ---------- Chapitres au design system (assets/chapter-ds.css) ---------- */
// un chapitre par dossier : la suite générale (débordements, console) parcourt déjà toutes les pages
const DS_PAGES = ['physique-1re/energie-enjeux.html', 'physique/ondes.html', 'maths/suites.html', 'maths-1re/suites.html', 'prepa/'
  ].map((u) => (u.endsWith('/') ? PAGES.find((p) => p.startsWith(u)) : u));

test.describe('chapitres au design system', () => {
  for (const url of DS_PAGES) {
    if (url === 'physique-1re/energie-enjeux.html') test(`${url} : navigation à étages (matière, niveau, parcours, chapitres)`, async ({ page }) => {
      await open(page, url);
      await expect(page.locator('#site-nav, .menu-btn')).toHaveCount(0);
      const trigger = page.locator('.floors-trigger');
      const panel = page.locator('#floors-panel');
      await expect(panel).toBeHidden();
      await trigger.click();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const pressed = (floor) => panel.locator(`[data-floor="${floor}"][aria-pressed="true"]`);
      await expect(pressed('matiere')).toContainText('Physique');
      await expect(pressed('level')).toContainText('Première');
      await expect(pressed('track')).toContainText('Spécialité');
      // sur téléphone le libellé court est affiché en entier, jamais tronqué
      const cut = await page.locator('.crumb-short').evaluate((e) => e.scrollWidth - e.clientWidth);
      expect(cut).toBeLessThanOrEqual(0);
      const current = panel.locator('[aria-current="page"]');
      if (page.viewportSize().width > 760) await expect(current).toBeInViewport();
      else { await current.scrollIntoViewIfNeeded(); await expect(current).toBeInViewport(); }
      await expect(panel.locator('[data-floor="matiere"][data-id="philosophie"]')).toBeDisabled();
      // le panneau tient dans l'écran
      const box = await panel.boundingBox();
      const view = page.viewportSize();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(view.width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(view.height + 1);
      expect((await overflowing(page)).bad).toEqual([]);
      // choisir un étage reconstruit le panneau sans le fermer et garde le focus
      await pressed('level').click();
      await expect(panel).toBeVisible();
      await expect(pressed('level')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      await expect(trigger).toBeFocused();
      // rouvert, il repart du chapitre en cours ; un clic ailleurs le ferme
      await trigger.click();
      await expect(pressed('matiere')).toContainText('Physique');
      await page.mouse.click(5, view.height - 5);
      await expect(panel).toBeHidden();
    });

    test(`${url} : noir mat, fil des étapes en pilule collante, rien ne déborde`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await open(page, url);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bg).toBe('rgb(10, 10, 10)');
      await expect(page.locator('.floors-trigger')).toBeVisible();
      const pill = page.locator('.steps ol');
      if (await pill.count()) { // chapitres en 6 étapes
        expect(parseFloat(await pill.evaluate((e) => getComputedStyle(e).borderTopLeftRadius))).toBeGreaterThan(18);
        // le fil reste collé sous la barre du haut pendant la lecture
        await page.locator('#evaluation').scrollIntoViewIfNeeded();
        const top = await pill.evaluate((e) => e.getBoundingClientRect().top);
        expect(top).toBeGreaterThanOrEqual(0);
        expect(top).toBeLessThan(140);
      }
      const o = await overflowing(page);
      expect(o.bad).toEqual([]);
      expect(o.scroll).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });

    test(`${url} : mouvement réduit, les cartes ne sont pas animées`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, url);
      const names = await page.locator('.bento > .box').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
      for (const n of names) expect(n).toBe('none');
    });
  }
});
