import React, { useState, useMemo } from 'react';
import { Transaction, Category } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { X, ArrowUpDown, Clock, TrendingDown, TrendingUp, ChevronLeft } from 'lucide-react';
import { Button } from './ui/Button';
import { motion, AnimatePresence } from 'motion/react';

interface SummaryDetailProps {
  type: 'income' | 'expense';
  transactions: Transaction[];
  categories: Category[];
  onClose: () => void;
  month: string;
}

export const SummaryDetail: React.FC<SummaryDetailProps> = ({ type, transactions, categories, onClose, month }) => {
  const [view, setView] = useState<'summary' | 'detail'>('summary');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'amount' | 'time'>('amount');

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => t.type === type);
  }, [transactions, type]);

  const categorySummaries = useMemo(() => {
    const map = new Map<string, { amount: number, count: number }>();
    filteredTransactions.forEach(t => {
      const cat = t.category || 'other';
      const entry = map.get(cat) || { amount: 0, count: 0 };
      entry.amount += t.amount;
      entry.count += 1;
      map.set(cat, entry);
    });
    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [filteredTransactions]);

  const total = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
  }, [filteredTransactions]);

  const sortedTransactions = useMemo(() => {
    let list = selectedCategory 
      ? filteredTransactions.filter(t => t.category === selectedCategory)
      : filteredTransactions;

    return [...list].sort((a, b) => {
      if (sortBy === 'amount') {
        return b.amount - a.amount;
      } else {
        const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date);
        const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      }
    });
  }, [filteredTransactions, selectedCategory, sortBy]);

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    setView('detail');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden flex min-h-[90vh] flex-col sm:max-h-[90vh] sm:min-h-[90vh] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={cn(
          "p-6 text-white relative overflow-hidden",
          type === 'income' ? "bg-gradient-to-br from-emerald-600 to-teal-700" : "bg-gradient-to-br from-rose-600 to-pink-700"
        )}>
          <button 
            onClick={onClose}
            className="absolute right-4 top-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
          
          <p className="text-white/80 text-sm font-medium mb-1">
            {month.split('-')[0]}年{month.split('-')[1]}月{type === 'income' ? '总收入' : '总支出'}
          </p>
          <h2 className="text-3xl font-bold">{formatCurrency(total)}</h2>
          
          <div className="absolute -right-4 -bottom-4 opacity-10">
            {type === 'income' ? <TrendingUp size={120} /> : <TrendingDown size={120} />}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-white">
          {view === 'summary' ? (
            <div className="flex min-h-full flex-col p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-4">按分类汇总</h3>
              {categorySummaries.length > 0 ? (
                <div className="space-y-2">
                  {categorySummaries.map(item => {
                    const category = categories.find(c => c.id === item.id);
                    const percentage = total > 0 ? (item.amount / total) * 100 : 0;
                    return (
                      <button 
                        key={item.id}
                        onClick={() => handleCategoryClick(item.id)}
                        className="w-full grid grid-cols-12 items-center p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group text-left"
                      >
                        <div className="col-span-7 flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 text-sm shadow-sm"
                            style={{ backgroundColor: category?.color || '#333' }}
                          >
                            {category?.icon || '💰'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{category?.name || '未知'}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{item.count} 笔</p>
                          </div>
                        </div>
                        <div className="col-span-2 text-xs font-bold text-slate-600">{percentage.toFixed(0)}%</div>
                        <div className="col-span-3 text-right text-sm font-bold text-slate-900">{formatCurrency(item.amount)}</div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-400">本月暂无数据</div>
              )}
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <button onClick={() => setView('summary')} className="p-2 text-slate-500 hover:text-slate-900 transition-colors">
                  <ChevronLeft size={20} />
                </button>
                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                  <button 
                    onClick={() => setSortBy('amount')}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
                      sortBy === 'amount' ? "bg-amber-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <ArrowUpDown size={12} />
                    按金额
                  </button>
                  <button 
                    onClick={() => setSortBy('time')}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
                      sortBy === 'time' ? "bg-amber-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"
                    )}
                  >
                    <Clock size={12} />
                    按时间
                  </button>
                </div>
              </div>
              <div className="flex min-h-[calc(90vh-220px)] flex-col p-4">
                {sortedTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {sortedTransactions.map((t) => {
                      const category = categories.find(c => c.id === t.category);
                      const date = t.date?.toDate ? t.date.toDate() : new Date(t.date);
                      return (
                        <div key={t.id} className="grid grid-cols-12 items-center p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                          <div className="col-span-8 flex items-center gap-3">
                            <div 
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 text-sm shadow-sm"
                              style={{ backgroundColor: category?.color || '#333' }}
                            >
                              {category?.icon || '💰'}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {t.subCategory 
                                  ? (category?.subCategories?.find(sc => sc.id === t.subCategory)?.name || t.subCategory)
                                  : (category?.name || '未知')
                                }
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">{format(date, 'MM-dd')}</p>
                            </div>
                          </div>
                          <div className="col-span-4 text-right">
                            <p className={cn(
                              "text-sm font-bold",
                              type === 'income' ? "text-emerald-600" : "text-rose-600"
                            )}>
                              {type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-sm text-slate-400">本月暂无数据</div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};
