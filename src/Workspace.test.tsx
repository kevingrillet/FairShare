import { render, screen, fireEvent, within } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import App from './App';

it('suit une dépense à parts fixes de sa création à la remise à zéro', () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  // jsdom does not implement modal dialogs.
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
  render(<App />);
  fill('Nom du groupe', 'Sortie');
  fill('Prénom 1', 'Alice');
  fill('Prénom 2', 'Bob');
  click(/Ajouter un participant/);
  fill('Prénom 3', 'Camille');
  click(/Créer le groupe/);
  click(/Ajouter une dépense/);
  fill('Libellé', 'Train');
  fill('Montant (€)', '90');
  fill('Part fixe (€) Bob', '20');
  fireEvent.click(screen.getByRole('checkbox', { name: 'Camille' }));
  click(/Enregistrer/);
  expect(screen.getByText('Train', { selector: 'b' })).toBeVisible();
  expect(screen.getByText('-20,00 €', { selector: '.text-danger' })).toBeVisible();
  click(/^Modifier$/);
  fill('Part fixe (€) Bob', '25');
  click(/Enregistrer/);
  expect(screen.getByText('-25,00 €', { selector: '.text-danger' })).toBeVisible();
  click(/Marquer comme payé/);
  expect(
    within(screen.getByRole('complementary'))
      .getAllByText('Tout est réglé.')
      .some((el) => !el.closest('details')),
  ).toBe(true);
  click(/Supprimer Remboursement/);
  expect(screen.getByText('-25,00 €', { selector: '.text-danger' })).toBeVisible();
  click(/Modifier le groupe/);
  fill('Nom du groupe', 'Voyage');
  click(/Enregistrer/);
  expect(screen.getByRole('heading', { name: 'Voyage' })).toBeVisible();
  click(/Réinitialiser/);
  expect(screen.getByLabelText('Nom du groupe')).toHaveValue('');
  vi.restoreAllMocks();
});
