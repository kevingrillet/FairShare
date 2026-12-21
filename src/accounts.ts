export type Entry = {
  title: string;
  amount: number;
  payer: number;
  people: number[];
  fixed?: (number | null)[];
  date: string;
  transfer: boolean;
};
export type Group = { version: 1; name: string; members: string[]; entries: Entry[] };
const label = (s: unknown) =>
  typeof s === 'string' && s.trim() === s && s.length > 0 && s.length <= 100;
export function shares({ amount, people, fixed }: Pick<Entry, 'amount' | 'people' | 'fixed'>) {
  if (fixed !== undefined && (!Array.isArray(fixed) || fixed.length !== people.length)) return null;
  const parts = fixed ?? people.map(() => null);
  let remaining = amount,
    automatic = 0;
  for (const part of parts) {
    if (part === null) automatic++;
    else if (!Number.isInteger(part) || part < 0 || part > remaining) return null;
    else remaining -= part;
  }
  if (!automatic) return remaining === 0 ? parts.map((v) => v ?? 0) : null;
  let extra = remaining % automatic;
  return parts.map((v) => v ?? Math.floor(remaining / automatic) + Number(extra-- > 0));
}
export function validMembers(names: string[]) {
  return (
    names.length >= 2 &&
    names.every(label) &&
    new Set(names.map((n) => n.toLowerCase())).size === names.length
  );
}
export function parseSave(json: string): Group {
  const g: Group = JSON.parse(json);
  const member = (i: number) => Number.isInteger(i) && i >= 0 && i < g.members.length;
  if (
    g.version !== 1 ||
    !label(g.name) ||
    !Array.isArray(g.members) ||
    !validMembers(g.members) ||
    !Array.isArray(g.entries) ||
    g.entries.length > 100000 ||
    !g.entries.every(
      (e) =>
        typeof e.transfer === 'boolean' &&
        (e.transfer ? e.title === '' : label(e.title)) &&
        member(e.payer) &&
        Number.isInteger(e.amount) &&
        e.amount > 0 &&
        e.amount <= 9999999999 &&
        Array.isArray(e.people) &&
        e.people.length &&
        e.people.every(member) &&
        new Set(e.people).size === e.people.length &&
        shares(e) !== null &&
        (!e.transfer || e.fixed === undefined) &&
        (!e.transfer || (e.people.length === 1 && e.people[0] !== e.payer)) &&
        typeof e.date === 'string' &&
        /^\d{4}-\d\d-\d\d$/.test(e.date) &&
        new Date(e.date).toISOString().slice(0, 10) === e.date,
    )
  )
    throw Error('Invalid FairShare file');
  return g;
}
export function accounts({ members, entries }: Group) {
  const balances = members.map(() => 0);
  let total = 0;
  for (const entry of entries) {
    const { payer, amount, people, transfer } = entry;
    const parts = shares(entry);
    if (!parts) throw Error('Invalid shares');
    if (!transfer) total += amount;
    balances[payer] += amount;
    // Distribute remaining cents in participant order.
    people.forEach((p, i) => {
      balances[p] -= parts[i];
    });
  }
  const pending = balances.map((value, id) => ({ value, id }));
  const debts = pending.filter((p) => p.value < 0).sort((a, b) => a.value - b.value);
  const credits = pending.filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const transfers: Entry[] = [];
  let i = 0;
  for (const debtor of debts) {
    while (debtor.value < 0) {
      const creditor = credits[i];
      const amount = Math.min(-debtor.value, creditor.value);
      transfers.push({
        payer: debtor.id,
        people: [creditor.id],
        amount,
        title: '',
        date: today(),
        transfer: true,
      });
      debtor.value += amount;
      creditor.value -= amount;
      if (!creditor.value) i++;
    }
  }
  return { balances, total, transfers };
}
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// Before group settlement, offset only amounts between the same two people.
// A recorded payment cancels debt in the opposite direction.
export function directDebts(entries: Entry[]) {
  const pairs = new Map<string, { from: number; to: number; amount: number }>();
  for (const entry of entries) {
    const parts = shares(entry);
    if (!parts) throw Error('Invalid shares');
    entry.people.forEach((person, i) => {
      if (person === entry.payer || !parts[i]) return;
      const from = Math.min(person, entry.payer),
        to = Math.max(person, entry.payer);
      const key = from + '-' + to;
      const pair = pairs.get(key) ?? { from, to, amount: 0 };
      pair.amount += person === from ? parts[i] : -parts[i];
      pairs.set(key, pair);
    });
  }
  return Array.from(pairs.values())
    .filter((pair) => pair.amount !== 0)
    .map((pair) =>
      pair.amount > 0 ? pair : { from: pair.to, to: pair.from, amount: -pair.amount },
    );
}
