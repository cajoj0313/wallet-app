import React, { useState } from 'react';
import { Budget, Transaction, Category } from '../types';
import { CATEGORIES } from '../constants';
import { formatCurrency, cn } from '../lib/utils';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Target, AlertCircle, CheckCircle2, MoreHorizontal } from 'lucide-react';

interface BudgetSectionProps {
  budgets: Budget[];
  transactions: Transaction[];
  activeLedgerId: string;
  onUpdateBudget: (categoryId: string, amount: number) => void;
}

export const BudgetSection: React.FC<BudgetSectionProps> = ({
  budgets,
  transactions,
  activeLedgerId,
  onUpdateBudget,
}) => {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const expenseCategories = CATEGORIES.filter(c => c.id !== 'salary');

  const getBudgetForCategory = (catId: string) => 
    budgets.find(b => b.categoryId === catId && b.ledgerId === activeLedgerId);

  const getSpentForCategory = (catId: string) => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    return transactions
      .filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
        return t.ledgerId === activeLedgerId && 
               t.category === catId && 
               t.type === 'expense' &&
               tDate >= startOfMonth;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleSave = (catId: string) => {
    const amount = parseFloat(editAmount);
    if (!isNaN(amount)) {
      onUpdateBudget(catId, amount);
    }
    setEditingCategory(null);
    setEditAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold">Monthly Budgets</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {expenseCategories.map(cat => {
          const budget = getBudgetForCategory(cat.id);
          const spent = getSpentForCategory(cat.id);
          const limit = budget?.amount || 0;
          const percentage = limit > 0 ? (spent / limit) * 100 : 0;
          const remaining = limit - spent;
          const isOver = spent > limit && limit > 0;
          const isNear = percentage >= 80 && percentage <= 100;

          return (
            <div key={cat.id} className="glass-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <MoreHorizontal size={16} />
                  </div>
                  <span className="font-medium text-slate-900">{cat.name}</span>
                </div>
                
                {editingCategory === cat.id ? (
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      className="w-24 h-8 text-sm" 
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      autoFocus
                    />
                    <Button size="sm" onClick={() => handleSave(cat.id)}>Set</Button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      setEditingCategory(cat.id);
                      setEditAmount(limit.toString());
                    }}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    {limit > 0 ? formatCurrency(limit) : 'Set Budget'}
                  </button>
                )}
              </div>

              {limit > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Spent: {formatCurrency(spent)}</span>
                    <span className={cn(
                      "font-medium",
                      isOver ? "text-red-600" : isNear ? "text-amber-600" : "text-emerald-600"
                    )}>
                      {isOver ? 'Over' : 'Remaining'}: {formatCurrency(Math.abs(remaining))}
                    </span>
                  </div>
                  
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-500",
                        isOver ? "bg-red-500" : isNear ? "bg-amber-500" : "bg-emerald-500"
                      )}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px]">
                    {isOver ? (
                      <div className="flex items-center gap-1 text-red-600 font-medium">
                        <AlertCircle size={12} />
                        <span>Budget exceeded!</span>
                      </div>
                    ) : isNear ? (
                      <div className="flex items-center gap-1 text-amber-600 font-medium">
                        <AlertCircle size={12} />
                        <span>Approaching limit (80%+)</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 size={12} />
                        <span>On track</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
