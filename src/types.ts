export type TransactionType = 'income' | 'expense';

export interface Ledger {
  id: string;
  name: string;
  description?: string;
  color: string;
  uid: string;
  createdAt: any;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  ledgerId: string;
  date: any; // Firebase Timestamp
  note: string;
  uid: string;
}

export interface Budget {
  id: string;
  ledgerId: string;
  categoryId: string;
  amount: number;
  period: 'monthly';
  uid: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}
