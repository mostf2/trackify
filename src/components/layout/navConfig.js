export const NAV_ITEMS = [
  { to: '/', icon: 'dash', label: 'لوحة التحكم', exact: true },
  { to: '/accounts', icon: 'acc', label: 'الحسابات', badge: 'accounts' },
  { to: '/transactions', icon: 'tx', label: 'المعاملات', badge: 'transactions' },
  { to: '/analytics', icon: 'chart', label: 'المبيانات' },
  { to: '/budget', icon: 'bud', label: 'الميزانية' },
  { to: '/insights', icon: 'ins', label: 'الرؤى التحليلية' },
  { to: '/freedom', icon: 'freedom', label: 'الحرية المالية' },
  { to: '/transfer', icon: 'transfer', label: 'تحويل بين الحسابات' },
  { to: '/subscriptions', icon: 'sub', label: 'الاشتراكات والفواتير', badge: 'subscriptions', badgeColor: 'purple' },
  { to: '/goals', icon: 'goal', label: 'الأهداف المالية', badge: 'goals', badgeColor: 'gold' },
  { to: '/categories', icon: 'cat', label: 'إدارة التصنيفات' },
  { to: '/audit', icon: 'audit', label: 'سجل العمليات' },
];

export const ACCOUNT_ICON = {
  cash: 'acc-cash',
  bank: 'acc-bank',
  card: 'acc-card',
  savings: 'acc-savings',
  other: 'acc-other',
};

export const ACCOUNT_TYPE_LABEL = {
  cash: 'نقد',
  bank: 'بنك',
  card: 'بطاقة',
  savings: 'ادخار',
  other: 'أخرى',
};

export const CATEGORY_ICON = {
  food: 'food', transport: 'transport', fun: 'fun', shopping: 'shopping',
  health: 'health', education: 'education', bills: 'bills', other: 'other', income: 'income',
};
