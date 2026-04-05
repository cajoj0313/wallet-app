import React, { useState, useMemo } from 'react';
import { Transaction, Category, Tag } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format, isSameMonth } from 'date-fns';
import { Trash2, ArrowUpCircle, ArrowDownCircle, Search, X, Tag as TagIcon, Calendar } from 'lucide-react';
import { Button } from './ui/Button';
import { MonthPicker } from './DatePicker';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  tags: Tag[];
  onDelete: (id: string) => void;
  onEdit?: (transaction: Transaction) => void;
  showFilter?: boolean;
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  categories, 
  tags, 
  onDelete, 
  onEdit,
  showFilter = false 
}) => {
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    if (!filterMonth) return transactions;
    
    const [year, month] = filterMonth.split('-');
    const filterDate = new Date(parseInt(year), parseInt(month) - 1);
    
    return transactions.filter(t => {
      const date = t.date?.toDate ? t.date.toDate() : new Date(t.date);
      return isSameMonth(date, filterDate);
    });
  }, [transactions, filterMonth]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, { date: Date, transactions: Transaction[], income: number, expense: number }> = {};
    
    filteredTransactions.forEach(t => {
      const date = t.date?.toDate ? t.date.toDate() : new Date(t.date);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      if (!groups[dateStr]) {
        groups[dateStr] = { date, transactions: [], income: 0, expense: 0 };
      }
      
      groups[dateStr].transactions.push(t);
      if (t.type === 'income') groups[dateStr].income += t.amount;
      else groups[dateStr].expense += t.amount;
    });
    
    return Object.values(groups).sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [filteredTransactions]);

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-20 flex items-center justify-between rounded-2xl bg-[#f8fafc]/95 px-2 py-2 backdrop-blur">
        <h2 className="text-base font-semibold">
          {showFilter ? '所有记录' : '最近记录'}
        </h2>
        
        {showFilter && (
          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <button
                onClick={() => setIsMonthPickerOpen(true)}
                className="flex items-center gap-2 pl-3 pr-8 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700 min-w-[120px]"
              >
                <Calendar size={14} className="text-slate-400" />
                {filterMonth ? `${filterMonth.split('-')[0]}年${filterMonth.split('-')[1]}月` : '选择月份'}
              </button>
              {isMonthPickerOpen && (
                <MonthPicker
                  value={filterMonth || format(new Date(), 'yyyy-MM')}
                  onChange={(val) => {
                    setFilterMonth(val);
                    setIsMonthPickerOpen(false);
                  }}
                  onClose={() => setIsMonthPickerOpen(false)}
                />
              )}
            </div>
            {filterMonth && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setFilterMonth('')}
                className="h-8 px-2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </Button>
            )}
          </div>
        )}
      </div>

      {groupedTransactions.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <p className="text-slate-500 text-sm">{transactions.length === 0 ? '暂无记录。开始记一笔吧！' : '该月份暂无记录'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedTransactions.map((group) => (
            <div key={format(group.date, 'yyyy-MM-dd')} className="space-y-2">
              {/* Day Header */}
              <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100/50">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{format(group.date, 'MM月dd日')}</span>
                  <span>{WEEKDAYS[group.date.getDay()]}</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-slate-400">
                  {group.income > 0 && <span>收 {formatCurrency(group.income)}</span>}
                  {group.expense > 0 && <span>支 {formatCurrency(group.expense)}</span>}
                </div>
              </div>

              {/* Transactions for the day */}
              <div className="space-y-2">
                {group.transactions.map((t) => {
                  const category = categories.find((c) => c.id === t.category) || categories[categories.length - 1];
                  const subCategoryName = category?.subCategories?.find(s => s.id === t.subCategory)?.name;
                  
                  return (
                    <div 
                      key={t.id} 
                      onClick={() => onEdit?.(t)}
                      className="glass-card p-3 flex items-center justify-between hover:bg-white transition-colors group cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm shrink-0 text-sm"
                          style={{ backgroundColor: category?.color || '#333' }}
                        >
                          {category?.icon || (t.type === 'income' ? '💰' : '💸')}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-black truncate flex items-center gap-2">
                            {category?.name || '未知'}
                            {subCategoryName && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1" style={{ color: category?.color }}>
                                {category?.subCategories?.find(s => s.id === t.subCategory)?.icon || '🔹'} {subCategoryName}
                              </span>
                            )}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {t.tags && t.tags.length > 0 && (
                              <div className="flex items-center gap-1">
                                {t.tags.map(tagId => {
                                  const tag = tags.find(tg => tg.id === tagId);
                                  if (!tag) return null;
                                  return (
                                    <span key={tag.id} className="flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full" style={{ color: tag.color }}>
                                      <TagIcon size={8} /> {tag.name}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <p className={cn(
                          "font-semibold text-sm sm:text-base whitespace-nowrap",
                          t.type === 'income' ? "text-emerald-600" : "text-rose-600"
                        )}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </p>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(t.id);
                          }}
                          className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-600 px-2 h-8"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
