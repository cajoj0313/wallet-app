import React, { useState, useRef, useEffect, useMemo } from 'react';
import { getDaysInMonth } from 'date-fns';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface ScrollPickerProps {
  items: (string | number)[];
  value: string | number;
  onChange: (value: string | number) => void;
  height?: number;
  itemHeight?: number;
}

export const ScrollPicker: React.FC<ScrollPickerProps> = ({ 
  items, 
  value, 
  onChange, 
  height = 220, 
  itemHeight = 44 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);
  const scrollTimeout = useRef<any>(null);

  // Calculate spacers to perfectly center the itemHeight in the height
  const spacerHeight = (height - itemHeight) / 2;

  useEffect(() => {
    if (!isScrolling.current && scrollRef.current) {
      const index = items.findIndex(item => String(item) === String(value));
      if (index !== -1) {
        scrollRef.current.scrollTop = index * itemHeight;
      }
    }
  }, [value, items, itemHeight]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    isScrolling.current = true;
    
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      isScrolling.current = false;
    }, 150);

    const scrollTop = target.scrollTop;
    const index = Math.round(scrollTop / itemHeight);
    
    if (index >= 0 && index < items.length) {
      const newValue = items[index];
      if (String(newValue) !== String(value)) {
        onChange(newValue);
      }
    }
  };

  return (
    <div 
      className="relative overflow-hidden w-full group" 
      style={{ height: `${height}px` }}
    >
      {/* Selection Indicator Box */}
      <div 
        className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[44px] bg-slate-50/50 border-y border-slate-200 pointer-events-none z-0 mx-2 rounded-lg"
      />
      
      {/* Top/Bottom Fade Masks */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-white via-white/80 to-transparent pointer-events-none z-20" />
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-20" />

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory relative z-10 no-scrollbar"
        style={{ 
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
          scrollSnapStop: 'always'
        }}
      >
        <div style={{ height: `${spacerHeight}px` }} className="shrink-0" />
        
        {items.map((item, i) => {
          const isSelected = String(item) === String(value);
          return (
            <div
              key={i}
              className={cn(
                "h-[44px] flex items-center justify-center transition-all duration-300 snap-center shrink-0",
                isSelected 
                  ? "text-slate-900 font-bold text-xl" 
                  : "text-slate-400 font-medium text-base opacity-40"
              )}
              style={{
                perspective: '1000px',
                transformStyle: 'preserve-3d'
              }}
            >
              {item}
            </div>
          );
        })}
        
        <div style={{ height: `${spacerHeight}px` }} className="shrink-0" />
      </div>
    </div>
  );
};

interface DatePickerProps {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onSelect, onClose }) => {
  const [year, setYearVal] = useState(selectedDate.getFullYear());
  const [month, setMonthVal] = useState(selectedDate.getMonth() + 1);
  const [day, setDayVal] = useState(selectedDate.getDate());

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const range = [];
    for (let i = currentYear - 50; i <= currentYear + 10; i++) range.push(i);
    return range;
  }, []);

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  
  const days = useMemo(() => {
    const daysCount = getDaysInMonth(new Date(year, month - 1));
    return Array.from({ length: daysCount }, (_, i) => i + 1);
  }, [year, month]);

  // Adjust day if it exceeds the days in the new month
  useEffect(() => {
    if (day > days.length) {
      setDayVal(days.length);
    }
  }, [days, day]);

  const handleConfirm = () => {
    const newDate = new Date(year, month - 1, day);
    onSelect(newDate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl"
      >
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-30">
          <button onClick={onClose} className="text-slate-500 font-semibold px-4 py-2 hover:bg-slate-50 rounded-xl transition-colors">取消</button>
          <span className="font-bold text-slate-900">选择日期</span>
          <button onClick={handleConfirm} className="text-primary font-bold px-4 py-2 hover:bg-primary/10 rounded-xl transition-colors">确定</button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-[1.5fr_1fr_1fr] gap-2 sm:gap-4 bg-white">
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">年</span>
            <ScrollPicker 
              items={years} 
              value={year} 
              onChange={(v) => setYearVal(v as number)} 
            />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">月</span>
            <ScrollPicker 
              items={months} 
              value={month} 
              onChange={(v) => setMonthVal(v as number)} 
            />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">日</span>
            <ScrollPicker 
              items={days} 
              value={day} 
              onChange={(v) => setDayVal(v as number)} 
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex flex-col gap-4">
          <button 
            onClick={() => {
              const today = new Date();
              setYearVal(today.getFullYear());
              setMonthVal(today.getMonth() + 1);
              setDayVal(today.getDate());
            }}
            className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:shadow-sm transition-all active:scale-[0.98]"
          >
            设为今天
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface MonthPickerProps {
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
}

export const MonthPicker: React.FC<MonthPickerProps> = ({ value, onChange, onClose }) => {
  const initialDate = useMemo(() => {
    const [y, m] = value.split('-').map(Number);
    return new Date(y, m - 1, 1);
  }, [value]);

  const [year, setYearVal] = useState(initialDate.getFullYear());
  const [month, setMonthVal] = useState(initialDate.getMonth() + 1);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const range = [];
    for (let i = currentYear - 50; i <= currentYear + 10; i++) range.push(i);
    return range;
  }, []);

  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const handleConfirm = () => {
    const monthStr = month < 10 ? `0${month}` : `${month}`;
    onChange(`${year}-${monthStr}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl"
      >
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-30">
          <button onClick={onClose} className="text-slate-500 font-semibold px-4 py-2 hover:bg-slate-50 rounded-xl transition-colors">取消</button>
          <span className="font-bold text-slate-900">选择月份</span>
          <button onClick={handleConfirm} className="text-primary font-bold px-4 py-2 hover:bg-primary/10 rounded-xl transition-colors">确定</button>
        </div>

        <div className="p-6 sm:p-10 grid grid-cols-2 gap-4 bg-white">
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">年</span>
            <ScrollPicker 
              items={years} 
              value={year} 
              onChange={(v) => setYearVal(v as number)} 
            />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">月</span>
            <ScrollPicker 
              items={months} 
              value={month} 
              onChange={(v) => setMonthVal(v as number)} 
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex flex-col gap-4">
          <button 
            onClick={() => {
              const today = new Date();
              setYearVal(today.getFullYear());
              setMonthVal(today.getMonth() + 1);
            }}
            className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:shadow-sm transition-all active:scale-[0.98]"
          >
            设为本月
          </button>
        </div>
      </motion.div>
    </div>
  );
};
