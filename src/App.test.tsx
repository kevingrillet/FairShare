import { it, expect } from 'vitest';
import { directDebts, accounts, parseSave, type Group } from './accounts';
const group: Group = {
  version: 1,
  name: 'Trip',
  members: ['A', 'B', 'C'],
  entries: [
    {
      title: 'Train',
      amount: 1000,
      people: [0, 1, 2],
      payer: 1,
      transfer: false,
      date: '2026-01-01',
    },
  ],
};
it('round trips and settles without inflating expenses', () => {
  const copy = parseSave(JSON.stringify(group));
  expect(copy).toEqual(group);
  const result = accounts(copy);
  expect(result.balances).toEqual([-334, 667, -333]);
  copy.entries.push(...result.transfers);
  expect(accounts(copy)).toEqual({ total: 1000, balances: [0, 0, 0], transfers: [] });
});
it('rejects duplicate shares and invalid amounts', () => {
  for (const patch of [
    { people: [0, 0] },
    { amount: -1 },
    { amount: 1.2 },
    { payer: 3 },
    { date: '2026-02-31' },
  ]) {
    expect(() =>
      parseSave(JSON.stringify({ ...group, entries: [{ ...group.entries[0], ...patch }] })),
    ).toThrow();
  }
});
it('assigns the remainder and preserves fixed shares through JSON', () => {
  const expense = { ...group.entries[0], amount: 22000, payer: 0, fixed: [5000, 5000, null] };
  const saved = (fixed: (number | null)[]) =>
    parseSave(JSON.stringify({ ...group, entries: [{ ...expense, fixed }] }));
  expect(accounts(saved(expense.fixed)).balances).toEqual([17000, -5000, -12000]);
  expect(accounts(saved([5000, null, null])).balances).toEqual([17000, -8500, -8500]);
  expect(accounts(saved([5000, 5000, 12000])).balances).toEqual([17000, -5000, -12000]);
  for (const bad of [[1, 2, 3], [-1, null, null], [22000, 1, null], [null], [1.2, null, null]])
    expect(() => saved(bad)).toThrow();
});
it('nets reciprocal debts before redirecting a payment and accounts for repayments', () => {
  const expense = (payer: number, person: number, amount: number) => ({
    ...group.entries[0],
    payer,
    people: [person],
    amount,
  });
  const entries = [
    expense(0, 2, 13000),
    expense(2, 0, 1800),
    expense(2, 1, 1800),
    expense(1, 0, 59000),
  ];
  expect(directDebts(entries)).toEqual([
    { from: 2, to: 0, amount: 11200 },
    { from: 1, to: 2, amount: 1800 },
    { from: 0, to: 1, amount: 59000 },
  ]);
  const result = accounts({ ...group, entries });
  expect(result.transfers).toHaveLength(2);
  expect(result.transfers[1]).toMatchObject({ payer: 2, people: [1], amount: 9400 });
  entries.push(result.transfers[1]);
  const updated = accounts({ ...group, entries });
  const net = [0, 0, 0];
  for (const { from, to, amount } of directDebts(entries)) {
    net[from] -= amount;
    net[to] += amount;
  }
  expect(net).toEqual(updated.balances);
  expect(net[2]).toBe(0);
});
