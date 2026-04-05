import { Category, Tag, SystemSettings } from './types';

export const CATEGORIES: Category[] = [
  { 
    id: 'food', 
    name: '餐饮', 
    icon: '🍔', 
    color: '#FF6B6B',
    type: 'expense',
    isSystem: true,
    subCategories: [
      { id: 'breakfast', name: '早餐', icon: '🍞' },
      { id: 'lunch', name: '午餐', icon: '🍱' },
      { id: 'dinner', name: '晚餐', icon: '🍲' },
      { id: 'snacks', name: '点心', icon: '🍰' },
      { id: 'fruit', name: '水果', icon: '🍎' },
      { id: 'vegetables', name: '蔬菜', icon: '🥬' },
      { id: 'milktea', name: '奶茶', icon: '🧋' }
    ]
  },
  { 
    id: 'transport', 
    name: '交通', 
    icon: '🚗', 
    color: '#4D96FF',
    type: 'expense',
    isSystem: true,
    subCategories: [
      { id: 'bus', name: '公交', icon: '🚌' },
      { id: 'subway', name: '地铁', icon: '🚇' },
      { id: 'taxi', name: '打车', icon: '🚕' },
      { id: 'parking', name: '停车', icon: '🅿️' },
      { id: 'gas', name: '加油', icon: '⛽' },
      { id: 'maintenance', name: '保养', icon: '🔧' }
    ]
  },
  { 
    id: 'shopping', 
    name: '购物', 
    icon: '🛍️', 
    color: '#FFD93D', 
    type: 'expense', 
    isSystem: true,
    subCategories: [
      { id: 'clothes', name: '服饰', icon: '👕' },
      { id: 'daily', name: '日用', icon: '🧻' },
      { id: 'digital', name: '数码', icon: '💻' },
      { id: 'beauty', name: '美容', icon: '💄' },
      { id: 'books', name: '书籍', icon: '📚' }
    ]
  },
  { 
    id: 'entertainment', 
    name: '娱乐', 
    icon: '🎮', 
    color: '#6BCB77', 
    type: 'expense', 
    isSystem: true,
    subCategories: [
      { id: 'movie', name: '电影', icon: '🎬' },
      { id: 'game', name: '游戏', icon: '🕹️' },
      { id: 'sport', name: '运动', icon: '⚽' },
      { id: 'travel', name: '旅游', icon: '✈️' },
      { id: 'social', name: '社交', icon: '💬' }
    ]
  },
  { 
    id: 'health', 
    name: '医疗', 
    icon: '💊', 
    color: '#F473B9', 
    type: 'expense', 
    isSystem: true,
    subCategories: [
      { id: 'medicine', name: '药品', icon: '🧪' },
      { id: 'hospital', name: '挂号', icon: '🏥' },
      { id: 'checkup', name: '检查', icon: '📋' }
    ]
  },
  { 
    id: 'utilities', 
    name: '居家', 
    icon: '🏠', 
    color: '#47B5FF', 
    type: 'expense', 
    isSystem: true,
    subCategories: [
      { id: 'water', name: '水费', icon: '💧' },
      { id: 'electricity', name: '电费', icon: '⚡' },
      { id: 'gas_bill', name: '燃气', icon: '🔥' },
      { id: 'phone', name: '话费', icon: '📱' },
      { id: 'rent', name: '房租', icon: '🔑' }
    ]
  },
  { 
    id: 'salary', 
    name: '收入', 
    icon: '💰', 
    color: '#6BCB77', 
    type: 'income', 
    isSystem: true,
    subCategories: [
      { id: 'wage', name: '工资', icon: '💵' },
      { id: 'bonus', name: '奖金', icon: '🧧' },
      { id: 'investment', name: '理财', icon: '📈' },
      { id: 'part_time', name: '兼职', icon: '🚲' }
    ]
  },
  { 
    id: 'other', 
    name: '其他', 
    icon: '📦', 
    color: '#A2B5BB', 
    type: 'expense', 
    isSystem: true,
    subCategories: [
      { id: 'gift', name: '礼物', icon: '🎁' },
      { id: 'wedding', name: '礼金', icon: '🧧' },
      { id: 'donation', name: '捐赠', icon: '❤️' },
      { id: 'accident', name: '意外', icon: '⚠️' }
    ]
  },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 't1', name: '必要', color: '#EF4444' },
  { id: 't2', name: '冲动消费', color: '#8B5CF6' },
  { id: 't3', name: '人情', color: '#F59E0B' },
];

export const DEFAULT_SETTINGS: SystemSettings = {
  theme: 'light',
  fontSize: 'medium'
};
