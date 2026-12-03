export type PaymentMethod = 'cash' | 'card' | 'transfer';

export type UserRole = 'manager' | 'employee';

export interface StoreSession {
  role: UserRole;
  actorId: string;
  actorName: string;
}

export type AppTab =
  | 'overview'
  | 'pos'
  | 'my-sales'
  | 'inventory'
  | 'expenses'
  | 'returns'
  | 'reports'
  | 'employees';

export const BLUEPRINT_LIMITS = {
  NAME_MAX: 120,
  BARCODE_MAX: 64,
  CATEGORY_MAX: 60,
  IMAGE_URL_MAX: 200000,
  NOTE_MAX: 300,
  REASON_MAX: 200,
  TITLE_MAX: 120,
  MAX_SALE_ITEMS: 50,
} as const;

export interface Employee {
  id: string;
  storeId: string;
  name: string;
  codeHash: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  barcode: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  imageUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SaleLineItem {
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  costPrice: number;
  sellPrice: number;
}

export interface Sale {
  id: string;
  storeId: string;
  employeeId: string;
  employeeName: string;
  dateKey: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  paymentMethod: PaymentMethod;
  items: SaleLineItem[];
  totalItems: number;
  totalRevenue: number;
  totalCost: number;
  discount: number;
  grossProfit: number;
  note: string;
  createdAt?: unknown;
}

export interface ReturnRecord {
  id: string;
  storeId: string;
  productId: string;
  productName: string;
  quantity: number;
  refundAmount: number;
  unitCost: number;
  restock: boolean;
  reason: string;
  dateKey: string;
  monthKey: string;
  createdAt?: unknown;
}

export interface Expense {
  id: string;
  storeId: string;
  title: string;
  category: string;
  amount: number;
  dateKey: string;
  monthKey: string;
  note: string;
  createdAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customPrice: number;
}
