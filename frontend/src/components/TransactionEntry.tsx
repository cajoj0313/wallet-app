import React, { useState } from 'react';
import { CalculatorKeypad } from './CalculatorKeypad';
import { Input } from './ui/Input';
import { DatePicker } from './DatePicker';
import { AnimatePresence } from 'motion/react';

interface TransactionEntryProps {
  amount: string;
  setAmount: (amount: string) => void;
  note: string;
  setNote: (note: string) => void;
  date: Date;
  setDate: (date: Date) => void;
  onConfirm: () => void;
  onCancel: () => void;
  evaluateAmount: (expr: string) => number;
}

export const TransactionEntry: React.FC<TransactionEntryProps> = ({
  amount,
  setAmount,
  note,
  setNote,
  date,
  setDate,
  onConfirm,
  onCancel,
  evaluateAmount,
}) => {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  return (
    <div className="bg-white rounded-t-3xl shadow-2xl">
      {/* Amount and Note Area */}
      <div className="px-6 py-4 space-y-4">
        {/* Amount Display */}
        <div className="flex flex-col items-end justify-center h-20 mb-2">
          <div className="text-right text-5xl font-light text-slate-900 tracking-tight flex items-center justify-end">
            <span className="text-2xl text-slate-400 mr-2 font-normal">¥</span>
            {amount || '0.00'}
          </div>
          {amount && (['+', '-', '*', '/'].some(op => amount.includes(op))) && (
            <div className="text-slate-400 text-sm mt-1 font-mono">
              = {Number(evaluateAmount(amount).toFixed(2))}
            </div>
          )}
        </div>

        {/* Note Input */}
        <div className="bg-slate-50/80 rounded-xl px-4 py-3 border-none focus-within:bg-white transition-all shadow-sm">
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm font-medium shrink-0">备注</span>
            <Input
              placeholder="点击填写备注..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="bg-transparent border-none p-0 h-7 leading-7 text-base focus-visible:ring-0 focus-visible:ring-offset-0 text-slate-800 placeholder:text-slate-300/60 focus:placeholder:text-transparent font-medium transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Keypad */}
      <div className="bg-white border-t border-slate-100">
        <CalculatorKeypad 
          value={amount} 
          onChange={setAmount} 
          onConfirm={onConfirm} 
          date={date}
          onOpenDatePicker={() => setIsDatePickerOpen(true)}
        />
      </div>

      <AnimatePresence>
        {isDatePickerOpen && (
          <DatePicker 
            selectedDate={date}
            onSelect={setDate}
            onClose={() => setIsDatePickerOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
