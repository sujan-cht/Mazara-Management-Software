export interface Expense {
  id: number;
  date: string;
  details: string;
  amount: number;
  category: string;
  source: string;
  spentBy: string;
  document?: string;
}

export interface Transaction {
  id: number;
  date: string;
  type: 'in' | 'out';
  source: string;
  amount: number;
  note: string;
  document?: string;
}

export type TrashItem = (Expense | Transaction) & {
  deletedType: 'expense' | 'transaction';
  deletedAt: string;
};

export type ViewType = 'dashboard' | 'funds' | 'add_fund' | 'list' | 'add' | 'trash';

export interface PersonLedgerEntry {
  person: string;
  type: 'investment' | 'loan';
  received: number;
  spent: number;
  cashInHand: number;
  repaid: number;
  due: number;
}

export interface SummaryData {
  totalExpense: number;
  totalFundIn: number;
  personLedger: PersonLedgerEntry[];
  totalLoanReceived: number;
  totalInvestmentReceived: number;
  categoryData: { name: string; value: number }[];
  sourceData: { name: string; value: number }[];
}