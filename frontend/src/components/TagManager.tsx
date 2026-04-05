import React, { useState } from 'react';
import { Tag } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Plus, ChevronRight, X, Tag as TagIcon, Palette, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface TagManagerProps {
  tags: Tag[];
  onUpdateTags: (tags: Tag[]) => void;
  onBack: () => void;
}

const COLORS = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#14B8A6', // Teal
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#D946EF', // Fuchsia
  '#EC4899', // Pink
  '#64748B', // Slate
  '#334155'  // Dark Slate
];

export const TagManager: React.FC<TagManagerProps> = ({ tags, onUpdateTags, onBack }) => {
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddTag = () => {
    if (!newTagName.trim()) return;
    
    onUpdateTags([
      ...tags,
      { id: crypto.randomUUID(), name: newTagName.trim(), color: selectedColor }
    ]);
    setNewTagName('');
    setIsAdding(false);
    setSelectedColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
  };

  const handleDeleteTag = (id: string) => {
    onUpdateTags(tags.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronRight className="rotate-180" size={20} />
          </button>
          <h2 className="text-xl font-bold text-slate-900">标签设置</h2>
        </div>
        {!isAdding && (
          <Button size="sm" onClick={() => setIsAdding(true)} className="flex items-center gap-1 shadow-sm">
            <Plus size={16} /> 新建标签
          </Button>
        )}
      </div>

      {isAdding && (
        <div className="glass-card p-5 space-y-5 animate-in fade-in slide-in-from-top-4 border-2 border-orange-100 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Plus size={18} className="text-orange-500" />
              创建新标签
            </h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">标签名称</label>
              <Input 
                autoFocus
                placeholder="例如：旅游、人情、冲动消费..." 
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                className="bg-slate-50 border-slate-200 focus:bg-white"
              />
            </div>
            
            <div>
              <label className="text-xs font-medium text-slate-500 mb-2 flex items-center gap-1.5">
                <Palette size={14} /> 标签颜色
              </label>
              <div className="flex flex-wrap gap-2.5">
                {COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200",
                      selectedColor === color 
                        ? "scale-110 ring-2 ring-offset-2 ring-orange-500 shadow-md" 
                        : "hover:scale-110 hover:shadow-sm opacity-80 hover:opacity-100"
                    )}
                    style={{ backgroundColor: color }}
                  >
                    {selectedColor === color && <Check size={14} className="text-white drop-shadow-sm" />}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsAdding(false)}>取消</Button>
              <Button onClick={handleAddTag} disabled={!newTagName.trim()} className="min-w-[100px]">保存</Button>
            </div>
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <TagIcon size={18} className="text-amber-500" />
            <h3 className="font-semibold">已有标签 <span className="text-slate-400 font-normal text-sm ml-1">({tags.length})</span></h3>
          </div>
        </div>

        <div className="p-5">
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <div 
                  key={tag.id} 
                  className="flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full border transition-all hover:shadow-md group animate-in zoom-in duration-200"
                  style={{ 
                    backgroundColor: `${tag.color}15`, 
                    borderColor: `${tag.color}30`,
                    color: tag.color
                  }}
                >
                  <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: tag.color }} />
                  <span className="text-sm font-medium">{tag.name}</span>
                  <button 
                    onClick={() => handleDeleteTag(tag.id)}
                    className="p-1 rounded-full hover:bg-white/60 opacity-0 group-hover:opacity-100 transition-all ml-1"
                    title="删除标签"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                <TagIcon size={24} className="text-slate-300" />
              </div>
              <p className="text-slate-600 font-medium">暂无标签</p>
              <p className="text-sm text-slate-400 mt-1">添加标签可以帮助您更好地分类账单</p>
              {!isAdding && (
                <Button variant="secondary" size="sm" onClick={() => setIsAdding(true)} className="mt-4">
                  立即添加
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
