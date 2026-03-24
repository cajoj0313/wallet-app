import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Ledger, TransactionType, Budget } from './types';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { SummaryCards } from './components/SummaryCards';
import { Charts } from './components/Charts';
import { LedgerManager } from './components/LedgerManager';
import { BudgetSection } from './components/BudgetSection';
import { Wallet, LogIn, LogOut, LayoutDashboard, List, BarChart3, Target } from 'lucide-react';
import { Button } from './components/ui/Button';
import { cn } from './lib/utils';

export default function App() {
  const [ledgers, setLedgers] = useState<Ledger[]>(() => {
    const saved = localStorage.getItem('ledgers');
    return saved ? JSON.parse(saved) : [
      { id: 'default', name: 'Personal', color: '#3b82f6', uid: 'demo', createdAt: new Date().toISOString() }
    ];
  });
  
  const [activeLedgerId, setActiveLedgerId] = useState<string | null>(ledgers[0]?.id || null);
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'charts' | 'budget'>('dashboard');

  useEffect(() => {
    localStorage.setItem('ledgers', JSON.stringify(ledgers));
  }, [ledgers]);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  const activeLedger = useMemo(() => 
    ledgers.find(l => l.id === activeLedgerId), 
    [ledgers, activeLedgerId]
  );

  const filteredTransactions = useMemo(() => 
    transactions.filter(t => t.ledgerId === activeLedgerId),
    [transactions, activeLedgerId]
  );

  const summary = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expenses += t.amount;
      return acc;
    }, { income: 0, expenses: 0 });
  }, [filteredTransactions]);

  const handleAddTransaction = (data: any) => {
    const newTransaction: Transaction = {
      ...data,
      id: crypto.randomUUID(),
      uid: 'demo',
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleCreateLedger = (name: string, color: string) => {
    const newLedger: Ledger = {
      id: crypto.randomUUID(),
      name,
      color,
      uid: 'demo',
      createdAt: new Date().toISOString(),
    };
    setLedgers(prev => [...prev, newLedger]);
    setActiveLedgerId(newLedger.id);
  };

  const handleUpdateLedger = (id: string, name: string, color: string) => {
    setLedgers(prev => prev.map(l => l.id === id ? { ...l, name, color } : l));
  };

  const handleDeleteLedger = (id: string) => {
    if (ledgers.length <= 1) return;
    setLedgers(prev => prev.filter(l => l.id !== id));
    setTransactions(prev => prev.filter(t => t.ledgerId !== id));
    setBudgets(prev => prev.filter(b => b.ledgerId !== id));
    if (activeLedgerId === id) {
      setActiveLedgerId(ledgers.find(l => l.id !== id)?.id || null);
    }
  };

  const handleUpdateBudget = (categoryId: string, amount: number) => {
    if (!activeLedgerId) return;
    
    setBudgets(prev => {
      const existingIndex = prev.findIndex(b => b.ledgerId === activeLedgerId && b.categoryId === categoryId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], amount };
        return updated;
      } else {
        return [...prev, {
          id: crypto.randomUUID(),
          ledgerId: activeLedgerId,
          categoryId,
          amount,
          period: 'monthly',
          uid: 'demo'
        }];
      }
    });
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Wallet size={20} />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Pocket Ledger
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="hidden md:flex gap-2">
              <LogIn size={18} />
              Login
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar / Ledger Manager */}
          <aside className="lg:col-span-3 space-y-6">
            <LedgerManager 
              ledgers={ledgers}
              activeLedgerId={activeLedgerId}
              onSelect={setActiveLedgerId}
              onCreate={handleCreateLedger}
              onUpdate={handleUpdateLedger}
              onDelete={handleDeleteLedger}
            />
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-8">
            {activeLedger ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{activeLedger.name}</h2>
                    <p className="text-slate-500">Overview of your finances</p>
                  </div>
                  <div className="hidden md:flex bg-slate-100 p-1 rounded-xl">
                    <button 
                      onClick={() => setActiveTab('dashboard')}
                      className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'dashboard' ? "bg-white shadow-sm text-blue-600" : "text-slate-600 hover:text-slate-900")}
                    >
                      Dashboard
                    </button>
                    <button 
                      onClick={() => setActiveTab('transactions')}
                      className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'transactions' ? "bg-white shadow-sm text-blue-600" : "text-slate-600 hover:text-slate-900")}
                    >
                      Transactions
                    </button>
                    <button 
                      onClick={() => setActiveTab('charts')}
                      className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'charts' ? "bg-white shadow-sm text-blue-600" : "text-slate-600 hover:text-slate-900")}
                    >
                      Analytics
                    </button>
                    <button 
                      onClick={() => setActiveTab('budget')}
                      className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'budget' ? "bg-white shadow-sm text-blue-600" : "text-slate-600 hover:text-slate-900")}
                    >
                      Budget
                    </button>
                  </div>
                </div>

                <SummaryCards income={summary.income} expenses={summary.expenses} />

                {activeTab === 'dashboard' && (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <div className="space-y-8">
                      <TransactionForm activeLedgerId={activeLedgerId} onSubmit={handleAddTransaction} />
                      <BudgetSection 
                        budgets={budgets} 
                        transactions={filteredTransactions} 
                        activeLedgerId={activeLedgerId} 
                        onUpdateBudget={handleUpdateBudget} 
                      />
                    </div>
                    <TransactionList transactions={filteredTransactions.slice(0, 5)} onDelete={handleDeleteTransaction} />
                  </div>
                )}

                {activeTab === 'transactions' && (
                  <div className="space-y-8">
                    <TransactionForm activeLedgerId={activeLedgerId} onSubmit={handleAddTransaction} />
                    <TransactionList transactions={filteredTransactions} onDelete={handleDeleteTransaction} />
                  </div>
                )}

                {activeTab === 'charts' && (
                  <Charts transactions={filteredTransactions} />
                )}

                {activeTab === 'budget' && (
                  <BudgetSection 
                    budgets={budgets} 
                    transactions={filteredTransactions} 
                    activeLedgerId={activeLedgerId} 
                    onUpdateBudget={handleUpdateBudget} 
                  />
                )}
              </>
            ) : (
              <div className="glass-card p-12 text-center">
                <p className="text-slate-500">Please select or create a ledger to continue.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-50">
        <button onClick={() => setActiveTab('dashboard')} className={cn("flex flex-col items-center gap-1", activeTab === 'dashboard' ? "text-blue-600" : "text-slate-400")}>
          <LayoutDashboard size={20} />
          <span className="text-[10px] font-medium">Home</span>
        </button>
        <button onClick={() => setActiveTab('transactions')} className={cn("flex flex-col items-center gap-1", activeTab === 'transactions' ? "text-blue-600" : "text-slate-400")}>
          <List size={20} />
          <span className="text-[10px] font-medium">History</span>
        </button>
        <button onClick={() => setActiveTab('charts')} className={cn("flex flex-col items-center gap-1", activeTab === 'charts' ? "text-blue-600" : "text-slate-400")}>
          <BarChart3 size={20} />
          <span className="text-[10px] font-medium">Stats</span>
        </button>
        <button onClick={() => setActiveTab('budget')} className={cn("flex flex-col items-center gap-1", activeTab === 'budget' ? "text-blue-600" : "text-slate-400")}>
          <Target size={20} />
          <span className="text-[10px] font-medium">Budget</span>
        </button>
      </nav>
    </div>
  );
}
