import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  AlertTriangle,
  BarChart3,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  RotateCcw,
  ScanBarcode,
  ShieldCheck,
  Store,
  Users,
  X,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  logoutAuth,
  OperationType,
  STORE_ID,
} from './firebase';
import {
  AppTab,
  Employee,
  Expense,
  Product,
  ReturnRecord,
  Sale,
  StoreSession,
} from './types';
import { getLowStockProducts } from './utils/calculations';
import { EmployeesView } from './components/EmployeesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExpensesView } from './components/ExpensesView';
import { InventoryView } from './components/InventoryView';
import { LoginView } from './components/LoginView';
import { MySalesView } from './components/MySalesView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OverviewView } from './components/OverviewView';
import { PosView } from './components/PosView';
import { ProductModal } from './components/ProductModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReportsView } from './components/ReportsView';
import { ReturnsView } from './components/ReturnsView';

function timestampToMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    const fn = (ts as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn.call(ts);
  }
  return 0;
}

const MANAGER_NAV_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'pos', label: 'نقطة البيع بالباركود', icon: ScanBarcode },
  { id: 'inventory', label: 'المنتجات والمخزون', icon: Package },
  { id: 'expenses', label: 'المصاريف', icon: Receipt },
  { id: 'returns', label: 'السلعة الراجعة', icon: RotateCcw },
  { id: 'reports', label: 'التقارير الصافية', icon: BarChart3 },
  { id: 'employees', label: 'الموظفون', icon: Users },
];

const EMPLOYEE_NAV_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'pos', label: 'نقطة البيع بالباركود', icon: ScanBarcode },
  { id: 'my-sales', label: 'مبيعاتي', icon: Receipt },
  { id: 'inventory', label: 'المنتجات والمخزون', icon: Package },
  { id: 'returns', label: 'السلعة الراجعة', icon: RotateCcw },
];

function MainApp() {
  const [session, setSession] = useState<StoreSession | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const isManager = session?.role === 'manager';
  const isEmployeeMode = session?.role === 'employee';

  useEffect(() => {
    if (!session) {
      setProducts([]);
      setSales([]);
      setReturns([]);
      setExpenses([]);
      setEmployees([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);

    const productsQ = query(
      collection(db, 'products'),
      where('storeId', '==', STORE_ID)
    );
    const salesQ = query(
      collection(db, 'sales'),
      where('storeId', '==', STORE_ID)
    );
    const returnsQ = query(
      collection(db, 'returns'),
      where('storeId', '==', STORE_ID)
    );

    const unsubProducts = onSnapshot(
      productsQ,
      (snap) => {
        const list: Product[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        list.sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
        setProducts(list);
        setDataLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const unsubSales = onSnapshot(
      salesQ,
      (snap) => {
        const list: Sale[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Sale, 'id'>),
        }));
        list.sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
        setSales(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'sales')
    );

    const unsubReturns = onSnapshot(
      returnsQ,
      (snap) => {
        const list: ReturnRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReturnRecord, 'id'>),
        }));
        list.sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
        setReturns(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'returns')
    );

    let unsubExpenses = () => {};
    let unsubEmployees = () => {};

    if (session.role === 'manager') {
      const expensesQ = query(
        collection(db, 'expenses'),
        where('storeId', '==', STORE_ID)
      );
      unsubExpenses = onSnapshot(
        expensesQ,
        (snap) => {
          const list: Expense[] = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Expense, 'id'>),
          }));
          list.sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
          setExpenses(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'expenses')
      );

      const employeesQ = query(
        collection(db, 'employees'),
        where('storeId', '==', STORE_ID)
      );
      unsubEmployees = onSnapshot(
        employeesQ,
        (snap) => {
          const list: Employee[] = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Employee, 'id'>),
          }));
          list.sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));
          setEmployees(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'employees')
      );
    }

    return () => {
      unsubProducts();
      unsubSales();
      unsubReturns();
      unsubExpenses();
      unsubEmployees();
    };
  }, [session]);

  const lowStockCount = useMemo(
    () => getLowStockProducts(products).length,
    [products]
  );

  const existingBarcodes = useMemo(
    () => products.map((p) => p.barcode),
    [products]
  );

  const navItems = isManager ? MANAGER_NAV_ITEMS : EMPLOYEE_NAV_ITEMS;
  const safeActiveTab = navItems.some((item) => item.id === activeTab)
    ? activeTab
    : navItems[0].id;

  const currentNavLabel =
    navItems.find((item) => item.id === safeActiveTab)?.label || navItems[0].label;

  const handleLoginSuccess = (newSession: StoreSession) => {
    setSession(newSession);
    setActiveTab(newSession.role === 'manager' ? 'overview' : 'pos');
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setSession(null);
    setProductModalOpen(false);
    setEditingProduct(null);
    setMobileMenuOpen(false);
    try {
      await logoutAuth();
    } catch {
      // Ignore signOut errors if already signed out
    }
  };

  const openAddProduct = () => {
    if (!isManager) return;
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    if (!isManager) return;
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  if (!session) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-l border-slate-200 shrink-0 sticky top-0 h-screen no-print">
        <div className="px-5 py-5 border-b border-slate-200 flex items-center gap-2.5">
          <Store className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-base font-bold text-slate-900 whitespace-nowrap truncate">
            EN-STORE TEAM
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = safeActiveTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.id === 'inventory' && lowStockCount > 0 && (
                  <span
                    className={`text-xs font-mono-nums font-bold ${
                      active ? 'text-amber-300' : 'text-amber-600'
                    }`}
                  >
                    {lowStockCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2.5">
          <div
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg border ${
              isManager
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isManager ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span className="truncate">{session.actorName}</span>
            </div>
            <span className="text-[11px] opacity-80 shrink-0">
              {isManager ? 'المدير' : 'موظف'}
            </span>
          </div>
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-900/50 flex">
          <div className="w-72 bg-white h-full flex flex-col justify-between p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Store className="w-5 h-5 text-emerald-600" />
                  <span>EN-STORE TEAM</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = safeActiveTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.id === 'inventory' && lowStockCount > 0 && (
                        <span className="text-xs font-mono-nums font-bold text-amber-500">
                          {lowStockCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2">
              <div
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-lg border ${
                  isManager
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isManager ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <span className="truncate">{session.actorName}</span>
                </div>
                <span className="shrink-0">{isManager ? 'المدير' : 'موظف'}</span>
              </div>
              <div className="flex items-center gap-2">
                <PWAInstallButton compact />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </button>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 sticky top-0 z-30 no-print">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="القائمة"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentNavLabel}
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {lowStockCount > 0 && safeActiveTab !== 'inventory' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{lowStockCount} تنبيه نقص مخزون</span>
                </button>
              )}
              {isManager ? (
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>منتج جديد</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 rounded-lg whitespace-nowrap shrink-0">
                  <Lock className="w-3.5 h-3.5" />
                  <span>موظف: {session.actorName}</span>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {dataLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : (
            <>
              {isManager && safeActiveTab === 'overview' && (
                <OverviewView
                  products={products}
                  sales={sales}
                  returns={returns}
                  expenses={expenses}
                  isEmployeeMode={false}
                  onNavigate={setActiveTab}
                  onAddProduct={openAddProduct}
                  onEditProduct={openEditProduct}
                />
              )}
              {safeActiveTab === 'pos' && (
                <PosView
                  products={products}
                  session={session}
                  onAddProduct={openAddProduct}
                />
              )}
              {isEmployeeMode && safeActiveTab === 'my-sales' && (
                <MySalesView sales={sales} session={session} />
              )}
              {safeActiveTab === 'inventory' && (
                <InventoryView
                  products={products}
                  isEmployeeMode={isEmployeeMode}
                  onAddProduct={openAddProduct}
                  onEditProduct={openEditProduct}
                />
              )}
              {isManager && safeActiveTab === 'expenses' && (
                <ExpensesView expenses={expenses} />
              )}
              {safeActiveTab === 'returns' && (
                <ReturnsView
                  products={products}
                  sales={sales}
                  returns={returns}
                  isEmployeeMode={isEmployeeMode}
                />
              )}
              {isManager && safeActiveTab === 'reports' && (
                <ReportsView
                  sales={sales}
                  returns={returns}
                  expenses={expenses}
                  employees={employees}
                />
              )}
              {isManager && safeActiveTab === 'employees' && (
                <EmployeesView employees={employees} sales={sales} />
              )}
            </>
          )}
        </main>
      </div>

      {isManager && (
        <ProductModal
          isOpen={productModalOpen}
          onClose={() => setProductModalOpen(false)}
          isEmployeeMode={false}
          editingProduct={editingProduct}
          existingBarcodes={existingBarcodes}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
      <OfflineIndicator />
    </ErrorBoundary>
  );
}
