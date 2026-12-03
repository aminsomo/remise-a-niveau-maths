// Chapitre 12 « Ondes électromagnétiques » : widgets « Manipuler », figures SVG lisibles sur téléphone,
// solutions qui tiennent dans leur carte.
// npx playwright test -g "physique-1re/ondes-electromagnetiques(\.html| )"
const { test, expect } = require('@playwright/test');

const URL = 'physique-1re/ondes-electromagnetiques.html';
async function open(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}
const kpi = (w, i) => w.locator('.kpi').nth(i).locator('.kpi-value');

test.describe('chapitre 12 : physique-1re/ondes-electromagnetiques', () => {
  let errors;
  test.beforeEach(({ page }) => {
    errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' || /KaTeX|LaTeX-incompatible/.test(m.text())) errors.push(m.text()); });
  });
  test.afterEach(() => { expect(errors).toEqual([]); });

  test('manipuler : ν = c / λ du pointeur vert, puis du laser de chirurgie (infrarouge)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-spectre');
    await w.locator('.preset', { hasText: 'pointeur vert' }).click();
    await expect(kpi(w, 0)).toHaveText(/^5,64 × 10¹⁴\s?Hz$/);
    await expect(kpi(w, 1)).toHaveText('visible');
    await expect(kpi(w, 2)).toHaveText('vert');
    await w.locator('.preset', { hasText: '810 nm' }).click();
    await expect(kpi(w, 0)).toHaveText(/^3,7 × 10¹⁴\s?Hz$/);
    await expect(kpi(w, 1)).toHaveText('IR');
    await expect(kpi(w, 2)).toHaveText('invisible');
  });

  test('manipuler : loi de Wien du Soleil et du corps (1) de l’exercice 2', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-wien');
    await w.locator('.preset', { hasText: 'Soleil' }).click();
    await expect(kpi(w, 0)).toHaveText(/^500\s?nm$/);
    await expect(kpi(w, 1)).toHaveText('visible');
    await w.locator('.preset', { hasText: 'Exercice 2' }).click();
    await expect(kpi(w, 0)).toHaveText(/^725\s?nm$/);
    await expect(kpi(w, 2)).toHaveText(/^3\s?727\s?°C$/);
    await w.locator('.preset', { hasText: 'filament' }).click();
    await expect(kpi(w, 1)).toHaveText('IR');
  });

  test('manipuler : irradiance du pointeur (exercice d’application) et du laser de chirurgie (exercice 3)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-laser');
    await w.locator('.preset', { hasText: 'Application' }).click();
    await expect(kpi(w, 0)).toHaveText(/^3,14 × 10⁻⁶\s?m²$/);
    await expect(kpi(w, 1)).toHaveText(/^63\s?700\s?W·m⁻²$/);
    await expect(kpi(w, 2)).toHaveText(/^0,4\s?J$/);
    await w.locator('.preset', { hasText: 'chirurgie' }).click();
    await expect(kpi(w, 1)).toHaveText(/^1\s?410\s?W·m⁻²$/);
    await expect(kpi(w, 2)).toHaveText(/^0,2\s?J$/);
  });

  test('figures : toutes dessinées, textes dans leur cadre, lisibles sur téléphone', async ({ page }) => {
    await open(page);
    const figs = await page.locator('figure[data-fig] svg').count();
    expect(figs).toBe(await page.locator('figure[data-fig]').count());
    const bad = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('svg.fig').forEach((svg) => {
        const vb = svg.viewBox.baseVal, scale = svg.getBoundingClientRect().width / vb.width;
        if (!scale) return; // figure d'une solution repliée
        svg.querySelectorAll('text').forEach((t) => {
          if (!t.textContent.trim()) return;
          const b = t.getBBox();
          if (b.x < -0.5 || b.y < -0.5 || b.x + b.width > vb.width + 0.5 || b.y + b.height > vb.height + 0.5) out.push(`${svg.getAttribute('class')} « ${t.textContent} » hors du cadre`);
          const px = parseFloat(getComputedStyle(t).fontSize) * scale;
          if (px < 6.5) out.push(`${svg.getAttribute('class')} « ${t.textContent} » : ${px.toFixed(1)} px`);
        });
      });
      return out;
    });
    expect(bad).toEqual([]);
  });

  test('exemples : solutions ouvertes sans débordement, page sans défilement horizontal', async ({ page }) => {
    await open(page);
    await page.locator('#exemples details.solution summary').evaluateAll((s) => s.forEach((x) => x.click()));
    await page.waitForTimeout(200);
    const over = await page.locator('#exemples .box').evaluateAll((boxes) => boxes
      .filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.id));
    expect(over).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    // la figure de la solution de l'exercice 2 porte les pointillés de λmax
    await expect(page.locator('#ex-2 .sol-body svg [data-lmax]')).toHaveCount(2);
  });
});
