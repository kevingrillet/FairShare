import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('partager, sauvegarder et rembourser', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Nom du groupe').fill('Annecy');
  await page.getByLabel('Prénom 1').fill('Alice');
  await page.getByLabel('Prénom 2').fill('Bob');
  const click = (name: string) => page.getByRole('button', { name }).click();
  await click('Créer le groupe');
  await click('Ajouter une dépense');
  await page.getByLabel('Libellé').fill('Train');
  await page.getByLabel('Montant').fill('20,50');
  await click('Enregistrer');
  await expect(
    page.getByText('Bob → Alice', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  const download = page.waitForEvent('download');
  await click('Exporter en JSON');
  const buffer = await readFile(await (await download).path());
  await page.reload();
  const chooser = page.waitForEvent('filechooser');
  await click('Importer un fichier JSON');
  await (await chooser).setFiles({ name: 'save.json', mimeType: 'application/json', buffer });
  await expect(page.getByRole('heading', { name: 'Annecy' })).toBeVisible();
  await click('Marquer comme payé');
  await expect(page.getByText('Tout est réglé.').filter({ visible: true })).toBeVisible();
});
test('annuler puis confirmer la réinitialisation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Nom du groupe').fill('Test');
  await page.getByLabel('Prénom 1').fill('Alice');
  await page.getByLabel('Prénom 2').fill('Bob');
  const click = (name: string) => page.getByRole('button', { name }).click();
  await click('Créer le groupe');
  await click('Ajouter une dépense');
  await page.getByLabel('Libellé').fill('Taxi');
  await page.getByLabel('Montant').fill('18');
  await click('Enregistrer');
  page.once('dialog', (dialog) => dialog.dismiss());
  await click('Réinitialiser');
  await expect(page.getByText('Taxi', { exact: true })).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await click('Réinitialiser');
  for (const field of ['Nom du groupe', 'Prénom 1', 'Prénom 2'])
    await expect(page.getByLabel(field)).toHaveValue('');
  await expect(page.getByText('Taxi', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Nouveau groupe' })).toBeVisible();
});
