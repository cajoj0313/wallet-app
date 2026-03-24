import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { CATEGORIES } from '../constants';
import { TransactionType } from '../types';
import { PlusCircle } from 'lucide-react';

interface TransactionFormProps {
  activeLedgerId: string | null;
  onSubmit: (data: {
    amount: number;
    type: TransactionType;
    category: string;
    ledgerId: string;
    note: string;
    date: Date;
  }) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ activeLedgerId, onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || !activeLedgerId) return;

    onSubmit({
      amount: Math.abs(Number(amount)),
      type,
      category,
      ledgerId: activeLedgerId,
      note,
      date: new Date(date),
    });

    // Reset form
    setAmount('');
    setNote('');
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <PlusCircle className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold">Add Transaction</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Type</label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === 'expense' ? 'danger' : 'secondary'}
              className="flex-1"
              onClick={() => setType('expense')}
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={type === 'income' ? 'success' : 'secondary'}
              className="flex-1"
              onClick={() => setType('income')}
            >
              Income
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</label>
          <Input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            step="0.01"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Category</label>
          <Select
            options={CATEGORIES.map((c) => ({ value: c.id, label: c.name }))}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Date</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Note</label>
          <Input
            placeholder="What was this for?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" className="w-full mt-2">
        Save Transaction
      </Button>
    </form>
  );
};
