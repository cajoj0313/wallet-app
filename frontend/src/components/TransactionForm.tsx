import React, { useState, useMemo } from 'react';
import { X, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Category, Tag, TransactionType, Transaction } from '../types';
import { TransactionEntry } from './TransactionEntry';

interface TransactionFormProps {
  activeLedgerId: string | null;
  categories: Category[];
  tags: Tag[];
  initialData?: Transaction;
  onSubmit: (data: {
    id?: string;
    amount: number;
    type: TransactionType;
    category: string;
    subCategory?: string;
    tags?: string[];
    ledgerId: string;
    note: string;
    date: Date;
  }) => void;
  onCancel?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  activeLedgerId, 
  categories, 
  tags, 
  initialData,
  onSubmit, 
  onCancel 
}) => {
  const [amount, setAmount] = useState(initialData ? initialData.amount.toString() : '');
  const [type, setType] = useState<TransactionType>(initialData?.type || 'expense');
  const [step, setStep] = useState<'category' | 'calculator'>(initialData ? 'calculator' : 'category');
  const [category, setCategory] = useState<string | null>(initialData?.category || null);
  const [subCategory, setSubCategory] = useState<string | null>(initialData?.subCategory || null);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialData?.tags || []);
  const [note, setNote] = useState(initialData?.note || '');
  const [date, setDate] = useState(initialData?.date ? (initialData.date.toDate ? initialData.date.toDate() : new Date(initialData.date)) : new Date());

  const typeCategories = useMemo(() => 
    categories.filter(c => (c.type || 'expense') === type),
    [categories, type]
  );

  const evaluateAmount = (expr: string): number => {
    try {
      // Strip trailing operators
      let cleanExpr = expr.trim();
      while (cleanExpr && ['+', '-', '*', '/'].includes(cleanExpr.slice(-1))) {
        cleanExpr = cleanExpr.slice(0, -1);
      }
      
      if (!cleanExpr) return 0;

      if (/^[0-9+\-*/.]*$/.test(cleanExpr)) {
        // eslint-disable-next-line no-eval
        const result = eval(cleanExpr);
        return Number.isFinite(result) ? result : 0;
      }
    } catch (e) {
      console.error('Evaluation error:', e);
      return 0;
    }
    return 0;
  };

  const handleSubmit = () => {
    const finalAmount = evaluateAmount(amount);
    
    if (!finalAmount || isNaN(finalAmount)) {
      // If amount is invalid, don't submit
      return;
    }

    if (!activeLedgerId || !category) {
      console.error('Missing ledgerId or category');
      return;
    }

    onSubmit({
      id: initialData?.id,
      amount: Math.abs(finalAmount),
      type,
      category,
      subCategory: subCategory || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      ledgerId: activeLedgerId,
      note: note.trim(),
      date: date,
    });

    // Reset form
    setAmount('');
    setNote('');
    setSelectedTags([]);
    setStep('category');
    setCategory(null);
    setSubCategory(null);
    setDate(new Date());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] h-[90vh] sm:h-auto sm:max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-white border-b border-slate-100 h-14 flex items-center justify-center relative px-4 shrink-0">
          {initialData ? (
            <h2 className="text-base font-bold text-slate-900">修改账单</h2>
          ) : (
            <div className="flex gap-8">
              <button 
                type="button" 
                className={cn(
                  "text-base font-bold pb-1 transition-all relative", 
                  type === 'expense' ? "text-slate-900" : "text-slate-400"
                )} 
                onClick={() => { setType('expense'); setCategory(null); setSubCategory(null); setStep('category'); }}
              >
                支出
                {type === 'expense' && <motion.div layoutId="typeTab" className="absolute -bottom-[13px] left-0 right-0 h-1 bg-[#FFD700]" />}
              </button>
              <button 
                type="button" 
                className={cn(
                  "text-base font-bold pb-1 transition-all relative", 
                  type === 'income' ? "text-slate-900" : "text-slate-400"
                )} 
                onClick={() => { setType('income'); setCategory(null); setSubCategory(null); setStep('category'); }}
              >
                收入
                {type === 'income' && <motion.div layoutId="typeTab" className="absolute -bottom-[13px] left-0 right-0 h-1 bg-[#FFD700]" />}
              </button>
            </div>
          )}
          {onCancel && (
            <button 
              type="button" 
              onClick={onCancel} 
              className="absolute right-4 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-white">
          <div className="space-y-8 pb-8">
            {typeCategories.map(c => (
              <div key={c.id} className="space-y-4">
                <div className="flex flex-col">
                  <h3 className="text-sm font-bold text-slate-900 px-1">{c.name}</h3>
                  <div className="h-px bg-slate-100 mt-2" />
                </div>
                <div className="grid grid-cols-5 gap-y-4">
                  {c.subCategories?.map(sub => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setCategory(c.id);
                        setSubCategory(sub.id);
                        setStep('calculator');
                      }}
                      className="flex flex-col items-center gap-1 group"
                    >
                      <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-xl transition-all group-active:scale-90 group-active:bg-[#FFD700]">
                        {sub.icon || '🔹'}
                      </div>
                      <span className="text-[10px] text-slate-600 font-medium truncate w-full text-center px-0.5">
                        {sub.name}
                      </span>
                    </button>
                  ))}
                  {(!c.subCategories || c.subCategories.length === 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCategory(c.id);
                        setStep('calculator');
                      }}
                      className="flex flex-col items-center gap-1 group"
                    >
                      <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-xl transition-all group-active:scale-90 group-active:bg-[#FFD700]">
                        {c.icon}
                      </div>
                      <span className="text-[10px] text-slate-600 font-medium truncate w-full text-center px-0.5">
                        {c.name}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calculator Overlay */}
        <AnimatePresence>
          {step === 'calculator' && (
            <div className="absolute inset-0 z-[60] flex flex-col justify-end">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setStep('category')}
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              />
              <motion.div 
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative bg-white rounded-t-[32px] shadow-2xl overflow-hidden"
              >
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-lg">
                      {subCategory 
                        ? categories.find(c => c.id === category)?.subCategories?.find(s => s.id === subCategory)?.icon 
                        : categories.find(c => c.id === category)?.icon}
                    </div>
                    <span className="font-bold text-slate-900">
                      {subCategory 
                        ? categories.find(c => c.id === category)?.subCategories?.find(s => s.id === subCategory)?.name 
                        : categories.find(c => c.id === category)?.name}
                    </span>
                  </div>
                  <button 
                    onClick={() => setStep('category')}
                    className="p-2 text-slate-400 hover:text-slate-900"
                  >
                    <ChevronLeft size={20} />
                  </button>
                </div>
                <TransactionEntry 
                  amount={amount}
                  setAmount={setAmount}
                  note={note}
                  setNote={setNote}
                  date={date}
                  setDate={setDate}
                  onConfirm={handleSubmit}
                  onCancel={() => setStep('category')}
                  evaluateAmount={evaluateAmount}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
