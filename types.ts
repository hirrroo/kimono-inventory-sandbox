
// Domain Types for Kimono Inventory System

export enum ProcurementType {
  PURCHASE = '発注 (買取)',
  CONSIGNMENT = '委託購入',
}

// Removed fixed ProductCategory enum to support dynamic category management

export interface Product {
  id: string; // 5-digit code
  name: string;
  category: string; // Changed to string to allow user-defined categories
  quantity: number; // Total Warehouse quantity (sum of stockByLocation)
  stockByLocation: Record<string, number>; // Quantity per location
  minStockLevel: number; // Reorder point
  wholesalePrice: number; // 下代 (Gedai)
  retailPrice: number; // 上代 (Jodai)
  procurementType: ProcurementType;
  lastSoldDate?: string;
  imageUrl?: string; // URL for product image
  pattern?: string; // 柄 (Pattern/Design)
  color?: string; // 色 (Color)
  sizes?: string[]; // 利用可能なサイズ (Available sizes)
  manufacturer?: string; // メーカー (Manufacturer)
  productCode?: string; // 商品コード (Product code from manufacturer)
}

export interface SalesSlipItem {
  productId: string;
  productName: string;
  quantity: number;
  wholesalePrice: number;
  retailPrice: number;
}

export interface SalesSlip {
  id: string;
  date: string;
  customerName: string;
  items: SalesSlipItem[];
  totalWholesale: number;
  totalRetail: number;
}

// RetailStore replaced by dynamic locations string array

export interface LendingRecord {
  id: string;
  productId: string;
  location: string; // Replaces storeId
  lentDate: string;
  expectedReturnDate: string;
  status: 'LENT' | 'RETURNED';
  memo?: string;
}

export interface AIAnalysisResult {
  suggestedReorderPoints: { productId: string; suggestedLevel: number; reason: string }[];
  marketTrendSummary: string;
  alertItems: string[];
}

// Transaction Management
export enum TransactionType {
  SALE = '売上',
  PURCHASE = '仕入',
  ADJUSTMENT = '在庫調整',
  LENDING = '貸出',
  RETURN = '返却',
}

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  type: TransactionType;
  quantity: number; // Positive for incoming (purchase, return), negative for outgoing (sale, lending)
  location: string;
  date: string; // ISO date string
  relatedDocumentId?: string; // Sales slip ID, receipt ID, etc.
  memo?: string;
  unitPrice?: number; // Wholesale or retail price at time of transaction
}

// Customer Master
export interface Customer {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  memo?: string;
}