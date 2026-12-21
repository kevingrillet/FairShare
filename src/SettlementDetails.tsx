import { directDebts, shares, type Group, type Entry } from './accounts';
import { useI18n } from './i18n/I18nProvider';
import { messages } from './i18n/messages';

type Props = {
  group: Group;
  transfers: Entry[];
  balances: number[];
  money: (amount: number) => string;
};

export function SettlementDetails({ group, transfers, money }: Props) {
  const { lang } = useI18n();
  const l = messages[lang].finance;
  const { members, entries } = group;
  const direct = directDebts(entries);
  const names = (from: number, to: number) => members[from] + ' → ' + members[to];
  return (
    <details className="settlement">
      <summary>{l.why}</summary>
      <p>{l.method}</p>
      <h3>
        {l.before} · {direct.length}
      </h3>
      {direct.map(({ from, to, amount }) => (
        <div className="row" key={from + '-' + to}>
          <span>{names(from, to)}</span>
          <b>{money(amount)}</b>
        </div>
      ))}
      <h3>
        {l.after} · {transfers.length}
      </h3>
      {transfers.map(({ payer, people, amount }) => (
        <div className="row" key={payer + '-' + people[0]}>
          <span>{names(payer, people[0])}</span>
          <b>{money(amount)}</b>
        </div>
      ))}
      {!transfers.length && <p>{l.even}</p>}
    </details>
  );
}

export function PaymentDetails({
  group,
  balances,
  transfers,
  money,
  payment,
}: Props & { payment: Entry }) {
  const { lang } = useI18n();
  const l = messages[lang].finance;
  const {
    payer,
    people: [recipient],
    amount,
  } = payment;
  const { members, entries } = group;
  const debtor = members[payer],
    creditor = members[recipient];
  const other = transfers.filter((x) => x.payer === payer && x !== payment);
  return (
    <details className="settlement">
      <summary>
        {l.how} · {debtor}
      </summary>
      <p>{l.signs}</p>
      {entries.map((entry, i) => {
        const index = entry.people.indexOf(payer);
        const share = index < 0 ? 0 : (shares(entry)?.[index] ?? 0);
        const delta = (entry.payer === payer ? entry.amount : 0) - share;
        if (!delta) return null;
        return (
          <div className="row" key={i}>
            <span>
              {entry.transfer ? l.payment : entry.title}
              <small>
                {entry.transfer
                  ? members[entry.payer] + ' → ' + members[entry.people[0]]
                  : l.paid + ' ' + members[entry.payer]}
              </small>
            </span>
            <b>
              {delta > 0 ? '+' : ''}
              {money(delta)}
            </b>
          </div>
        );
      })}
      <div className="row line">
        <b>
          {debtor} {l.owes}
        </b>
        <b>{money(-balances[payer])}</b>
      </div>
      <p>
        {creditor} {l.receives} {money(balances[recipient])}. {debtor} {l.pays} {money(amount)}{' '}
        {l.to} {creditor}.
      </p>
      {other.map((x) => (
        <div key={x.people[0]}>
          {debtor} → {members[x.people[0]]} · {money(x.amount)}
        </div>
      ))}
    </details>
  );
}
