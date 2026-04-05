export type TransactionType = 'income' | 'expense';

export interface SubCategory {
  id: string;
  name: string;
  icon: string;
  isSystem?: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type?: TransactionType;
  isSystem?: boolean;
  subCategories?: SubCategory[];
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface SystemSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
}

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
  subCategory?: string;
  tags?: string[];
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
