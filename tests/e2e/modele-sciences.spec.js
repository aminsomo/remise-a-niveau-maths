// Le modèle de chapitre scientifique fonctionne tel quel dans le navigateur.
// npx playwright test -g "chapitre-sciences-modele"
const { test, expect } = require('@playwright/test');

const URL = 'templates/chapitre-sciences-modele.html';

test.describe('modèle de chapitre : templates/chapitre-sciences-modele', () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(URL);
    await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
    await page.evaluate(() => document.fonts && document.fonts.ready);
  });
  test.afterEach(() => { expect(errors).toEqual([]); });

  test('six étapes, bento à 2 colonnes sur ordinateur et 1 sur téléphone, aucun débordement', async ({ page }) => {
    const ids = await page.locator('main section.step').evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(['cours', 'exemples', 'manipuler', 'entrainement', 'evaluation', 'validation']);
    const cols = await page.locator('#cours .bento').first().evaluate((b) => getComputedStyle(b).gridTemplateColumns.split(' ').length);
    expect(cols).toBe(page.viewportSize().width > 860 ? 2 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });

  test('manipuler : un préréglage met à jour les cartes d’indicateurs', async ({ page }) => {
    await page.locator('#w-demo .preset', { hasText: 'bouilloire' }).click();
    await expect(page.locator('#w-demo .kpi-value').nth(1)).toHaveText(/1\s?000\s?Wh/);
  });

  test('parcours : série de 5 → évaluation 20/20 → chapitre validé', async ({ page, isMobile }) => {
    test.slow();
    for (let i = 0; i < 5; i++) {
      const cur = await page.evaluate(() => { const c = document.querySelector('#w-drill').courseDrill.current(); return { mcq: !!c.choices, a: c.answer }; });
      if (cur.mcq) await page.locator('#w-drill .choice').nth(cur.a).click();
      else {
        await page.locator('#w-drill .answer input').fill(String(cur.a).replace('.', ','));
        await page.locator('#w-drill .drill-check').click();
      }
      await expect(page.locator('#w-drill .verdict.ok')).toBeVisible();
      await page.locator('#w-drill .verdict .btn', { hasText: 'Question suivante' }).click();
    }
    await page.locator('#exam .btn', { hasText: 'Commencer' }).click();
    const qs = await page.evaluate(() => document.querySelector('#exam').courseExam.questions().map((q) => ({ mcq: !!q.choices, a: q.answer })));
    for (let i = 0; i < qs.length; i++) {
      const card = page.locator('#exam .exam-q').nth(i);
      if (qs[i].mcq) await card.locator('.choice').nth(qs[i].a).click();
      else await card.locator('input').fill(String(qs[i].a).replace('.', ','));
    }
    if (!isMobile) await expect(page.locator('#ws-exam')).toBeVisible();
    await page.locator('#exam .btn', { hasText: 'Rendre' }).click();
    await expect(page.locator('#validation-card')).toHaveClass(/is-valid/);
  });
});
