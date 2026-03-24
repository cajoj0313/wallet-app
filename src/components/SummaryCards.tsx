import React from 'react';
import { formatCurrency } from '../lib/utils';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

interface SummaryCardsProps {
  income: number;
  expenses: number;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ income, expenses }) => {
  const balance = income - expenses;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="glass-card p-6 border-l-4 border-l-blue-500">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <Wallet size={20} />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Balance</p>
        </div>
        <p className="text-3xl font-bold text-slate-900">{formatCurrency(balance)}</p>
      </div>

      <div className="glass-card p-6 border-l-4 border-l-emerald-500">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
            <TrendingUp size={20} />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Income</p>
        </div>
        <p className="text-3xl font-bold text-emerald-600">{formatCurrency(income)}</p>
      </div>

      <div className="glass-card p-6 border-l-4 border-l-rose-500">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
            <TrendingDown size={20} />
          </div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Expenses</p>
        </div>
        <p className="text-3xl font-bold text-rose-600">{formatCurrency(expenses)}</p>
      </div>
    </div>
  );
};
