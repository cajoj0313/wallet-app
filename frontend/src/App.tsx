import React, {useEffect, useMemo, useState} from 'react';
import {format, isSameMonth, parseISO} from 'date-fns';
import {
  BarChart3,
  Book,
  Grid,
  LayoutDashboard,
  List,
  LogIn,
  Plus,
  Settings,
  Tag as TagIcon,
  User,
  Wallet,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {TransactionForm} from './components/TransactionForm';
import {TransactionList} from './components/TransactionList';
import {Charts} from './components/Charts';
import {LedgerManager} from './components/LedgerManager';
import {BudgetSection} from './components/BudgetSection';
import {CategoryManager} from './components/CategoryManager';
import {TagManager} from './components/TagManager';
import {SystemSettingsPanel} from './components/SystemSettingsPanel';
import {MonthPicker} from './components/DatePicker';
import {SummaryCards} from './components/SummaryCards';
import {SummaryDetail} from './components/SummaryDetail';
import {Button} from './components/ui/Button';
import {Input} from './components/ui/Input';
import {cn} from './lib/utils';
import {Budget, Category, Ledger, SystemSettings, Tag, Transaction} from './types';

type ActiveTab = 'dashboard' | 'transactions' | 'charts' | 'budget' | 'profile';
type ProfileView = 'main' | 'ledger' | 'categories' | 'tags' | 'settings';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface AuthState {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userInfo: {
    id: number;
    username: string;
    nickname: string;
  };
}

interface PersistedAuthState extends AuthState {
  storedAt: number;
}

interface CategoryNode {
  id: number;
  name: string;
  icon?: string;
  color?: string;
  type?: 'income' | 'expense';
  isSystem?: number;
  sortOrder?: number;
  children?: CategoryNode[];
}

interface TransactionRow {
  id: number;
  ledgerId: number;
  type: 'income' | 'expense';
  amount: number;
  categoryId: number;
  categoryName: string;
  subCategoryId?: number | null;
  subCategoryName?: string | null;
  note?: string;
  transactionDate: string;
  tagIds?: number[];
  tags?: Array<{id: number; name: string; color?: string}>;
}

interface BudgetRow {
  id: number;
  ledgerId: number;
  categoryId: number;
  categoryName: string;
  amount: number;
  periodType: string;
  periodValue: string;
}

const AUTH_STORAGE_KEY = 'my-pocket-web-auth';
const DEFAULT_SETTINGS: SystemSettings = {
  theme: 'light',
  fontSize: 'medium',
};

function formatDateTime(date: Date) {
  return format(date, 'yyyy-MM-dd HH:mm:ss');
}

function parseAuthStorage() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedAuthState>;
    const hasRequiredFields =
      typeof parsed.accessToken === 'string' &&
      typeof parsed.refreshToken === 'string' &&
      typeof parsed.expiresIn === 'number' &&
      parsed.userInfo &&
      typeof parsed.userInfo.id === 'number' &&
      typeof parsed.userInfo.username === 'string' &&
      typeof parsed.userInfo.nickname === 'string';

    if (!hasRequiredFields || typeof parsed.storedAt !== 'number') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    if (Date.now() >= parsed.storedAt + parsed.expiresIn * 1000) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    const {storedAt: _storedAt, ...authState} = parsed as PersistedAuthState;
    return authState;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function applySettings(settings: SystemSettings) {
  const html = document.documentElement;
  if (settings.fontSize === 'small') html.style.fontSize = '14px';
  else if (settings.fontSize === 'large') html.style.fontSize = '18px';
  else html.style.fontSize = '16px';

  if (settings.theme === 'dark') html.classList.add('dark');
  else html.classList.remove('dark');
}

function mapLedger(input: {id: number; name: string; description?: string; color?: string}): Ledger {
  return {
    id: String(input.id),
    name: input.name,
    description: input.description,
    color: input.color || '#f59e0b',
    uid: 'demo',
    createdAt: new Date().toISOString(),
  };
}

function mapCategory(node: CategoryNode): Category {
  return {
    id: String(node.id),
    name: node.name,
    icon: node.icon || '📦',
    color: node.color || '#A2B5BB',
    type: node.type || 'expense',
    isSystem: node.isSystem === 1,
    subCategories: (node.children || []).map((child) => ({
      id: String(child.id),
      name: child.name,
      icon: child.icon || '🔹',
      isSystem: child.isSystem === 1,
    })),
  };
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: String(row.id),
    amount: Number(row.amount),
    type: row.type,
    category: String(row.categoryId),
    subCategory: row.subCategoryId ? String(row.subCategoryId) : undefined,
    tags: (row.tagIds || []).map(String),
    ledgerId: String(row.ledgerId),
    date: row.transactionDate,
    note: row.note || '',
    uid: 'demo',
  };
}

function mapBudget(row: BudgetRow): Budget {
  return {
    id: String(row.id),
    ledgerId: String(row.ledgerId),
    categoryId: String(row.categoryId),
    amount: Number(row.amount),
    period: 'monthly',
    uid: 'demo',
  };
}

function flattenCategoryIds(categories: Category[]) {
  return categories.flatMap((category) => [category.id, ...(category.subCategories || []).map((item) => item.id)]);
}

export default function App() {
  const [auth, setAuth] = useState<AuthState | null>(() => parseAuthStorage());
  const [loginForm, setLoginForm] = useState({username: 'demo', password: '123456'});
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [activeLedgerId, setActiveLedgerId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [profileView, setProfileView] = useState<ProfileView>('main');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [dashboardMonth, setDashboardMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [summaryDetailType, setSummaryDetailType] = useState<'income' | 'expense' | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activeLedger = useMemo(
    () => ledgers.find((ledger) => ledger.id === activeLedgerId) || null,
    [ledgers, activeLedgerId],
  );

  const filteredTransactions = useMemo(
    () => transactions.filter((item) => item.ledgerId === activeLedgerId),
    [transactions, activeLedgerId],
  );

  const dashboardMonthTransactions = useMemo(() => {
    const [year, month] = dashboardMonth.split('-').map(Number);
    const target = new Date(year, month - 1, 1);
    return filteredTransactions.filter((item) => isSameMonth(new Date(item.date), target));
  }, [dashboardMonth, filteredTransactions]);

  const summary = useMemo(
    () =>
      filteredTransactions.reduce(
        (acc, item) => {
          if (item.type === 'income') acc.income += item.amount;
          else acc.expenses += item.amount;
          return acc;
        },
        {income: 0, expenses: 0},
      ),
    [filteredTransactions],
  );

  const dashboardSummary = useMemo(
    () =>
      dashboardMonthTransactions.reduce(
        (acc, item) => {
          if (item.type === 'income') acc.income += item.amount;
          else acc.expenses += item.amount;
          return acc;
        },
        {income: 0, expenses: 0},
      ),
    [dashboardMonthTransactions],
  );

  useEffect(() => {
    applySettings(settings);
  }, [settings]);

  useEffect(() => {
    if (auth) {
      const persistedAuth: PersistedAuthState = {
        ...auth,
        storedAt: Date.now(),
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(persistedAuth));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [auth]);

  async function apiRequest<T>(path: string, init: RequestInit = {}, allowRefresh = true): Promise<T> {
    const headers = new Headers(init.headers || {});
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (auth?.accessToken) {
      headers.set('Authorization', `Bearer ${auth.accessToken}`);
    }

    const response = await fetch(path, {...init, headers});
    const body = (await response.json()) as ApiResponse<T>;

    if (response.status === 401 && allowRefresh && auth?.refreshToken) {
      const refreshResponse = await fetch('/api/v1/auth/refresh', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({refreshToken: auth.refreshToken}),
      });
      const refreshBody = (await refreshResponse.json()) as ApiResponse<AuthState>;
      if (refreshResponse.ok && refreshBody.code === 200) {
        setAuth(refreshBody.data);
        return apiRequest(path, init, false);
      }
      setAuth(null);
      throw new Error(refreshBody.message || '登录状态已失效，请重新登录');
    }

    if (!response.ok || body.code !== 200) {
      throw new Error(body.message || '请求失败');
    }

    return body.data;
  }

  async function loadAppData(preferredLedgerId?: string | null) {
    const [ledgerRows, expenseRows, incomeRows, tagRows] = await Promise.all([
      apiRequest<Array<{id: number; name: string; description?: string; color?: string; isDefault: number}>>('/api/v1/ledgers'),
      apiRequest<CategoryNode[]>('/api/v1/categories?type=expense'),
      apiRequest<CategoryNode[]>('/api/v1/categories?type=income'),
      apiRequest<Array<{id: number; name: string; color?: string}>>('/api/v1/tags'),
    ]);

    const nextLedgers = ledgerRows.map(mapLedger);
    const nextCategories = [...expenseRows, ...incomeRows].map(mapCategory);
    const nextTags = tagRows.map((item) => ({id: String(item.id), name: item.name, color: item.color || '#8B5CF6'}));

    const ledgerId = preferredLedgerId ?? activeLedgerId ?? nextLedgers[0]?.id ?? null;
    setLedgers(nextLedgers);
    setCategories(nextCategories);
    setTags(nextTags);
    setActiveLedgerId(ledgerId);

    if (!ledgerId) {
      setTransactions([]);
      setBudgets([]);
      return;
    }

    const [transactionPage, budgetRows] = await Promise.all([
      apiRequest<{list: TransactionRow[]}>(
        `/api/v1/transactions?ledgerId=${ledgerId}&pageNo=1&pageSize=500`,
      ),
      apiRequest<BudgetRow[]>(
        `/api/v1/budgets?ledgerId=${ledgerId}&periodType=month&periodValue=${dashboardMonth}`,
      ),
    ]);

    setTransactions(transactionPage.list.map(mapTransaction));
    setBudgets(budgetRows.map(mapBudget));
  }

  useEffect(() => {
    if (!auth) {
      return;
    }
    setIsBootstrapping(true);
    setError('');
    loadAppData().catch((requestError) => {
      setError(requestError instanceof Error ? requestError.message : '数据加载失败');
    }).finally(() => setIsBootstrapping(false));
  }, [auth]);

  useEffect(() => {
    if (!auth || !activeLedgerId) {
      return;
    }
    setError('');
    loadAppData(activeLedgerId).catch((requestError) => {
      setError(requestError instanceof Error ? requestError.message : '数据加载失败');
    });
  }, [dashboardMonth, activeLedgerId]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const nextAuth = await apiRequest<AuthState>(
        '/api/v1/auth/login',
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(loginForm),
        },
        false,
      );
      setAuth(nextAuth);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '登录失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    if (!auth) return;
    try {
      await apiRequest(
        '/api/v1/auth/logout',
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({refreshToken: auth.refreshToken}),
        },
        false,
      );
    } catch {
      // Ignore logout errors on client.
    }
    setAuth(null);
    setLedgers([]);
    setTransactions([]);
    setBudgets([]);
    setCategories([]);
    setTags([]);
    setActiveLedgerId(null);
    setProfileView('main');
    setActiveTab('dashboard');
    setError('');
  }

  async function handleAddTransaction(payload: Partial<Transaction>) {
    if (!activeLedgerId) return;
    setIsSubmitting(true);
    setError('');
    try {
      const requestBody = {
        ledgerId: Number(activeLedgerId),
        type: payload.type,
        amount: payload.amount,
        categoryId: Number(payload.category),
        subCategoryId: payload.subCategory ? Number(payload.subCategory) : undefined,
        note: payload.note || '',
        transactionDate: formatDateTime(payload.date instanceof Date ? payload.date : new Date(payload.date || new Date())),
        tagIds: payload.tags?.map(Number) || [],
      };
      if (payload.id) {
        await apiRequest(`/api/v1/transactions/${payload.id}`, {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(requestBody),
        });
      } else {
        await apiRequest('/api/v1/transactions', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(requestBody),
        });
      }
      await loadAppData(activeLedgerId);
      setIsTransactionModalOpen(false);
      setEditingTransaction(undefined);
      setActiveTab('transactions');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '保存账单失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditTransaction(transaction: Transaction) {
    setEditingTransaction(transaction);
    setIsTransactionModalOpen(true);
  }

  async function handleDeleteTransaction(id: string) {
    if (!window.confirm('确定删除这条账单吗？')) {
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await apiRequest(`/api/v1/transactions/${id}`, {method: 'DELETE'});
      await loadAppData(activeLedgerId);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '删除账单失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateLedger(name: string, color: string) {
    setIsSubmitting(true);
    setError('');
    try {
      const created = await apiRequest<{id: number}>('/api/v1/ledgers', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, color}),
      });
      await loadAppData(String(created.id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '创建账本失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateLedger(id: string, name: string, color: string) {
    setIsSubmitting(true);
    setError('');
    try {
      await apiRequest(`/api/v1/ledgers/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, color}),
      });
      await loadAppData(activeLedgerId);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新账本失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteLedger(id: string) {
    if (!window.confirm('确定删除当前账本吗？')) {
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await apiRequest(`/api/v1/ledgers/${id}`, {method: 'DELETE'});
      const fallback = ledgers.find((item) => item.id !== id)?.id ?? null;
      await loadAppData(fallback);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '删除账本失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateBudget(categoryId: string, amount: number) {
    if (!activeLedgerId) return;
    setIsSubmitting(true);
    setError('');
    try {
      const existing = budgets.find((item) => item.ledgerId === activeLedgerId && item.categoryId === categoryId);
      if (existing) {
        await apiRequest(`/api/v1/budgets/${existing.id}`, {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({amount}),
        });
      } else {
        await apiRequest('/api/v1/budgets', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            ledgerId: Number(activeLedgerId),
            categoryId: Number(categoryId),
            periodType: 'month',
            periodValue: dashboardMonth,
            amount,
          }),
        });
      }
      await loadAppData(activeLedgerId);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新预算失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateCategories(nextCategories: Category[]) {
    setIsSubmitting(true);
    setError('');
    try {
      const currentIds = new Set(flattenCategoryIds(categories));
      const nextIds = new Set(flattenCategoryIds(nextCategories));
      const addedTopLevel = nextCategories.find((item) => !currentIds.has(item.id));
      const removedTopLevel = categories.find((item) => !nextIds.has(item.id));
      const addedSubCategory = nextCategories
        .flatMap((item) => (item.subCategories || []).map((sub) => ({parent: item, sub})))
        .find(({sub}) => !currentIds.has(sub.id));
      const removedSubCategory = categories
        .flatMap((item) => (item.subCategories || []).map((sub) => ({parent: item, sub})))
        .find(({sub}) => !nextIds.has(sub.id));
      const updatedSubCategory = nextCategories
        .flatMap((item) => (item.subCategories || []).map((sub) => ({parent: item, sub})))
        .find(({sub}) => {
          const previous = categories
            .flatMap((item) => item.subCategories || [])
            .find((current) => current.id === sub.id);
          return previous && !sub.isSystem && (previous.name !== sub.name || previous.icon !== sub.icon);
        });

      if (addedTopLevel) {
        await apiRequest('/api/v1/categories', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            parentId: 0,
            name: addedTopLevel.name,
            icon: addedTopLevel.icon,
            color: addedTopLevel.color,
            type: addedTopLevel.type || 'expense',
          }),
        });
      } else if (removedTopLevel) {
        await apiRequest(`/api/v1/categories/${removedTopLevel.id}`, {method: 'DELETE'});
      } else if (addedSubCategory) {
        await apiRequest('/api/v1/categories', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            parentId: Number(addedSubCategory.parent.id),
            name: addedSubCategory.sub.name,
            icon: addedSubCategory.sub.icon,
            color: addedSubCategory.parent.color,
            type: addedSubCategory.parent.type || 'expense',
          }),
        });
      } else if (removedSubCategory) {
        await apiRequest(`/api/v1/categories/${removedSubCategory.sub.id}`, {method: 'DELETE'});
      } else if (updatedSubCategory) {
        await apiRequest(`/api/v1/categories/${updatedSubCategory.sub.id}`, {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            parentId: Number(updatedSubCategory.parent.id),
            name: updatedSubCategory.sub.name,
            icon: updatedSubCategory.sub.icon,
            color: updatedSubCategory.parent.color,
            type: updatedSubCategory.parent.type || 'expense',
          }),
        });
      } else if (categories.map((item) => item.id).join(',') !== nextCategories.map((item) => item.id).join(',')) {
        await apiRequest('/api/v1/categories/sort', {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            items: nextCategories.map((item, index) => ({
              id: Number(item.id),
              sortOrder: index + 1,
            })),
          }),
        });
      }

      await loadAppData(activeLedgerId);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新分类失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateTags(nextTags: Tag[]) {
    setIsSubmitting(true);
    setError('');
    try {
      const currentIds = new Set(tags.map((item) => item.id));
      const nextIds = new Set(nextTags.map((item) => item.id));
      const added = nextTags.find((item) => !currentIds.has(item.id));
      const removed = tags.find((item) => !nextIds.has(item.id));
      if (added) {
        await apiRequest('/api/v1/tags', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({name: added.name, color: added.color}),
        });
      } else if (removed) {
        await apiRequest(`/api/v1/tags/${removed.id}`, {method: 'DELETE'});
      }
      await loadAppData(activeLedgerId);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新标签失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  const navItems: Array<{key: ActiveTab; label: string; icon: React.ReactNode}> = [
    {key: 'dashboard', label: '首页', icon: <Grid size={18} />},
    {key: 'transactions', label: '明细', icon: <List size={18} />},
    {key: 'charts', label: '统计', icon: <BarChart3 size={18} />},
    {key: 'profile', label: '我的', icon: <User size={18} />},
  ];

  const leftNavItems = navItems.slice(0, 2);
  const rightNavItems = navItems.slice(2);

  if (!auth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 px-4 py-10">
        <div className="mx-auto max-w-md">
          <div className="glass-card overflow-hidden border-none shadow-xl">
            <div className="bg-gradient-to-br from-amber-400 via-orange-500 to-orange-600 px-8 py-10 text-white">
              <div className="mb-3 flex items-center gap-3">
                <div className="rounded-2xl bg-white/20 p-3">
                  <Wallet size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/70">My Pocket</p>
                  <h1 className="text-3xl font-black">登录账本</h1>
                </div>
              </div>
              <p className="text-sm text-white/80">保留现有前端样式，只把数据来源切到 Spring Boot + MySQL。</p>
            </div>

            <form className="space-y-5 p-8" onSubmit={handleLogin}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600">用户名</label>
                <Input
                  value={loginForm.username}
                  onChange={(event) => setLoginForm((current) => ({...current, username: event.target.value}))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600">密码</label>
                <Input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm((current) => ({...current, password: event.target.value}))}
                />
              </div>
              {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div> : null}
              <Button className="w-full gap-2" type="submit" disabled={isSubmitting}>
                <LogIn size={16} />
                {isSubmitting ? '登录中...' : '登录'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4">

        {error ? <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div> : null}

        {isBootstrapping ? (
          <div className="glass-card flex min-h-[320px] items-center justify-center text-slate-500">数据加载中...</div>
        ) : (
          <div className="flex-1">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <SummaryCards
                  income={dashboardSummary.income}
                  expenses={dashboardSummary.expenses}
                  budgets={budgets}
                  transactions={dashboardMonthTransactions}
                  activeLedgerId={activeLedgerId}
                  month={dashboardMonth}
                  onOpenMonthPicker={() => setIsMonthPickerOpen(true)}
                  onViewDetail={setSummaryDetailType}
                  onViewBudget={() => setActiveTab('budget')}
                />

                <TransactionList
                  transactions={dashboardMonthTransactions.slice(0, 20)}
                  categories={categories}
                  tags={tags}
                  onDelete={handleDeleteTransaction}
                  onEdit={handleEditTransaction}
                />
              </div>
            )}

            {activeTab === 'transactions' && (
              <TransactionList
                transactions={filteredTransactions}
                categories={categories}
                tags={tags}
                onDelete={handleDeleteTransaction}
                onEdit={handleEditTransaction}
                showFilter
              />
            )}

            {activeTab === 'charts' && <Charts transactions={filteredTransactions} categories={categories} />}

            {activeTab === 'budget' && activeLedgerId && (
              <BudgetSection
                budgets={budgets}
                transactions={filteredTransactions}
                activeLedgerId={activeLedgerId}
                categories={categories}
                selectedMonth={dashboardMonth}
                onUpdateBudget={handleUpdateBudget}
              />
            )}

            {activeTab === 'profile' && (
              <div className="space-y-6">
                {profileView === 'main' && (
                  <div className="space-y-5">
                    <div className="glass-card p-7">
                      <div className="mb-5 flex items-center gap-4">
                        <div className="rounded-3xl bg-amber-100 p-3.5 text-amber-600">
                          <User size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-500">{auth.userInfo.username}</p>
                          <p className="text-lg font-bold text-slate-900">{auth.userInfo.nickname}</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-500">当前 Web 页面已直接使用后端接口，不再读取浏览器本地账本数据。</p>
                    </div>

                    <div className="glass-card overflow-hidden">
                      <div className="border-b border-slate-100 px-6 py-4">
                        <p className="text-sm font-semibold text-slate-900">常用功能</p>
                      </div>
                      <div className="p-3">
                        {[
                          {key: 'budget', label: '预算设置', icon: <Wallet size={18} />},
                          {key: 'ledger', label: '账本管理', icon: <Book size={18} />},
                        ].map((item) => (
                          <button
                            key={item.key}
                            onClick={() => {
                              if (item.key === 'budget') {
                                setActiveTab('budget');
                                return;
                              }
                              setProfileView(item.key as ProfileView);
                            }}
                            className="flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left transition-colors hover:bg-slate-50"
                          >
                            <span className="flex items-center gap-3 font-medium text-slate-900">
                              <span className="rounded-2xl bg-amber-50 p-2 text-amber-500">{item.icon}</span>
                              {item.label}
                            </span>
                            <span className="text-slate-300">›</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card overflow-hidden">
                      <div className="border-b border-slate-100 px-6 py-4">
                        <p className="text-sm font-semibold text-slate-900">分类与标签</p>
                      </div>
                      <div className="p-3">
                        {[
                          {key: 'categories', label: '类别设置', icon: <Grid size={18} />},
                          {key: 'tags', label: '标签设置', icon: <TagIcon size={18} />},
                        ].map((item) => (
                          <button
                            key={item.key}
                            onClick={() => setProfileView(item.key as ProfileView)}
                            className="flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left transition-colors hover:bg-slate-50"
                          >
                            <span className="flex items-center gap-3 font-medium text-slate-900">
                              <span className="rounded-2xl bg-amber-50 p-2 text-amber-500">{item.icon}</span>
                              {item.label}
                            </span>
                            <span className="text-slate-300">›</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card overflow-hidden">
                      <div className="border-b border-slate-100 px-6 py-4">
                        <p className="text-sm font-semibold text-slate-900">系统</p>
                      </div>
                      <div className="p-3">
                        <button
                          onClick={() => setProfileView('settings')}
                          className="flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left transition-colors hover:bg-slate-50"
                        >
                          <span className="flex items-center gap-3 font-medium text-slate-900">
                            <span className="rounded-2xl bg-amber-50 p-2 text-amber-500">
                              <Settings size={18} />
                            </span>
                            系统设置
                          </span>
                          <span className="text-slate-300">›</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {profileView === 'ledger' && (
                  <LedgerManager
                    ledgers={ledgers}
                    activeLedgerId={activeLedgerId}
                    onSelect={setActiveLedgerId}
                    onCreate={handleCreateLedger}
                    onUpdate={handleUpdateLedger}
                    onDelete={handleDeleteLedger}
                    onBack={() => setProfileView('main')}
                  />
                )}

                {profileView === 'categories' && (
                  <CategoryManager
                    categories={categories}
                    onUpdateCategories={handleUpdateCategories}
                    onBack={() => setProfileView('main')}
                  />
                )}

                {profileView === 'tags' && (
                  <TagManager
                    tags={tags}
                    onUpdateTags={handleUpdateTags}
                    onBack={() => setProfileView('main')}
                  />
                )}

                {profileView === 'settings' && (
                  <SystemSettingsPanel
                    settings={settings}
                    onUpdateSettings={setSettings}
                    onBack={() => setProfileView('main')}
                    onLogout={handleLogout}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isTransactionModalOpen && (
          <TransactionForm
            activeLedgerId={activeLedgerId}
            categories={categories}
            tags={tags}
            initialData={editingTransaction}
            onSubmit={handleAddTransaction}
            onCancel={() => {
              setIsTransactionModalOpen(false);
              setEditingTransaction(undefined);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {summaryDetailType && (
          <SummaryDetail
            type={summaryDetailType}
            transactions={dashboardMonthTransactions}
            categories={categories}
            month={dashboardMonth}
            onClose={() => setSummaryDetailType(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMonthPickerOpen && (
          <MonthPicker
            value={dashboardMonth}
            onChange={setDashboardMonth}
            onClose={() => setIsMonthPickerOpen(false)}
          />
        )}
      </AnimatePresence>

      <button
        onClick={() => {
          setEditingTransaction(undefined);
          setIsTransactionModalOpen(true);
        }}
        className="fixed bottom-[18px] left-1/2 z-50 flex h-[68px] w-[68px] -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,_#ffcb3d,_#ff9200_58%,_#f06a00_100%)] text-white shadow-[0_12px_30px_rgba(255,145,0,0.35)] ring-4 ring-white/95 transition-transform hover:scale-105"
      >
        <Plus size={28} />
      </button>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-5 items-end px-4 pb-3 pt-3">
          <div className="col-span-1 flex items-end justify-center">
            {leftNavItems.map((item) => (
              item.key === 'dashboard' ? (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  if (item.key !== 'profile') {
                    setProfileView('main');
                  }
                }}
                className={cn(
                  'flex min-w-[60px] flex-col items-center gap-1 text-xs font-medium transition-colors',
                  activeTab === item.key ? 'text-slate-900' : 'text-slate-400',
                )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ) : null
            ))}
          </div>

          <div className="col-span-1 flex items-end justify-center">
            {leftNavItems.map((item) => (
              item.key === 'transactions' ? (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  if (item.key !== 'profile') {
                    setProfileView('main');
                  }
                }}
                className={cn(
                  'flex min-w-[60px] flex-col items-center gap-1 text-xs font-medium transition-colors',
                  activeTab === item.key ? 'text-slate-900' : 'text-slate-400',
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
              ) : null
            ))}
          </div>

          <div className="col-span-1" />

          <div className="col-span-1 flex items-end justify-center">
            {rightNavItems.map((item) => (
            item.key === 'charts' ? (
            <button
              key={item.key}
              onClick={() => {
                setActiveTab(item.key);
                if (item.key !== 'profile') {
                  setProfileView('main');
                }
              }}
              className={cn(
                'flex min-w-[60px] flex-col items-center gap-1 text-xs font-medium transition-colors',
                activeTab === item.key ? 'text-slate-900' : 'text-slate-400',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
            ) : null
            ))}
          </div>

          <div className="col-span-1 flex items-end justify-center">
            {rightNavItems.map((item) => (
            item.key === 'profile' ? (
            <button
              key={item.key}
              onClick={() => {
                setActiveTab(item.key);
                if (item.key !== 'profile') {
                  setProfileView('main');
                }
              }}
              className={cn(
                'flex min-w-[60px] flex-col items-center gap-1 text-xs font-medium transition-colors',
                activeTab === item.key ? 'text-slate-900' : 'text-slate-400',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
            ) : null
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
