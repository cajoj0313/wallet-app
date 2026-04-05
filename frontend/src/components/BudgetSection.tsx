import React, { useState } from 'react';
import { Budget, Transaction, Category } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Target, AlertCircle, CheckCircle2, MoreHorizontal } from 'lucide-react';

interface BudgetSectionProps {
  budgets: Budget[];
  transactions: Transaction[];
  activeLedgerId: string;
  categories: Category[];
  selectedMonth?: string;
  onUpdateBudget: (categoryId: string, amount: number) => void;
}

export const BudgetSection: React.FC<BudgetSectionProps> = ({
  budgets,
  transactions,
  activeLedgerId,
  categories,
  selectedMonth,
  onUpdateBudget,
}) => {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const getBudgetForCategory = (catId: string) => 
    budgets.find(b => b.categoryId === catId && b.ledgerId === activeLedgerId);

  const getSpentForCategory = (catId: string) => {
    const baseDate = selectedMonth ? new Date(`${selectedMonth}-01T00:00:00`) : new Date();
    const startOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
    const endOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0, 23, 59, 59);
    
    return transactions
      .filter(t => {
        const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
        return t.ledgerId === activeLedgerId && 
               t.category === catId && 
               t.type === 'expense' &&
               tDate >= startOfMonth &&
               tDate <= endOfMonth;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleSave = (catId: string) => {
    const amount = parseFloat(editAmount);
    if (!isNaN(amount) && amount >= 0) {
      onUpdateBudget(catId, amount);
    }
    setEditingCategory(null);
    setEditAmount('');
  };

  const totalSpent = transactions
    .filter(t => {
      const baseDate = selectedMonth ? new Date(`${selectedMonth}-01T00:00:00`) : new Date();
      const startOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
      const endOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0, 23, 59, 59);
      const tDate = t.date?.toDate ? t.date.toDate() : new Date(t.date);
      return t.ledgerId === activeLedgerId && t.type === 'expense' && tDate >= startOfMonth && tDate <= endOfMonth;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const totalLimit = budgets
    .filter(b => b.ledgerId === activeLedgerId && b.categoryId !== 'total')
    .reduce((sum, b) => sum + b.amount, 0);

  const totalPercentage = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
  const totalRemaining = totalLimit - totalSpent;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold">分类预算</h2>
        </div>
        {totalLimit > 0 && (
          <div className="text-right">
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">总预算进度</p>
            <p className="text-sm font-bold text-slate-900">
              {formatCurrency(totalSpent)} / <span className="text-slate-400">{formatCurrency(totalLimit)}</span>
            </p>
          </div>
        )}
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
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm shadow-sm"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.icon || '💰'}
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
                    <Button size="sm" onClick={() => handleSave(cat.id)}>确定</Button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      setEditingCategory(cat.id);
                      setEditAmount(limit > 0 ? limit.toString() : '');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-md transition-colors"
                  >
                    {limit > 0 ? formatCurrency(limit) : '设置'}
                  </button>
                )}
              </div>

              {limit > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">已用: {formatCurrency(spent)}</span>
                    <span className={cn(
                      "font-medium",
                      isOver ? "text-red-600" : isNear ? "text-amber-600" : "text-emerald-600"
                    )}>
                      {isOver ? '超支' : '剩余'}: {formatCurrency(Math.abs(remaining))}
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
                        <span>预算已超支！</span>
                      </div>
                    ) : isNear ? (
                      <div className="flex items-center gap-1 text-amber-600 font-medium">
                        <AlertCircle size={12} />
                        <span>接近预算 (80%+)</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 size={12} />
                        <span>预算充足</span>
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
