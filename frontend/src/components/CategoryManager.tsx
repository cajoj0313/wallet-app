import React, { useState, useMemo } from 'react';
import { Category, SubCategory } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Plus, Trash2, ChevronRight, X, Settings, GripVertical, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface CategoryManagerProps {
  categories: Category[];
  onUpdateCategories: (categories: Category[]) => void;
  onBack: () => void;
}

const EMOJIS = [
  '🍔', '🚗', '🛍️', '🎮', '💊', '⚡', '💰', '📦', '🏠', '✈️', '📱', '📚', '☕', '🎬', '👗', '🍼', '🍎', '🚌', '💻', '⚽',
  '🍱', '🍲', '🍰', '🍎', '🥬', '🧋', '🚇', '🚕', '🅿️', '⛽', '🔧', '👕', '🧻', '💄', '🕹️', '💬', '🧪', '🏥', '📋', '💧',
  '🔥', '🔑', '💵', '🧧', '📈', '🚲', '🎁', '❤️', '⚠️', '🧴', '🛁', '🧹', '🧺', '🪑', '🛌', '🧸', '🧶', '🧵', '🎨', '🎭'
];
const COLORS = ['#FF6B6B', '#4D96FF', '#FFD93D', '#6BCB77', '#F473B9', '#47B5FF', '#A2B5BB', '#8B5CF6', '#F59E0B', '#14B8A6'];

interface SortableCategoryItemProps {
  category: Category;
  onEditSubCategories: (category: Category) => void;
  onDelete: (id: string) => void;
}

const SortableCategoryItem: React.FC<SortableCategoryItemProps> = ({ category, onEditSubCategories, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn(
        "flex items-center justify-between p-3 bg-white border-b border-slate-100 last:border-0",
        isDragging && "shadow-lg border-[#FFD700] rounded-lg relative"
      )}
    >
      <div className="flex items-center gap-3">
        <button {...attributes} {...listeners} className="text-slate-400 hover:text-[#FFD700] cursor-grab active:cursor-grabbing p-1 touch-none">
          <GripVertical size={16} />
        </button>
        <div 
          className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm text-sm shrink-0"
          style={{ backgroundColor: category.color }}
        >
          {category.icon}
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-900">{category.name}</span>
            {category.isSystem && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#FFD700]/20 text-slate-700 border border-[#FFD700]/30 font-medium">内置</span>
            )}
          </div>
          <span className="text-[10px] text-slate-500">
            {category.subCategories?.length || 0} 个二级分类
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button 
          onClick={() => onEditSubCategories(category)}
          className="p-2 text-slate-400 hover:text-[#FFD700] hover:bg-[#FFD700]/10 rounded-full transition-colors"
          title="设置二级分类"
        >
          <Settings size={16} />
        </button>
        {!category.isSystem && (
          <button 
            onClick={() => onDelete(category.id)}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
            title="删除类别"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onUpdateCategories, onBack }) => {
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingSubCategoryId, setEditingSubCategoryId] = useState<string | null>(null);
  
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState(EMOJIS[0]);
  const [newCategoryColor, setNewCategoryColor] = useState(COLORS[0]);
  
  const [newSubCategoryName, setNewSubCategoryName] = useState('');
  const [newSubCategoryIcon, setNewSubCategoryIcon] = useState(EMOJIS[0]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredCategories = useMemo(() => {
    return categories.filter(c => c.type === activeTab || (!c.type && activeTab === 'expense'));
  }, [categories, activeTab]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const newIndex = categories.findIndex((c) => c.id === over.id);
      
      onUpdateCategories(arrayMove(categories, oldIndex, newIndex));
    }
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;

    const newCategory: Category = {
      id: crypto.randomUUID(),
      name: newCategoryName.trim(),
      icon: newCategoryIcon,
      color: newCategoryColor,
      type: activeTab,
      isSystem: false,
      subCategories: []
    };

    onUpdateCategories([...categories, newCategory]);
    setNewCategoryName('');
    setIsAddingCategory(false);
  };

  const handleDeleteCategory = (categoryId: string) => {
    onUpdateCategories(categories.filter(c => c.id !== categoryId));
  };

  const handleAddSubCategory = () => {
    if (!editingCategory || !newSubCategoryName.trim()) return;
    
    const updated = categories.map(c => {
      if (c.id === editingCategory.id) {
        const nextSubCategories = [...(c.subCategories || [])];
        if (editingSubCategoryId) {
          const subIndex = nextSubCategories.findIndex(sub => sub.id === editingSubCategoryId);
          if (subIndex >= 0) {
            nextSubCategories[subIndex] = {
              ...nextSubCategories[subIndex],
              name: newSubCategoryName.trim(),
              icon: newSubCategoryIcon,
            };
          }
        } else {
          nextSubCategories.push({
            id: crypto.randomUUID(),
            name: newSubCategoryName.trim(),
            icon: newSubCategoryIcon,
            isSystem: false,
          });
        }
        const updatedCategory = {
          ...c,
          subCategories: nextSubCategories
        };
        setEditingCategory(updatedCategory);
        return updatedCategory;
      }
      return c;
    });
    
    onUpdateCategories(updated);
    setNewSubCategoryName('');
    setNewSubCategoryIcon(EMOJIS[0]);
    setEditingSubCategoryId(null);
  };

  const handleDeleteSubCategory = (subId: string) => {
    if (!editingCategory) return;

    const updated = categories.map(c => {
      if (c.id === editingCategory.id) {
        const updatedCategory = {
          ...c,
          subCategories: c.subCategories?.filter(s => s.id !== subId)
        };
        setEditingCategory(updatedCategory);
        return updatedCategory;
      }
      return c;
    });
    onUpdateCategories(updated);
  };

  const handleEditSubCategory = (sub: SubCategory) => {
    if (sub.isSystem) return;
    setEditingSubCategoryId(sub.id);
    setNewSubCategoryName(sub.name);
    setNewSubCategoryIcon(sub.icon || EMOJIS[0]);
  };

  if (editingCategory) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setEditingCategory(null)} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronRight className="rotate-180" size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm text-sm shrink-0"
              style={{ backgroundColor: editingCategory.color }}
            >
              {editingCategory.icon}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{editingCategory.name} - 二级分类</h2>
          </div>
        </div>

        <div className="glass-card p-5 space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Input 
                placeholder="名称 (4字以内)..." 
                value={newSubCategoryName}
                onChange={(e) => {
                  if (e.target.value.length <= 4) {
                    setNewSubCategoryName(e.target.value);
                  }
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubCategory()}
                className="bg-slate-50 border-slate-200 focus:bg-white text-black"
              />
              <Button onClick={handleAddSubCategory} className="shrink-0 gap-2 bg-[#FFD700] text-black hover:bg-[#E6C200]">
                {editingSubCategoryId ? '保存' : <Plus size={18} />}
              </Button>
            </div>
            
            <div>
              <label className="text-xs font-medium text-slate-500 mb-2 block">选择图标</label>
              <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-32 overflow-y-auto">
                {EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setNewSubCategoryIcon(emoji)}
                    className={cn(
                      "w-8 h-8 flex items-center justify-center text-lg rounded-lg transition-all",
                      newSubCategoryIcon === emoji ? "bg-white shadow-sm ring-1 ring-[#FFD700] scale-110" : "hover:bg-white/50 hover:scale-110"
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {editingCategory.subCategories && editingCategory.subCategories.length > 0 ? (
              editingCategory.subCategories.map(sub => (
                <div key={sub.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 group">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{sub.icon || '🔹'}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">{sub.name}</span>
                      {sub.isSystem && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#FFD700]/20 text-slate-700 border border-[#FFD700]/30 font-medium">内置</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {!sub.isSystem && (
                      <button
                        onClick={() => handleEditSubCategory(sub)}
                        className="p-1.5 text-slate-400 hover:text-[#FFD700] hover:bg-[#FFD700]/10 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                        title="编辑二级分类"
                      >
                        <Settings size={16} />
                      </button>
                    )}
                    {!sub.isSystem && (
                      <button 
                        onClick={() => handleDeleteSubCategory(sub.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm">
                暂无二级分类，请在上方添加
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronRight className="rotate-180" size={20} />
          </button>
          <h2 className="text-xl font-bold text-slate-900">类别设置</h2>
        </div>
        {!isAddingCategory && (
          <Button size="sm" onClick={() => setIsAddingCategory(true)} className="flex items-center gap-1 shadow-sm">
            <Plus size={16} /> 新建类别
          </Button>
        )}
      </div>

      <div className="flex p-1 bg-slate-100 rounded-xl">
        <button
          className={cn(
            "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
            activeTab === 'expense' ? "bg-white text-black shadow-sm" : "text-slate-500 hover:text-black"
          )}
          onClick={() => setActiveTab('expense')}
        >
          支出分类
        </button>
        <button
          className={cn(
            "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
            activeTab === 'income' ? "bg-white text-black shadow-sm" : "text-slate-500 hover:text-black"
          )}
          onClick={() => setActiveTab('income')}
        >
          收入分类
        </button>
      </div>

      {isAddingCategory && (
        <div className="glass-card p-5 space-y-5 animate-in fade-in slide-in-from-top-4 border-2 border-[#FFD700]/30 shadow-lg bg-white">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-black flex items-center gap-2">
              <Plus size={18} className="text-[#FFD700]" />
              创建新{activeTab === 'expense' ? '支出' : '收入'}类别
            </h3>
            <button onClick={() => setIsAddingCategory(false)} className="text-slate-400 hover:text-black p-1 rounded-full hover:bg-slate-100 transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">类别名称</label>
              <Input 
                autoFocus
                placeholder="例如：餐饮、交通..." 
                value={newCategoryName}
                onChange={(e) => {
                  if (e.target.value.length <= 4) {
                    setNewCategoryName(e.target.value);
                  }
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                className="bg-slate-50 border-slate-200 focus:bg-white text-black"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500 mb-2 block">选择图标</label>
              <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 max-h-32 overflow-y-auto">
                {EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setNewCategoryIcon(emoji)}
                    className={cn(
                      "w-8 h-8 flex items-center justify-center text-lg rounded-lg transition-all",
                      newCategoryIcon === emoji ? "bg-white shadow-sm ring-1 ring-[#FFD700] scale-110" : "hover:bg-white/50 hover:scale-110"
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="text-xs font-medium text-slate-500 mb-2 block">选择颜色</label>
              <div className="flex flex-wrap gap-2.5">
                {COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setNewCategoryColor(color)}
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200",
                      newCategoryColor === color 
                        ? "scale-110 ring-2 ring-offset-2 ring-[#FFD700] shadow-md" 
                        : "hover:scale-110 hover:shadow-sm opacity-80 hover:opacity-100"
                    )}
                    style={{ backgroundColor: color }}
                  >
                    {newCategoryColor === color && <Check size={12} className="text-white drop-shadow-sm" />}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsAddingCategory(false)} className="text-slate-500 hover:text-black">取消</Button>
              <Button onClick={handleAddCategory} disabled={!newCategoryName.trim()} className="min-w-[100px] bg-[#FFD700] text-black hover:bg-[#E6C200]">保存</Button>
            </div>
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={filteredCategories.map(c => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="divide-y divide-slate-100">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <SortableCategoryItem 
                    key={category.id} 
                    category={category} 
                    onEditSubCategories={setEditingCategory}
                    onDelete={handleDeleteCategory}
                  />
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-sm">
                  暂无{activeTab === 'expense' ? '支出' : '收入'}类别
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};
