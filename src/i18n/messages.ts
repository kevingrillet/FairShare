/**
 * Dictionnaires de traduction (français / anglais).
 *
 * Le français est la langue de référence. L'interface `Messages` garantit que
 * les deux dictionnaires ont la même structure : il est impossible d'oublier une
 * section. Les chaînes sont organisées par domaine et résolues via `t('a.b.c')`
 * (notation pointée) dans `I18nProvider`.
 *
 * Pour ajouter une chaîne : étendre l'interface `Messages`, puis renseigner la
 * valeur dans `fr` ET `en` (TypeScript refusera la compilation sinon).
 */
export type Lang = 'fr' | 'en';

export const LANGS: Lang[] = ['fr', 'en'];

export interface Messages {
  finance: Record<
    | 'hero'
    | 'tag'
    | 'intro'
    | 'create'
    | 'name'
    | 'example'
    | 'members'
    | 'add'
    | 'start'
    | 'open'
    | 'save'
    | 'warn'
    | 'invalid'
    | 'error'
    | 'reset'
    | 'resetConfirm'
    | 'replace'
    | 'total'
    | 'history'
    | 'balances'
    | 'why'
    | 'method'
    | 'before'
    | 'after'
    | 'how'
    | 'signs'
    | 'owes'
    | 'receives'
    | 'pays'
    | 'to'
    | 'refund'
    | 'settle'
    | 'even'
    | 'empty'
    | 'plus'
    | 'edit'
    | 'amount'
    | 'title'
    | 'paid'
    | 'split'
    | 'fixed'
    | 'hint'
    | 'mismatch'
    | 'cancel'
    | 'ok'
    | 'remove'
    | 'sure'
    | 'select'
    | 'modify'
    | 'person'
    | 'payment'
    | 'limit',
    string
  >;
  app: { title: string };
  /** Libellés d'accessibilité réutilisables. */
  a11y: { skipToContent: string };
  theme: {
    toLight: string;
    toDark: string;
    light: string;
    dark: string;
    /** Libellé du sélecteur d'identité visuelle. */
    select: string;
    /** Noms des identités visuelles (clé = default | atelier | blueprint | aurora). */
    names: Record<string, string>;
  };
  language: { label: string; toggle: string };
}

const fr: Messages = {
  finance: {
    hero: 'Les bons comptes,',
    tag: 'entre amis.',
    intro: 'Notez vos dépenses et découvrez qui rembourse qui. Sans compte, sans serveur.',
    create: 'Nouveau groupe',
    name: 'Nom du groupe',
    example: 'Week-end à Annecy',
    members: 'Participants',
    add: 'Ajouter un participant',
    start: 'Créer le groupe',
    open: 'Importer un fichier JSON',
    save: 'Exporter en JSON',
    warn: 'Session temporaire · Exportez avant de quitter ou de recharger la page.',
    invalid: 'Utilisez des noms distincts et non vides.',
    error: 'Sauvegarde FairShare invalide.',
    reset: 'Réinitialiser',
    resetConfirm:
      'Effacer le groupe, ses participants et toutes ses opérations de cette session et revenir à l’accueil ? Les changements non exportés seront perdus. Les fichiers JSON déjà exportés seront conservés.',
    replace: 'Remplacer le groupe actuel ? Les modifications non exportées seront perdues.',
    total: 'Total des dépenses',
    history: 'Historique',
    balances: 'Soldes',
    why: 'Pourquoi ces virements ?',
    method:
      'On déduit d’abord ce que deux personnes se doivent mutuellement. Ensuite, chacun règle son solde directement aux personnes qui doivent recevoir de l’argent, même si quelqu’un d’autre a avancé la dépense. Cela peut éviter des virements intermédiaires.',
    before: 'Entre chaque paire',
    after: 'Après compensation du groupe',
    how: 'Détail du calcul',
    signs:
      'Les montants positifs réduisent la dette. Les montants négatifs l’augmentent. La part personnelle du payeur est déjà déduite.',
    owes: 'doit au total',
    receives: 'doit recevoir au total',
    pays: 'verse',
    to: 'à',
    refund: 'Remboursements',
    settle: 'Marquer comme payé',
    even: 'Tout est réglé.',
    empty: 'Aucune dépense pour le moment.',
    plus: 'Ajouter une dépense',
    edit: 'Modifier',
    amount: 'Montant (€)',
    title: 'Libellé',
    paid: 'Payé par',
    split: 'Participations',
    fixed: 'Part fixe (€)',
    hint: 'Laissez vide pour partager le reste à parts égales entre les personnes cochées sans montant.',
    mismatch:
      'Les parts fixes dépassent le total ou ne couvrent pas toute la dépense. Laissez une part vide pour le reste.',
    cancel: 'Annuler',
    ok: 'Enregistrer',
    remove: 'Supprimer',
    sure: 'Supprimer cette opération ?',
    select: 'Choisissez au moins un participant.',
    modify: 'Modifier le groupe',
    person: 'Prénom',
    payment: 'Remboursement',
    limit: 'Limite de 100 000 opérations atteinte.',
  },
  app: {
    title: 'FairShare',
  },
  a11y: { skipToContent: 'Aller au contenu' },
  theme: {
    toLight: 'Activer le mode clair',
    toDark: 'Activer le mode sombre',
    light: 'Mode clair',
    dark: 'Mode sombre',
    select: 'Thème',
    names: {
      default: 'Défaut',
      atelier: 'Atelier',
      blueprint: 'Blueprint',
      aurora: 'Aurora',
    },
  },
  language: { label: 'Langue', toggle: 'Passer en anglais' },
};

const en: Messages = {
  finance: {
    hero: 'Shared expenses,',
    tag: 'made easy.',
    intro: 'Track expenses and see who owes whom. No sign-up, no server.',
    create: 'New group',
    name: 'Group name',
    example: 'Weekend in Annecy',
    members: 'Participants',
    add: 'Add participant',
    start: 'Create group',
    open: 'Import JSON file',
    save: 'Export JSON',
    warn: 'Temporary session · Export before leaving or refreshing.',
    invalid: 'Use unique, non-empty names.',
    error: 'Invalid FairShare backup.',
    reset: 'Reset',
    resetConfirm:
      'Clear this group, its members and all transactions from this session and return home? Unsaved changes will be lost. Previously exported JSON files will be kept.',
    replace: 'Replace this group? Unsaved changes will be lost.',
    total: 'Total spent',
    history: 'History',
    balances: 'Balances',
    why: 'Why these payments?',
    method:
      'First, amounts owed between each pair cancel each other out. Then each person pays their balance directly to those owed money, even if someone else paid the original expense. This can avoid intermediate payments.',
    before: 'Between each pair',
    after: 'After group settlement',
    how: 'Calculation',
    signs:
      'Positive amounts reduce the debt. Negative amounts increase it. The payer’s own share is already deducted.',
    owes: 'owes in total',
    receives: 'is owed a total of',
    pays: 'pays',
    to: 'to',
    refund: 'Repayments',
    settle: 'Mark as paid',
    even: 'All settled.',
    empty: 'No expenses yet.',
    plus: 'Add expense',
    edit: 'Edit',
    amount: 'Amount (€)',
    title: 'Description',
    paid: 'Paid by',
    split: 'Shares',
    fixed: 'Fixed share (€)',
    hint: 'Leave blank to split the remainder equally among selected people without a fixed amount.',
    mismatch:
      'Fixed shares exceed the total or leave an unassigned balance. Leave a share blank for the remainder.',
    cancel: 'Cancel',
    ok: 'Save',
    remove: 'Delete',
    sure: 'Delete this transaction?',
    select: 'Select at least one participant.',
    modify: 'Edit group',
    person: 'Name',
    payment: 'Repayment',
    limit: '100,000 transaction limit reached.',
  },
  app: {
    title: 'FairShare',
  },
  a11y: { skipToContent: 'Skip to content' },
  theme: {
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
    light: 'Light mode',
    dark: 'Dark mode',
    select: 'Theme',
    names: {
      default: 'Default',
      atelier: 'Atelier',
      blueprint: 'Blueprint',
      aurora: 'Aurora',
    },
  },
  language: { label: 'Language', toggle: 'Switch to French' },
};

export const messages: Record<Lang, Messages> = { fr, en };
