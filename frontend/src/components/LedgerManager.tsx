import React, { useState } from 'react';
import { Ledger } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Book, ChevronRight, Palette, Plus, ScanLine, Settings2, Trash2, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface LedgerManagerProps {
  ledgers: Ledger[];
  activeLedgerId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string, color: string) => void;
  onUpdate: (id: string, name: string, color: string) => void;
  onDelete: (id: string) => void;
  onScan?: () => void;
  onBack: () => void;
}

const LEDGER_COLORS = ['#f59e0b', '#fbbf24', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export const LedgerManager: React.FC<LedgerManagerProps> = ({
  ledgers,
  activeLedgerId,
  onSelect,
  onCreate,
  onUpdate,
  onDelete,
  onScan,
  onBack,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LEDGER_COLORS[0]);

  const activeLedger = ledgers.find(l => l.id === activeLedgerId);

  const handleCreate = () => {
    if (!newName.trim()) return;
    onCreate(newName, newColor);
    setNewName('');
    setIsAdding(false);
  };

  const handleUpdate = (id: string) => {
    if (!newName.trim()) return;
    onUpdate(id, newName, newColor);
    setEditingId(null);
    setNewName('');
  };

  const startEditing = (ledger: Ledger) => {
    setEditingId(ledger.id);
    setNewName(ledger.name);
    setNewColor(ledger.color);
    setIsAdding(false);
  };

  const resetEditor = () => {
    setIsAdding(false);
    setEditingId(null);
    setNewName('');
    setNewColor(LEDGER_COLORS[0]);
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={onBack} className="rounded-full p-2 -ml-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="text-xl font-bold text-slate-900">账本管理</h2>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-orange-50 p-2.5 text-orange-500">
                <Book className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">当前账本</p>
                {activeLedger && <p className="text-xs text-slate-500">点击列表可切换默认账本</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onScan && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onScan} 
                  className="h-9 w-9 rounded-full p-0 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                  title="智能识别小票"
                >
                  <ScanLine size={18} />
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => { resetEditor(); setIsAdding(true); }} className="h-9 w-9 rounded-full p-0" title="新建账本">
                <Plus size={18} />
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2 p-3">
          {ledgers.map((ledger) => {
            const isActive = ledger.id === activeLedgerId;
            return (
              <div
                key={ledger.id}
                className={cn(
                  'rounded-2xl border px-4 py-4 transition-all',
                  isActive ? 'border-orange-200 bg-orange-50/70 shadow-sm' : 'border-transparent bg-white hover:bg-slate-50'
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelect(ledger.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: ledger.color }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-base font-semibold text-slate-900">{ledger.name}</span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {isActive ? '当前使用中' : '点击切换到这个账本'}
                      </span>
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => startEditing(ledger)}
                      className="h-9 w-9 rounded-full p-0"
                    >
                      <Settings2 size={16} />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onDelete(ledger.id)}
                      className="h-9 w-9 rounded-full p-0 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(isAdding || editingId) && (
        <div className="glass-card animate-in space-y-4 p-6 fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-50 p-2.5 text-amber-500">
                <Palette size={18} />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{editingId ? '编辑账本' : '新建账本'}</h3>
            </div>
            <button onClick={resetEditor} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>
          
          <div className="space-y-3">
            <Input 
              placeholder="账本名称 (如：个人)" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
            
            <div className="flex flex-wrap gap-2">
              {LEDGER_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-6 h-6 rounded-full transition-transform hover:scale-110",
                    newColor === color && "ring-2 ring-slate-400 ring-offset-2 scale-110"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewColor(color)}
                />
              ))}
            </div>

            <Button 
              className="w-full" 
              onClick={() => editingId ? handleUpdate(editingId) : handleCreate()}
            >
              {editingId ? '更新账本' : '创建账本'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
