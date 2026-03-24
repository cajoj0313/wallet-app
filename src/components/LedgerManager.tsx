import React, { useState } from 'react';
import { Ledger } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Book, Plus, Settings2, Trash2, Check, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface LedgerManagerProps {
  ledgers: Ledger[];
  activeLedgerId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string, color: string) => void;
  onUpdate: (id: string, name: string, color: string) => void;
  onDelete: (id: string) => void;
}

const LEDGER_COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

export const LedgerManager: React.FC<LedgerManagerProps> = ({
  ledgers,
  activeLedgerId,
  onSelect,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LEDGER_COLORS[0]);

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
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Book className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold">Ledgers</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setIsAdding(true)} className="h-8 w-8 p-0 rounded-full">
          <Plus size={18} />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {ledgers.map((ledger) => (
          <div
            key={ledger.id}
            className={cn(
              "group relative flex items-center gap-2 px-4 py-2 rounded-xl border transition-all cursor-pointer",
              activeLedgerId === ledger.id
                ? "bg-white border-blue-500 shadow-sm ring-1 ring-blue-500"
                : "bg-slate-50 border-slate-200 hover:border-slate-300"
            )}
            onClick={() => onSelect(ledger.id)}
          >
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: ledger.color }} 
            />
            <span className="font-medium text-sm text-slate-700">{ledger.name}</span>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
              <button 
                onClick={(e) => { e.stopPropagation(); startEditing(ledger); }}
                className="p-1 hover:text-blue-600 text-slate-400"
              >
                <Settings2 size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(ledger.id); }}
                className="p-1 hover:text-red-600 text-slate-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {(isAdding || editingId) && (
        <div className="glass-card p-4 space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{editingId ? 'Edit Ledger' : 'New Ledger'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>
          
          <div className="space-y-3">
            <Input 
              placeholder="Ledger Name (e.g. Personal)" 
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
              {editingId ? 'Update Ledger' : 'Create Ledger'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
