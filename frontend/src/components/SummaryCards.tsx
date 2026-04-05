import React from 'react';
import { formatCurrency } from '../lib/utils';
import { ChevronRight, Target } from 'lucide-react';
import { Budget, Transaction } from '../types';

interface SummaryCardsProps {
  income: number;
  expenses: number;
  budgets: Budget[];
  transactions: Transaction[];
  activeLedgerId: string | null;
  month: string;
  onOpenMonthPicker?: () => void;
  onViewDetail?: (type: 'income' | 'expense') => void;
  onViewBudget?: () => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  income,
  expenses,
  budgets,
  transactions,
  activeLedgerId,
  month,
  onOpenMonthPicker,
  onViewDetail,
  onViewBudget,
}) => {
  const totalBudget = budgets.filter(b => b.ledgerId === activeLedgerId).reduce((sum, b) => sum + b.amount, 0);
  const totalUsed = transactions
    .filter(t => t.type === 'expense' && t.ledgerId === activeLedgerId)
    .reduce((sum, t) => sum + t.amount, 0);
  const budgetPercentage = totalBudget > 0 ? Math.min((totalUsed / totalBudget) * 100, 100) : 0;

  return (
    <div className="rounded-[28px] border-none bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_28%),linear-gradient(135deg,_#ffb703_0%,_#ff8f1f_48%,_#ff6a00_100%)] px-7 py-7 shadow-xl text-white">
      <button
        type="button"
        onClick={onOpenMonthPicker}
        className="mb-8 flex items-center gap-2 text-left text-[22px] font-black tracking-tight"
      >
        <span>{month.split('-')[0]}年{month.split('-')[1]}月</span>
        <ChevronRight size={18} className="rotate-90 opacity-90" />
      </button>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <p className="mb-3 text-sm font-bold text-white/80">总支出</p>
          <button
            type="button"
            onClick={() => onViewDetail?.('expense')}
            className="flex max-w-full items-center gap-2 text-left text-[22px] font-semibold leading-none tracking-tight"
          >
            <span className="truncate">- {formatCurrency(expenses)}</span>
            <ChevronRight size={18} className="opacity-80" />
          </button>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold text-white/80">总收入</p>
          <button
            type="button"
            onClick={() => onViewDetail?.('income')}
            className="flex max-w-full items-center gap-2 text-left text-[22px] font-semibold leading-none tracking-tight"
          >
            <span className="truncate">+ {formatCurrency(income)}</span>
            <ChevronRight size={18} className="opacity-80" />
          </button>
        </div>
      </div>

      <div className="my-7 h-px bg-white/15" />

      <button
        type="button"
        onClick={onViewBudget}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-2">
          <Target size={16} className="opacity-90" />
          <p className="text-sm font-bold text-white/90">本月预算</p>
        </div>
        <p className="flex items-center gap-2 text-sm font-bold text-white">
          <span>{totalBudget > 0 ? `${formatCurrency(totalBudget)}` : '未设置'}</span>
          <ChevronRight size={16} className="opacity-80" />
        </p>
      </button>

      <div className="mt-4 h-2 rounded-full bg-black/10 overflow-hidden">
        <div
          className="h-2 rounded-full bg-black/15"
          style={{width: `${totalBudget > 0 ? budgetPercentage : 0}%`}}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs font-bold text-white/80">
        <span>已用 {formatCurrency(totalUsed)}</span>
        <span>总额 {formatCurrency(totalBudget)}</span>
      </div>
    </div>
  );
};
