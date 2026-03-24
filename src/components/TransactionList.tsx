import React from 'react';
import { Transaction } from '../types';
import { CATEGORIES } from '../constants';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { Button } from './ui/Button';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <p className="text-slate-500">No transactions yet. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold px-2">Recent Transactions</h2>
      <div className="space-y-2">
        {transactions.map((t) => {
          const category = CATEGORIES.find((c) => c.id === t.category) || CATEGORIES[CATEGORIES.length - 1];
          const date = t.date?.toDate ? t.date.toDate() : new Date(t.date);

          return (
            <div key={t.id} className="glass-card p-4 flex items-center justify-between hover:bg-white transition-colors group">
              <div className="flex items-center gap-4">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm"
                  style={{ backgroundColor: category.color }}
                >
                  {t.type === 'income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                </div>
                <div>
                  <p className="font-medium text-slate-900">{category.name}</p>
                  <p className="text-xs text-slate-500">{t.note || 'No description'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{format(date, 'MMM dd, yyyy')}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className={cn(
                  "font-semibold text-lg",
                  t.type === 'income' ? "text-emerald-600" : "text-rose-600"
                )}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </p>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => onDelete(t.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
