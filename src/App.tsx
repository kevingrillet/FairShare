import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from './components/ThemeToggle';
import { ThemeSelector } from './components/ThemeSelector';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { useTheme } from './hooks/useTheme';
import { I18nProvider, useI18n } from './i18n/I18nProvider';
import { messages } from './i18n/messages';
import { shares, accounts, parseSave, today, validMembers, type Group } from './accounts';
import { SettlementDetails, PaymentDetails } from './SettlementDetails';
import './fair.css';

function ShareRow({
  name,
  index,
  selected,
  amount,
  label,
}: {
  name: string;
  index: number;
  selected: boolean;
  amount?: number | null;
  label: string;
}) {
  const [active, setActive] = useState(selected);
  return (
    <div className="row mt-2">
      <label>
        <input
          type="checkbox"
          name="people"
          value={index}
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />{' '}
        {name}
      </label>
      <div style={{ width: '45%' }}>
        <input
          disabled={!active}
          className="disabled:opacity-40"
          aria-label={label + ' ' + name}
          placeholder={label}
          name={'fixed' + index}
          inputMode="decimal"
          pattern="[0-9]{1,8}([.,][0-9]{1,2})?"
          defaultValue={amount == null ? '' : amount / 100}
        />
      </div>
    </div>
  );
}
export default function App() {
  return (
    <I18nProvider>
      <Workspace />
    </I18nProvider>
  );
}
function Workspace() {
  const { lang, t } = useI18n();
  const l = messages[lang].finance;
  const { mode, toggleMode, themeName, setThemeName } = useTheme();
  const [group, setGroup] = useState<Group>();
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState<number | 'group'>();
  const [count, setCount] = useState(2);
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function change(g: Group) {
    if (g.entries.length > 100000) return alert(l.limit);
    setGroup(g);
    setDirty(true);
    setEditing(undefined);
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(group, null, 2)], { type: 'application/json' }),
    );
    a.download = 'FairShare-' + today() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    setDirty(false);
  }
  const money = (n: number) =>
    new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(n / 100);
  const stats = group && accounts(group);
  const entry = typeof editing === 'number' ? group?.entries[editing] : undefined;
  const open = (
    <button type="button" className="link" onClick={() => file.current?.click()}>
      ↑ &nbsp;{l.open}
    </button>
  );
  const setup = (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const members = data.getAll('member').map((n) => String(n).trim());
        const name = String(data.get('name')).trim();
        if (!name || !validMembers(members)) return alert(l.invalid);
        change({ version: 1, members, name, entries: group?.entries ?? [] });
      }}
    >
      <h2>{group ? l.modify : l.create}</h2>
      <label>
        {l.name}
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={group?.name}
          placeholder={l.example}
        />
      </label>
      <fieldset>
        <legend>{l.members}</legend>
        {Array.from({ length: count }, (_, i) => (
          <div className="row person" key={i}>
            <span className="avatar">{i + 1}</span>
            <input
              name="member"
              aria-label={l.person + ' ' + (i + 1)}
              required
              maxLength={100}
              defaultValue={group?.members[i]}
              placeholder={l.person + ' ' + (i + 1)}
            />
            {i === count - 1 && count > Math.max(2, group?.members.length ?? 0) && (
              <button type="button" aria-label={l.remove} onClick={() => setCount(count - 1)}>
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" className="link mt-3" onClick={() => setCount(count + 1)}>
          ＋ {l.add}
        </button>
      </fieldset>
      <button className="primary">{group ? l.ok : l.start} &nbsp; →</button>
      {group ? (
        <button type="button" onClick={() => setEditing(undefined)}>
          {l.cancel}
        </button>
      ) : (
        open
      )}
    </form>
  );
  return (
    <div className="fair font-base text-fg">
      <a className="sr-only focus:not-sr-only" href="#main">
        {t('a11y.skipToContent')}
      </a>
      <header className="row">
        <strong className="row">
          <img src="./favicon.svg" width="36" alt="" />
          FairShare
        </strong>
        <div className="row">
          <ThemeSelector value={themeName} onChange={setThemeName} />
          <LanguageSwitcher />
          <ThemeToggle theme={mode} onToggle={toggleMode} />
        </div>
      </header>
      <input
        hidden
        type="file"
        accept=".json,application/json"
        ref={file}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            const next = parseSave(await f.text());
            if (!group || confirm(l.replace)) {
              setGroup(next);
              setDirty(false);
              setEditing(undefined);
            }
          } catch {
            alert(l.error);
          }
        }}
      />
      <main id="main">
        {!group || !stats ? (
          <div className="landing">
            <section>
              <h1>
                {l.hero}
                <br />
                <em>{l.tag}</em>
              </h1>
              <p>{l.intro}</p>
              <img className="scene" src="./lake.svg" alt="" />
            </section>
            {setup}
          </div>
        ) : (
          <>
            <div className="row wrap">
              <h1>{group.name}</h1>
              <div className="row wrap">
                <button
                  className="link"
                  onClick={() => {
                    setCount(group.members.length);
                    setEditing('group');
                  }}
                >
                  {l.modify}
                </button>
                {open}
                <button
                  type="button"
                  className="text-danger hover:underline"
                  onClick={() => {
                    if (!confirm(l.resetConfirm)) return;
                    setGroup(undefined);
                    setCount(2);
                    setDirty(false);
                    setEditing(undefined);
                    window.scrollTo(0, 0);
                  }}
                >
                  ↺ {l.reset}
                </button>
                <button className="primary" onClick={download}>
                  ↓ {l.save}
                </button>
              </div>
            </div>
            <div className="dashboard">
              <section className="panel stack">
                <div className="row wrap">
                  <div>
                    {l.total}
                    <h2>{money(stats.total)}</h2>
                  </div>
                  <button
                    className="primary"
                    onClick={() => {
                      setEditing(-1);
                      dialog.current?.showModal();
                    }}
                  >
                    ＋ {l.plus}
                  </button>
                </div>
                <h2>{l.history}</h2>
                {!group.entries.length && <p>{l.empty}</p>}
                {group.entries.map((item, i) => (
                  <div className="row line" key={i}>
                    <div>
                      <b>{item.transfer ? l.payment : item.title}</b>
                      <small>
                        {new Date(item.date + 'T12:00').toLocaleDateString(lang)} ·{' '}
                        {group.members[item.payer]} →{' '}
                        {item.people
                          .map(
                            (p, i) =>
                              group.members[p] +
                              (item.fixed ? ' (' + money(shares(item)?.[i] ?? 0) + ')' : ''),
                          )
                          .join(', ')}
                      </small>
                    </div>
                    <b>{money(item.amount)}</b>
                    {!item.transfer && (
                      <button
                        className="link"
                        onClick={() => {
                          setEditing(i);
                          dialog.current?.showModal();
                        }}
                      >
                        {l.edit}
                      </button>
                    )}
                    <button
                      aria-label={l.remove + ' ' + (item.title || l.payment)}
                      onClick={() => {
                        if (confirm(l.sure))
                          change({ ...group, entries: group.entries.filter((_, j) => i !== j) });
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </section>
              <aside className="panel stack">
                <h2>{l.balances}</h2>
                {stats.balances.map((n, i) => (
                  <div key={i} className="row">
                    <span>{group.members[i]}</span>
                    <b className={n < 0 ? 'text-danger' : n ? 'text-success' : ''}>
                      {n > 0 ? '+' : ''}
                      {money(n)}
                    </b>
                  </div>
                ))}
                <h2 className="line">{l.refund}</h2>
                {!!group.entries.length && (
                  <SettlementDetails group={group} {...stats} money={money} />
                )}
                {!stats.transfers.length && <p>{l.even}</p>}
                {stats.transfers.map((x) => (
                  <div key={x.payer + '-' + x.people[0]}>
                    <div className="row">
                      <span>
                        {group.members[x.payer]} → {group.members[x.people[0]]}
                      </span>
                      <b>{money(x.amount)}</b>
                    </div>
                    <PaymentDetails group={group} {...stats} money={money} payment={x} />
                    <button
                      className="link"
                      onClick={() => change({ ...group, entries: [x, ...group.entries] })}
                    >
                      ✓ {l.settle}
                    </button>
                  </div>
                ))}
              </aside>
            </div>

            {editing === 'group' && (
              <dialog
                ref={(el) => {
                  if (el && !el.open) el.showModal();
                }}
                onCancel={() => setEditing(undefined)}
              >
                {setup}
              </dialog>
            )}
            <dialog ref={dialog} onClose={() => setEditing(undefined)}>
              {typeof editing === 'number' && (
                <form
                  className="panel stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = new FormData(e.currentTarget);
                    const people = data.getAll('people').map(Number);
                    if (!people.length) return alert(l.select);
                    const title = String(data.get('title')).trim();
                    if (!title) return alert(l.invalid);
                    const fixed = people.map((i) => {
                      const v = String(data.get('fixed' + i) ?? '').trim();
                      return v ? Math.round(Number(v.replace(',', '.')) * 100) : null;
                    });
                    const next = {
                      fixed: fixed.some((v) => v !== null) ? fixed : undefined,
                      title,
                      amount: Math.round(
                        Number(String(data.get('amount')).replace(',', '.')) * 100,
                      ),
                      people,
                      payer: Number(data.get('payer')),
                      date: String(data.get('date')),
                      transfer: false,
                    };
                    if (!next.amount) return alert(l.amount);
                    if (!shares(next)) return alert(l.mismatch);
                    const entries = [...group.entries];
                    if (editing === -1) entries.unshift(next);
                    else entries[editing] = next;
                    change({ ...group, entries });
                    dialog.current?.close();
                  }}
                >
                  <h2>{entry ? l.edit : l.plus}</h2>
                  <label>
                    {l.title}
                    <input name="title" required maxLength={100} defaultValue={entry?.title} />
                  </label>
                  <label>
                    {l.amount}
                    <input
                      name="amount"
                      inputMode="decimal"
                      pattern="[0-9]{1,8}([.,][0-9]{1,2})?"
                      placeholder="0,00"
                      required
                      defaultValue={entry && entry.amount / 100}
                    />
                  </label>
                  <label>
                    Date
                    <input
                      type="date"
                      name="date"
                      max="9999-12-31"
                      required
                      defaultValue={entry?.date ?? today()}
                    />
                  </label>
                  <label>
                    {l.paid}
                    <select name="payer" defaultValue={entry?.payer}>
                      {group.members.map((n, i) => (
                        <option key={i} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <fieldset>
                    <legend>{l.split}</legend>
                    <small>{l.hint}</small>
                    {group.members.map((n, i) => (
                      <ShareRow
                        key={i}
                        name={n}
                        index={i}
                        selected={!entry || entry.people.includes(i)}
                        amount={entry?.fixed?.[entry.people.indexOf(i)]}
                        label={l.fixed}
                      />
                    ))}
                  </fieldset>
                  <button className="primary">{l.ok}</button>
                  <button type="button" onClick={() => dialog.current?.close()}>
                    {l.cancel}
                  </button>
                </form>
              )}
            </dialog>
          </>
        )}
        <footer>{l.warn}</footer>
      </main>
    </div>
  );
}
