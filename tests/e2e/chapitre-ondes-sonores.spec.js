// Chapitre 11 « Ondes sonores » : widgets « Manipuler », figures lisibles sur téléphone, solutions qui tiennent dans leur carte.
// npx playwright test -g "physique-1re/ondes-sonores(\.html| )"
const { test, expect } = require('@playwright/test');

const URL = 'physique-1re/ondes-sonores.html';
async function open(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}
const kpi = (w, i) => w.locator('.kpi').nth(i);

test.describe('chapitre 11 : physique-1re/ondes-sonores', () => {
  let errors;
  test.beforeEach(({ page }) => {
    errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  });
  test.afterEach(() => { expect(errors).toEqual([]); });

  test('manipuler : écho de la chauve-souris (exercice 1) puis du rein (exercice 5)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-echo');
    await w.locator('.preset', { hasText: 'chauve-souris' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^340\s?m\/s$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^59,5\s?m$/);
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText(/^350\s?ms$/);
    await w.locator('.preset', { hasText: 'rein' }).click();
    await expect(w.locator('select[data-k="c"]')).toHaveValue('1500');
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^6\s?cm$/);
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText(/^80\s?µs$/);
    // même distance dans l'air : l'écho revient plus tard
    await w.locator('select[data-k="c"]').selectOption('340');
    await expect(kpi(w, 2).locator('.kpi-value')).toHaveText(/^353\s?µs$/);
  });

  test('manipuler : niveau sonore de l’enceinte (exercice 2) et de la source de 10⁻⁵ W (exercice 3)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-niveau');
    await w.locator('.preset', { hasText: 'enceinte' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^0,0796\s?W\/m²$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^109\s?dB$/);
    await expect(kpi(w, 1).locator('.badge')).toHaveText(/dangereux/);
    await w.locator('.preset', { hasText: 'source' }).click();
    await expect(w.locator('.v-p')).toHaveText('10⁻⁵');
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^8,84\s?×\s?10⁻⁸\s?W\/m²$/);
    await expect(kpi(w, 1).locator('.badge')).toHaveText(/sans gêne/);
  });

  test('manipuler : même note, deux instruments (exercice 4)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-son');
    await w.locator('.preset', { hasText: 'enregistrement 2' }).click();
    await expect(w.locator('select[data-k="shape"]')).toHaveValue('instr2');
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^2,27\s?ms$/);
    await expect(kpi(w, 1).locator('.kpi-sub')).toHaveText(/la₃/);
    await w.locator('.preset', { hasText: 'son B' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^1,25\s?ms$/);
    await expect(kpi(w, 1).locator('.kpi-sub')).toHaveText(/plus aigu/);
  });

  test('cours et exemples : figures dessinées, lisibles, rien ne déborde', async ({ page }) => {
    await open(page);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.fig'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0;
      const sizes = svg ? [...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width) : [];
      return { name: x.dataset.fig, label: svg ? svg.getAttribute('aria-label').length : 0, w, font: Math.min(...sizes), card: card.width };
    }));
    expect(figs.map((f) => f.name).sort()).toEqual(['chauvesouris', 'echelle', 'echo', 'echographie', 'frequences', 'longitudinale', 'paroi', 'rec1', 'rec2', 'sonA', 'sonB']);
    for (const f of figs) {
      expect(f.label, f.name).toBeGreaterThan(40);
      expect(f.w, f.name).toBeGreaterThan(200);
      expect(f.font, f.name).toBeGreaterThanOrEqual(9);
      expect(f.w, f.name).toBeLessThanOrEqual(f.card + 40);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });

  test('entraînement : énoncés et solutions de chaque type tiennent dans la carte', async ({ page }) => {
    await open(page);
    const over = await page.evaluate(async () => {
      const bank = window.ChapterBank.make(), host = document.querySelector('#w-drill'), out = [];
      // l'énoncé dans un bloc simple, la solution dans un .sol-body, comme dans l'entraînement
      const box = document.createElement('div'), sol = document.createElement('div');
      sol.className = 'sol-body';
      host.appendChild(box); host.appendChild(sol);
      for (const [kind, gen] of Object.entries(bank.kinds)) {
        for (let i = 0; i < 4; i++) {
          const q = gen();
          box.innerHTML = q.html; sol.innerHTML = q.solution;
          window.Course.renderMath(box); window.Course.renderMath(sol);
          if (box.scrollWidth > box.clientWidth + 1 || sol.scrollWidth > sol.clientWidth + 1) out.push(kind);
          const svg = box.querySelector('svg.fig');
          if (svg && svg.getBoundingClientRect().width > box.clientWidth + 1) out.push(kind + ' (figure)');
        }
      }
      box.remove(); sol.remove();
      return [...new Set(out)];
    });
    expect(over).toEqual([]);
  });
});
