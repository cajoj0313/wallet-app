import React, { useState, useMemo, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Transaction, Category } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, eachDayOfInterval, eachMonthOfInterval, subMonths, subWeeks, subYears, isSameDay, isSameMonth, isSameWeek, isSameYear, parseISO, getWeek, getYear } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { motion } from 'motion/react';

interface ChartsProps {
  transactions: Transaction[];
  categories: Category[];
}

type Granularity = 'week' | 'month' | 'year';
type TransactionType = 'expense' | 'income';

export const Charts: React.FC<ChartsProps> = ({ transactions, categories }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [granularity, setGranularity] = useState<Granularity>('month');
  const [selectedRange, setSelectedRange] = useState<string>(() => {
    const now = new Date();
    return format(now, 'yyyy-MM');
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  // Update selected range when granularity changes
  useEffect(() => {
    const now = new Date();
    let newRange = '';
    if (granularity === 'week') newRange = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-II');
    else if (granularity === 'month') newRange = format(now, 'yyyy-MM');
    else newRange = format(now, 'yyyy');
    
    setSelectedRange(newRange);
  }, [granularity]);

  // Generate ranges for the horizontal scroll
  const ranges = useMemo(() => {
    const now = new Date();
    const result = [];
    if (granularity === 'week') {
      for (let i = 0; i < 12; i++) {
        const date = subWeeks(now, i);
        const start = startOfWeek(date, { weekStartsOn: 1 });
        const end = endOfWeek(date, { weekStartsOn: 1 });
        result.push({
          id: format(start, 'yyyy-II'),
          label: `${format(start, 'MM/dd')} - ${format(end, 'MM/dd')}`,
          date: start
        });
      }
    } else if (granularity === 'month') {
      for (let i = 0; i < 12; i++) {
        const date = subMonths(now, i);
        result.push({
          id: format(date, 'yyyy-MM'),
          label: format(date, 'MMM', { locale: zhCN }),
          subLabel: format(date, 'yyyy'),
          date
        });
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const date = subYears(now, i);
        result.push({
          id: format(date, 'yyyy'),
          label: format(date, 'yyyy') + '年',
          date
        });
      }
    }
    return result.reverse();
  }, [granularity]);

  // Auto-scroll to the end (latest range)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [ranges]);

  // Filter transactions for the selected range and type
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (t.type !== type) return false;
      const date = new Date(t.date);
      if (granularity === 'week') {
        return format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-II') === selectedRange;
      } else if (granularity === 'month') {
        return format(date, 'yyyy-MM') === selectedRange;
      } else {
        return format(date, 'yyyy') === selectedRange;
      }
    });
  }, [transactions, type, granularity, selectedRange]);

  // Chart data
  const chartData = useMemo(() => {
    let interval: Date[] = [];
    const now = new Date();
    
    // Find the date object for the selected range
    const rangeObj = ranges.find(r => r.id === selectedRange);
    const baseDate = rangeObj ? rangeObj.date : now;

    if (granularity === 'week') {
      interval = eachDayOfInterval({
        start: startOfWeek(baseDate, { weekStartsOn: 1 }),
        end: endOfWeek(baseDate, { weekStartsOn: 1 })
      });
    } else if (granularity === 'month') {
      interval = eachDayOfInterval({
        start: startOfMonth(baseDate),
        end: endOfMonth(baseDate)
      });
    } else {
      interval = eachMonthOfInterval({
        start: startOfYear(baseDate),
        end: endOfYear(baseDate)
      });
    }

    return interval.map(date => {
      const dayTotal = filteredTransactions
        .filter(t => {
          const tDate = new Date(t.date);
          if (granularity === 'year') return isSameMonth(tDate, date);
          return isSameDay(tDate, date);
        })
        .reduce((sum, t) => sum + t.amount, 0);

      let name = '';
      if (granularity === 'week') name = format(date, 'eee', { locale: zhCN });
      else if (granularity === 'month') name = format(date, 'd');
      else name = format(date, 'MMM', { locale: zhCN });

      return {
        name,
        fullDate: format(date, 'yyyy-MM-dd'),
        value: dayTotal
      };
    });
  }, [filteredTransactions, granularity, selectedRange, ranges]);

  // Category ranking
  const categoryRanking = useMemo(() => {
    const totals = filteredTransactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    const totalAmount = (Object.values(totals) as number[]).reduce((a, b) => a + b, 0);

    return (Object.entries(totals) as [string, number][])
      .map(([catId, amount]) => {
        const category = categories.find(c => c.id === catId);
        return {
          id: catId,
          name: category?.name || '其他',
          icon: category?.icon || '📦',
          color: category?.color || '#94a3b8',
          amount,
          percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions, categories]);

  const totalAmount = useMemo(() => {
    return filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header: Type & Granularity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="relative inline-block">
            <select 
              value={type}
              onChange={(e) => setType(e.target.value as TransactionType)}
              className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2 pr-10 font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-sm"
            >
              <option value="expense">支出统计</option>
              <option value="income">收入统计</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <ChevronRight size={16} className="rotate-90" />
            </div>
          </div>

          <div className="bg-slate-100 p-1 rounded-xl flex">
            {(['week', 'month', 'year'] as Granularity[]).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  granularity === g ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {g === 'week' ? '周' : g === 'month' ? '月' : '年'}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Range Selector */}
        <div 
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto hide-scrollbar snap-x pb-2"
        >
          {ranges.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRange(r.id)}
              className={cn(
                "snap-start shrink-0 px-4 py-2 rounded-xl border transition-all flex flex-col items-center min-w-[80px]",
                selectedRange === r.id 
                  ? "bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-500/20" 
                  : "bg-white border-slate-100 text-slate-600 hover:border-slate-300"
              )}
            >
              <span className="text-xs font-bold">{r.label}</span>
              {r.subLabel && <span className={cn("text-[10px] opacity-60", selectedRange === r.id ? "text-white" : "text-slate-400")}>{r.subLabel}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stat */}
      <div className="glass-card p-6 bg-gradient-to-br from-amber-400 to-orange-600 text-white border-none">
        <div className="flex items-center gap-2 opacity-80 mb-1">
          <Calendar size={14} />
          <span className="text-xs font-medium">当前周期总{type === 'expense' ? '支出' : '收入'}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {/* Line Chart */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
          <TrendingUp size={16} className="text-amber-500" />
          趋势图
        </h3>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10 }} 
                dy={10}
              />
              <YAxis hide />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const val = payload[0].value as number;
                    return (
                      <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs font-bold">
                        {formatCurrency(val)}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#f59e0b" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorValue)" 
                animationDuration={1000}
                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }}
                label={{ 
                  position: 'top', 
                  fill: '#64748b', 
                  fontSize: 10, 
                  fontWeight: 'bold',
                  formatter: (value: number) => value > 0 ? value : ''
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Ranking */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 px-2">
          <ArrowUpRight size={16} className="text-amber-500" />
          分类排行
        </h3>
        <div className="space-y-3">
          {categoryRanking.length > 0 ? (
            categoryRanking.map((item) => (
              <div key={item.id} className="glass-card p-4 flex items-center gap-4">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm"
                  style={{ backgroundColor: `${item.color}15`, color: item.color }}
                >
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1.5">
                    <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                    <span className="font-black text-slate-900 text-sm">{formatCurrency(item.amount)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
                <div className="text-[10px] font-bold text-slate-400 w-8 text-right">
                  {item.percentage.toFixed(0)}%
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar size={24} className="opacity-20" />
              </div>
              <p className="text-sm">该周期暂无数据</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
