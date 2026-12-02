// Chapitre 10 « Notion d'onde » : widgets « Manipuler », couleurs, figures.
// npx playwright test -g "physique-1re/ondes(\.html| )"
const { test, expect } = require('@playwright/test');

const URL = 'physique-1re/ondes.html';
async function open(page) {
  await page.goto(URL);
  await page.waitForFunction(() => window.Course && document.querySelector('.topbar'));
  await page.evaluate(() => document.fonts && document.fonts.ready);
}
const kpi = (w, i) => w.locator('.kpi').nth(i);

test.describe('chapitre 10 : physique-1re/ondes · notion d’onde', () => {
  test('couleurs : λ, c, f, T et d ont la même couleur dans la formule, le curseur, la légende et l’indicateur', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const raw = (v) => { const d = document.createElement('i'); d.style.color = v; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
      const css = (v) => raw(`var(${v})`);
      const color = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).color : null; };
      // --tone vaut « var(--q-…) » ou la couleur déjà résolue
      const tone = (sel) => { const e = document.querySelector(sel); return e ? raw(getComputedStyle(e).getPropertyValue('--tone').trim()) : null; };
      const sw = (w, i) => getComputedStyle(document.querySelectorAll(`${w} .legend i`)[i]).backgroundColor;
      return {
        lambda: [css('--q-lambda'), color('#c-lambda .q-lambda'), sw('#w-onde', 1), tone('#w-onde .kpi:nth-child(2)')],
        cel: [css('--q-cel'), color('#c-celerite .q-cel'), tone('#w-onde .slider:nth-child(2)')],
        f: [css('--q-f'), color('#c-periode .q-f'), tone('#w-onde .slider:nth-child(1)')],
        T: [css('--q-per'), color('#c-periode .q-per'), tone('#w-onde .kpi:nth-child(1)')],
        d: [css('--q-dist'), color('#c-celerite .q-dist'), tone('#w-retard .slider:nth-child(1)'), sw('#w-milieu', 0)],
        sig: [css('--q-onde'), sw('#w-onde', 0), sw('#w-retard', 0)]
      };
    });
    for (const [k, list] of Object.entries(r)) for (const c of list) expect(c, k).toBe(list[0]);
  });

  test('manipuler : longueur d’onde λ = c × T, la fréquence double, λ est divisée par 2', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-onde');
    await w.locator('.preset', { hasText: 'Cours' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^1\s?s$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^4\s?m$/);
    await w.locator('.preset', { hasText: 'Fréquence doublée' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^0,5\s?s$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^2\s?m$/);
    // « Lancer l'onde » : l'instant défile jusqu'à 3 s, l'onde avance
    await w.locator('.play').click();
    await expect(w.locator('.v-t')).toHaveText('3', { timeout: 6000 });
    await expect(kpi(w, 2).locator('.badge')).toContainText('toute la corde');
  });

  test('manipuler : retard Δt = d / c ; à une longueur d’onde, M vibre comme S', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-retard');
    await w.locator('.preset', { hasText: 'retard de 1,5 s' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^1,5\s?s$/);
    await expect(kpi(w, 2).locator('.badge')).toContainText('décalé');
    await w.locator('.preset', { hasText: 'une longueur d’onde' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^2\s?s$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^2\s?s$/);
    await expect(kpi(w, 2).locator('.badge.good')).toBeVisible();
  });

  test('manipuler : la même distance dure moins longtemps dans l’eau que dans l’air (exercice 4)', async ({ page }) => {
    await open(page);
    const w = page.locator('#w-milieu');
    await w.locator('.preset', { hasText: 'orage' }).click();
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^6\s?s$/);
    await expect(w.locator('.mi-seg button[data-mi="0"]')).toHaveAttribute('aria-pressed', 'true');
    await w.locator('.mi-seg button[data-mi="1"]').click();
    await expect(kpi(w, 0).locator('.kpi-value')).toHaveText(/^1\s?500\s?m\/s$/);
    await expect(kpi(w, 1).locator('.kpi-value')).toHaveText(/^1,36\s?s$/);
    await expect(w.locator('.mi-seg button[data-mi="1"]')).toHaveAttribute('aria-pressed', 'true');
    await w.locator('.preset', { hasText: 'os' }).click();
    await expect(kpi(w, 0).locator('.kpi-value')).toContainText('2 000 à 4 000');
  });

  test('cours et exemples : ressorts et graphiques dessinés, lisibles, rien ne déborde', async ({ page }) => {
    await open(page);
    await page.locator('#exemples details.solution').evaluateAll((d) => d.forEach((x) => { x.open = true; }));
    const figs = await page.locator('figure[data-fig]').evaluateAll((f) => f.map((x) => {
      const svg = x.querySelector('svg.fig'), card = x.closest('.box').getBoundingClientRect();
      const w = svg ? svg.getBoundingClientRect().width : 0, t = svg && svg.querySelector('text');
      const font = t ? parseFloat(getComputedStyle(t).fontSize) * w / svg.viewBox.baseVal.width : null;
      return { name: x.dataset.fig, fs: t ? getComputedStyle(t).fontSize : '', label: svg ? svg.getAttribute('aria-label').length : 0, w, font, card: card.width };
    }));
    expect(figs.map((f) => f.name).sort()).toEqual(['ex2', 'ex3', 'ex5', 'longitudinale', 'retard-cours', 'spatial-cours', 'temporal-cours', 'transversale']);
    for (const f of figs) {
      expect(f.label, f.name).toBeGreaterThan(40);
      expect(f.w, f.name).toBeGreaterThan(200);
      expect(f.font, f.name + ' ' + f.fs + ' ' + f.w).toBeGreaterThanOrEqual(9);
      expect(f.w, f.name).toBeLessThanOrEqual(f.card + 40);
    }
    const over = await page.locator('#cours .box, #exemples .box, .widget, .table-scroll').evaluateAll((b) => b.filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.className));
    expect(over).toEqual([]);
  });

  test('entraînement et évaluation : les solutions détaillées tiennent dans la carte', async ({ page }) => {
    await open(page);
    const over = await page.evaluate(() => {
      const bank = window.ChapterBank.make(), host = document.querySelector('#w-drill'), out = [];
      const box = document.createElement('div');
      box.className = 'sol-body';
      host.appendChild(box);
      for (const kind of Object.keys(bank.kinds)) {
        for (let i = 0; i < 25; i++) {
          const q = bank.kinds[kind]();
          box.innerHTML = q.solution;
          window.Course.renderMath(box);
          if (box.scrollWidth > box.clientWidth + 1) out.push(kind + ' : ' + box.textContent.slice(0, 120));
        }
      }
      box.remove();
      return out;
    });
    expect(over).toEqual([]);
  });

  test('entraînement : les questions avec graphique restent dans la carte', async ({ page }) => {
    await open(page);
    for (let i = 0; i < 30; i++) {
      const figs = await page.locator('#w-drill .drill-q svg.fig').evaluateAll((s) => s.map((x) => ({ w: x.getBoundingClientRect().width, card: x.closest('.widget').getBoundingClientRect().width })));
      for (const f of figs) { expect(f.w).toBeGreaterThan(200); expect(f.w).toBeLessThanOrEqual(f.card); }
      await page.locator('#w-drill .drill-new').click();
    }
  });
});
