'use strict';
/* HomeLedger data: one example household, the national benchmark figures,
   and the short practical guides. All amounts are Indonesian rupiah (IDR)
   per month unless a line says otherwise. */

/* The example household shown across the site. Clearly labelled "Example"
   on every page that uses it, so nobody mistakes it for their own budget. */
const HL_DATA = {
  household: {
    name: 'Rahmawati Family',
    city: 'Jakarta',
    members: 4,
    membersNote: 'Two adults, two school-age children',
    note: 'Example household'
  },

  /* Monthly take-home pay of the example household. */
  income: 12000000,

  /* Monthly spending plan. group is one of needs / wants; savings is
     whatever income is left after these two groups. */
  categories: [
    { id: 'housing', group: 'needs', label: 'Housing & rent', amount: 2400000, color: '#0f2a43', tip: 'Rent for a modest house in Jakarta.' },
    { id: 'food', group: 'needs', label: 'Food & groceries', amount: 2600000, color: '#0e7a5f', tip: 'Weekly market run plus rice, oil and cooking staples.' },
    { id: 'transport', group: 'needs', label: 'Transport', amount: 900000, color: '#146c94', tip: 'Fuel, ride-hailing and bus fares for work and school.' },
    { id: 'utilities', group: 'needs', label: 'Utilities & phone', amount: 450000, color: '#2f9e7e', tip: 'Electricity, water, internet and two mobile plans.' },
    { id: 'education', group: 'needs', label: 'Education', amount: 700000, color: '#d9a441', tip: 'School fees, books and tutoring for two children.' },
    { id: 'health', group: 'needs', label: 'Health', amount: 300000, color: '#64748b', tip: 'Medicine, vitamins and clinic visits.' },
    { id: 'dining', group: 'wants', label: 'Dining out & fun', amount: 600000, color: '#b7791f', tip: 'Weekend meals out and family outings.' },
    { id: 'subs', group: 'wants', label: 'Streaming & subscriptions', amount: 250000, color: '#8a6d1b', tip: 'Video, music and app subscriptions, reviewed monthly.' },
    { id: 'shopping', group: 'wants', label: 'Shopping & personal', amount: 350000, color: '#3b82a0', tip: 'Clothes, toiletries and small household items.' }
  ],

  /* Recent spending of the example household, newest first. */
  transactions: [
    { date: '24 Nov 2026', label: 'Weekly groceries, Pasar Minggu', category: 'Food & groceries', amount: 486000 },
    { date: '23 Nov 2026', label: 'PLN electricity token', category: 'Utilities & phone', amount: 312000 },
    { date: '22 Nov 2026', label: 'School fees for two children', category: 'Education', amount: 700000 },
    { date: '21 Nov 2026', label: 'Ride-hailing top-up for commuting', category: 'Transport', amount: 200000 },
    { date: '20 Nov 2026', label: 'Family dinner out', category: 'Dining out & fun', amount: 385000 },
    { date: '19 Nov 2026', label: 'Pharmacy and vitamins', category: 'Health', amount: 148000 }
  ],

  /* Emergency-fund starting point for the example household. */
  emergencyFund: { saved: 18400000, monthsTarget: 6 },

  /* Extra savings goals the example household is already tracking.
     Users can add their own goals on the Goals page; those are kept in
     the browser only and never leave the device. */
  starterGoals: [
    { id: 'motor', name: 'Motorcycle down payment', target: 8000000, saved: 3200000 },
    { id: 'school', name: 'New school year fund', target: 5000000, saved: 1750000 }
  ]
};

/* National benchmark figures from BPS (Statistics Indonesia), 2025.
   Shown on the Benchmarks page with their source and year. */
const HL_BPS = {
  year: 2025,
  source: 'BPS (Statistics Indonesia), Susenas March & September 2025; BPS national accounts 2025',
  perCapitaMonthly: 1569088,
  foodPerCapita: 776000,
  nonFoodPerCapita: 794000,
  septPerCapita: 1584473,
  septFood: 804430,
  septNonFood: 780042,
  foodSharePct: 50.77,
  topRegions: [
    { name: 'Jakarta Selatan', perCapita: 3640000 },
    { name: 'Depok', perCapita: 3370000 },
    { name: 'Jakarta Utara', perCapita: 3320000 }
  ],
  consumptionShareGdpPct: 53.88,
  consumptionGrowthPct: 4.98
};

/* The 50/30/20 rule: the shares the Planner checks the budget against. */
const HL_RULE = { needs: 50, wants: 30, savings: 20 };

/* Six short practical guides for the Guides page. */
const HL_GUIDES = [
  {
    id: 'fifty-thirty-twenty',
    title: 'The 50/30/20 rule',
    blurb: 'Split take-home pay into three buckets: 50% needs, 30% wants, 20% savings and debt repayment.',
    steps: [
      'List every regular expense and sort it into needs, wants or savings.',
      'Add up each bucket and compare it with 50 / 30 / 20.',
      'If needs are over 50%, trim the biggest need first — usually housing or food.',
      'Treat the 20% as a bill: move it out on payday, before spending starts.'
    ]
  },
  {
    id: 'pay-yourself-first',
    title: 'Pay yourself first',
    blurb: 'Save on payday, not with whatever is left at the end of the month.',
    steps: [
      'Pick a fixed amount or share of pay to save — start with 10% if 20% feels far away.',
      'Set an automatic transfer for the day your salary lands.',
      'Keep the savings in a separate account you do not carry a card for.',
      'Raise the amount by 1% every few months until it reaches 20%.'
    ]
  },
  {
    id: 'emergency-fund',
    title: 'Build an emergency fund',
    blurb: 'Three to six months of essential spending, kept where you can reach it fast.',
    steps: [
      'Add up one month of needs: housing, food, transport, utilities, health.',
      'Aim for three months first, then six — a family of four needs the fuller cushion.',
      'Keep it in a savings account, not invested and not in cash at home.',
      'Refill it right after any emergency use, before other goals.'
    ]
  },
  {
    id: 'subscription-audit',
    title: 'Audit your subscriptions',
    blurb: 'Small monthly charges add up quietly. Check them every month.',
    steps: [
      'Open your bank and e-wallet statements and list every recurring charge.',
      'Cancel anything unused for 30 days — you can always resubscribe.',
      'Share a family plan instead of paying for the same service twice.',
      'Set a calendar reminder for the first weekend of each month.'
    ]
  },
  {
    id: 'weekly-groceries',
    title: 'Shop groceries once a week',
    blurb: 'One planned market run beats five unplanned trips to the minimarket.',
    steps: [
      'Plan five or six dinners before you shop, then write the list.',
      'Buy rice, oil and staples in bulk at the start of the month.',
      'Shop at the traditional market for fresh produce; it is usually cheaper.',
      'Never shop hungry, and leave the list at home only when the budget is set.'
    ]
  },
  {
    id: 'consumptive-debt',
    title: 'Avoid consumptive debt',
    blurb: 'Borrowing for things that lose value makes next month harder.',
    steps: [
      'If it is not an emergency, save first and buy later.',
      'Pay credit-card bills in full every month — interest is the real price.',
      'Wait 48 hours before any non-essential purchase above Rp500.000.',
      'If instalments already eat your budget, stop new ones until they are paid off.'
    ]
  }
];
