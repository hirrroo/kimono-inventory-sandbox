
import React, { useState, useEffect, useCallback } from 'react';
import { SalesSlipForm } from './components/SalesSlipForm';
import { InventoryTable } from './components/InventoryTable';
import { Dashboard } from './components/Dashboard';
import { LendingManager } from './components/LendingManager';
import { Stocktaking } from './components/Stocktaking';
import { GoodsReceipt } from './components/GoodsReceipt';
import { Settings } from './components/Settings';
import { Product, SalesSlip, SalesSlipItem, ProcurementType, AIAnalysisResult, LendingRecord, Transaction, TransactionType, Customer } from './types';
import { analyzeInventory } from './services/geminiService';

// --- MOCK DATA INITIALIZATION ---
const INITIAL_CATEGORIES = [
  '着物', 
  '帯', 
  '和装小物', 
  '草履・バッグ',
  'メンズ浴衣',
  'レディース浴衣',
  'キッズ浴衣',
  'メンズ甚平',
  'レディース甚平',
  'キッズ甚平',
  '作務衣',
  '角帯・兵児帯',
  '雪駄・下駄',
  '和装インナー',
  '足袋',
  '腰紐・飾り紐',
  '着付小物',
];
const INITIAL_LOCATIONS = ['本社倉庫', '銀座店', '京都支店'];

const INITIAL_PRODUCTS: Product[] = [
  { id: '10001', name: '京友禅 訪問着 (流水に桜)', category: '着物', quantity: 3, stockByLocation: {'本社倉庫': 2, '銀座店': 1}, minStockLevel: 2, wholesalePrice: 180000, retailPrice: 380000, procurementType: ProcurementType.PURCHASE, imageUrl: 'https://placehold.co/400x600/e2e8f0/1e293b?text=Kimono+1' },
  { id: '10002', name: '西陣織 袋帯 (正倉院紋様)', category: '帯', quantity: 5, stockByLocation: {'本社倉庫': 3, '京都支店': 2}, minStockLevel: 3, wholesalePrice: 85000, retailPrice: 198000, procurementType: ProcurementType.PURCHASE, imageUrl: 'https://placehold.co/400x600/e2e8f0/1e293b?text=Obi+2' },
  { id: '10003', name: '加賀友禅 付下げ', category: '着物', quantity: 1, stockByLocation: {'銀座店': 1}, minStockLevel: 2, wholesalePrice: 220000, retailPrice: 480000, procurementType: ProcurementType.CONSIGNMENT },
  { id: '20001', name: '帯締め (五嶋紐)', category: '和装小物', quantity: 12, stockByLocation: {'本社倉庫': 10, '銀座店': 2}, minStockLevel: 10, wholesalePrice: 8000, retailPrice: 18000, procurementType: ProcurementType.PURCHASE },
  { id: '20002', name: '帯揚げ (丹後ちりめん)', category: '和装小物', quantity: 8, stockByLocation: {'本社倉庫': 5, '京都支店': 3}, minStockLevel: 10, wholesalePrice: 6500, retailPrice: 15000, procurementType: ProcurementType.PURCHASE },
  { id: '30001', name: '草履 (礼装用)', category: '草履・バッグ', quantity: 4, stockByLocation: {'本社倉庫': 4}, minStockLevel: 5, wholesalePrice: 15000, retailPrice: 35000, procurementType: ProcurementType.PURCHASE },
  { id: '10005', name: '大島紬 (泥染め)', category: '着物', quantity: 2, stockByLocation: {'銀座店': 2}, minStockLevel: 1, wholesalePrice: 120000, retailPrice: 280000, procurementType: ProcurementType.CONSIGNMENT, imageUrl: 'https://placehold.co/400x600/e2e8f0/1e293b?text=Oshima' },
  
  // ===== メンズ浴衣 =====
  { id: '40001', name: '浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, color: '濃紺', sizes: ['M', 'L', 'LL'] },
  { id: '40002', name: '浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, color: '明紺(鉄紺)', sizes: ['M', 'L', 'LL'] },
  { id: '40003', name: '浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, color: '黒', sizes: ['M', 'L', 'LL'] },
  { id: '40004', name: '浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, color: 'グレー', sizes: ['M', 'L', 'LL'] },
  { id: '40005', name: '浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, color: '茶', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40006', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'サヤ型', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40007', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'サヤ型', color: '黒', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40008', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '星絣', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40009', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '星絣', color: '黒', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40010', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ハスの花', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40011', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ハスの花', color: '黒', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40012', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ひまわり', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40013', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ひまわり', color: '黒', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40014', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '金魚', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40015', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '金魚', color: '赤', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40016', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'トンボ', color: '紺', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40017', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'トンボ', color: '黒', productCode: '13A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40018', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ハス', color: '紺', productCode: '1471-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40019', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ハス', color: '黒', productCode: '1471-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40020', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'バラ', color: '紺', productCode: '1472-1A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40021', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'バラ', color: '黒', productCode: '1472-1B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40022', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '乱格子風', color: '紺', productCode: '1472-2A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40023', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '乱格子風', color: '黒', productCode: '1472-2A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40024', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '洋花', color: '紺', productCode: '1472-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40025', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '洋花【fumi着用モデル】', color: '黒', productCode: '1472-3B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40026', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '獅子雲花鳥', color: '紺', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40027', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '獅子雲花鳥', color: '黒', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40028', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '唐花', color: '紺', productCode: '1473-2A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40029', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '唐花', color: '黒', productCode: '1473-2A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40030', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'よろけ縞', color: '紺', productCode: '1473-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40031', name: '浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'よろけ縞', color: '黒', productCode: '1473-3B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40032', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '金魚', color: '赤', productCode: '2571-1B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40033', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ひまわり', color: '紺', productCode: '2571-2A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40034', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: 'ひまわり', color: '黒', productCode: '2571-2B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40035', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '蓮の花', color: '紺', productCode: '2571-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40036', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '蓮の花', color: '黒', productCode: '2571-3B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40037', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '牡丹', color: '紺', productCode: '2572-1A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40038', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '牡丹', color: '黒', productCode: '2572-1A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40039', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '矢絣', color: '紺', productCode: '2572-3A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40040', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '矢絣', color: '赤', productCode: '2572-3B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40041', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '獅子雲花鳥', color: '紺', productCode: '2573-1A', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40042', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '獅子雲花鳥', color: '黒', productCode: '2573-1B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40043', name: 'メンズ浴衣・東京印', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, pattern: '輪ちらし', color: '生成り', productCode: '2573-2B', manufacturer: '東京印', sizes: ['S', 'M', 'L', 'LL', '3L', '4L', '5L', '6L'] },
  { id: '40044', name: 'メンズ浴衣・洗えるさらっと浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, pattern: 'ボタニカル柄', color: '紺', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40045', name: 'メンズ浴衣・洗えるさらっと浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, pattern: 'ボタニカル柄', color: '淡青', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40046', name: 'メンズ浴衣・洗えるさらっと浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, pattern: '金魚柄', color: '黒赤', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40047', name: 'メンズ浴衣・洗えるさらっと浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, pattern: '金魚柄', color: '紺グレー', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40048', name: 'デニム浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6500, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: 'インディゴ', productCode: '16A', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40049', name: 'デニム浴衣', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6500, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: 'ブラック', productCode: '16A', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40050', name: 'メンズ浴衣・綿麻紳士浴衣・平織', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 6800, retailPrice: 15800, procurementType: ProcurementType.PURCHASE, color: '紺', manufacturer: '京都小泉', sizes: ['3L', '4L', '5L'] },
  { id: '40051', name: 'メンズ浴衣・綿麻紳士浴衣・平織', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 6800, retailPrice: 15800, procurementType: ProcurementType.PURCHASE, color: 'グレー', manufacturer: '京都小泉', sizes: ['3L', '4L', '5L'] },
  { id: '40052', name: 'メンズ浴衣・綿麻紳士浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 6800, retailPrice: 15800, procurementType: ProcurementType.PURCHASE, color: '黒', manufacturer: '京都小泉', sizes: ['3L', '4L', '5L'] },
  { id: '40053', name: 'メンズ浴衣・綿麻紳士浴衣・楊柳', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 6800, retailPrice: 15800, procurementType: ProcurementType.PURCHASE, color: '紺', manufacturer: '京都小泉', sizes: ['3L', '4L', '5L'] },
  { id: '40054', name: '旅館浴衣・メンズ', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },
  { id: '40055', name: 'メンズ浴衣・旧vasara', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 3800, retailPrice: 8500, procurementType: ProcurementType.PURCHASE, productCode: '11A', manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '40056', name: '浴衣・YC・紺ストライプ', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 3800, retailPrice: 8800, procurementType: ProcurementType.PURCHASE, color: '紺', pattern: 'ストライプ', sizes: ['3L', '4L', '5L'] },
  { id: '40057', name: '浴衣・YC・黒ストライプ', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 3800, retailPrice: 8800, procurementType: ProcurementType.PURCHASE, color: '黒', pattern: 'ストライプ', sizes: ['3L', '4L', '5L'] },
  { id: '40058', name: '浴衣・染め心・紺無地', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 0, wholesalePrice: 3200, retailPrice: 7500, procurementType: ProcurementType.PURCHASE, color: '紺', pattern: '無地', sizes: ['2S', 'S'] },
  { id: '40059', name: 'メンズ浴衣・8A', category: 'メンズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4200, retailPrice: 9500, procurementType: ProcurementType.PURCHASE, productCode: '8A', sizes: ['S', 'M', 'L', 'LL'] },

  // ===== 作務衣 =====
  { id: '41001', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '黒', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41002', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '中紺', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41003', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '濃紺', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41004', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: 'ワイン', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41005', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '茶', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41006', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '薄グレー', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41007', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '濃グレー', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41008', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 8500, retailPrice: 18000, procurementType: ProcurementType.PURCHASE, color: '黄色', productCode: '712', sizes: ['M', 'L', 'LL'] },
  { id: '41009', name: '作務衣・日本製', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 2, wholesalePrice: 9500, retailPrice: 19800, procurementType: ProcurementType.PURCHASE, color: '黒', manufacturer: '福和・ミツノブ', sizes: ['3L', '4L'] },
  { id: '41010', name: '作務衣', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6800, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: '黒', productCode: '1011', sizes: ['M', 'L', 'LL'] },
  { id: '41011', name: '作務衣', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6800, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: '紺', productCode: '1011', sizes: ['M', 'L', 'LL'] },
  { id: '41012', name: '作務衣', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6800, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: 'ベージュ', productCode: '1011', sizes: ['M', 'L', 'LL'] },
  { id: '41013', name: '作務衣', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6800, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, color: 'カーキ', productCode: '1011', sizes: ['M', 'L', 'LL'] },
  { id: '41014', name: 'デニム作務衣・和びさ美', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 7800, retailPrice: 16800, procurementType: ProcurementType.PURCHASE, color: '黒', sizes: ['M', 'L', 'LL'] },
  { id: '41015', name: 'デニム作務衣・和びさ美', category: '作務衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 7800, retailPrice: 16800, procurementType: ProcurementType.PURCHASE, color: 'インディゴ', sizes: ['M', 'L', 'LL'] },

  // ===== メンズ甚平 =====
  { id: '42001', name: 'メンズ甚平・日本製', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, manufacturer: '上田・榎本・京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '42002', name: 'メンズ甚平・ビッグサイズ', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4200, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, manufacturer: '丸三', sizes: ['3L', '4L', '5L'] },
  { id: '42003', name: '甚平・和びさ美', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3800, retailPrice: 8800, procurementType: ProcurementType.PURCHASE, color: '赤', manufacturer: '福和・丸三', sizes: ['M', 'L', 'LL'] },
  { id: '42004', name: '甚平・和びさ美', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 3800, retailPrice: 8800, procurementType: ProcurementType.PURCHASE, color: '赤以外', manufacturer: '福和・丸三', sizes: ['M', 'L', 'LL'] },
  { id: '42005', name: '甚平・和布流', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4500, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['M', 'L', 'LL'] },
  { id: '42006', name: '甚平・WAON', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3200, retailPrice: 7500, procurementType: ProcurementType.PURCHASE, manufacturer: '東隆', sizes: ['M', 'L', 'LL'] },
  { id: '42007', name: 'ロング甚平', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 4800, retailPrice: 10800, procurementType: ProcurementType.PURCHASE, color: '黒', sizes: ['M', 'L', 'LL'] },
  { id: '42008', name: '甚平・デニム', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4500, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },
  { id: '42009', name: '甚平・藤木屋別注', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4200, retailPrice: 9500, procurementType: ProcurementType.PURCHASE, sizes: ['3L', '4L', '5L'] },
  { id: '42010', name: '夏作務衣', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 8, wholesalePrice: 3800, retailPrice: 8500, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },
  { id: '42011', name: '甚平・プリント柄', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 3200, retailPrice: 7200, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },
  { id: '42012', name: '甚平・any', category: 'メンズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },

  // ===== 和装小物（メンズ） =====
  { id: '43001', name: '角帯・桐生織', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2800, retailPrice: 6800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['フリー'] },
  { id: '43002', name: '兵児帯（プリーツ）', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1800, retailPrice: 4200, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '43003', name: '兵児帯（ラメ）', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2200, retailPrice: 4800, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '43004', name: '雪駄（アメ底・黒鼻緒）', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, manufacturer: '丸三', sizes: ['M', 'L(25 1/2)', 'LL(28)'] },
  { id: '43005', name: '雪駄（アメ底・白鼻緒）', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, manufacturer: '丸三', sizes: ['M', 'L(25 1/2)', 'LL(28)', '3L', '4L'] },
  { id: '43006', name: '茶下駄', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2000, retailPrice: 4500, procurementType: ProcurementType.PURCHASE, sizes: ['3L'] },
  { id: '43007', name: '黒下駄（箱有り）', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2500, retailPrice: 5500, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L', 'LL'] },
  { id: '43008', name: '羽織紐・天然石', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1500, retailPrice: 3500, procurementType: ProcurementType.PURCHASE, productCode: '3A', manufacturer: '東隆', sizes: ['フリー'] },
  { id: '43009', name: '羽織紐・マグネット式', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['フリー'] },
  { id: '43010', name: '羽織紐・組紐タイプ', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1800, retailPrice: 3800, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['フリー'] },
  { id: '43011', name: '信玄袋・家紋', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2500, retailPrice: 5500, procurementType: ProcurementType.PURCHASE, color: '黒', sizes: ['フリー'] },
  { id: '43012', name: '信玄袋・家紋', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2500, retailPrice: 5500, procurementType: ProcurementType.PURCHASE, color: 'ブルー系', sizes: ['フリー'] },
  { id: '43013', name: '信玄袋・かまわぬ', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2200, retailPrice: 4800, procurementType: ProcurementType.PURCHASE, color: '紺', sizes: ['フリー'] },
  { id: '43014', name: '信玄袋・かまわぬ', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2200, retailPrice: 4800, procurementType: ProcurementType.PURCHASE, color: '茶', sizes: ['フリー'] },
  { id: '43015', name: '信玄袋・鳥獣戯画', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2800, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, color: '紺', sizes: ['フリー'] },
  { id: '43016', name: '信玄袋・鳥獣戯画', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 2800, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, color: 'ベージュ', sizes: ['フリー'] },

  // ===== 和装インナー・足袋 =====
  { id: '44001', name: '和装インナーシャツ', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, manufacturer: '丸三', sizes: ['M', 'L', 'LL'] },
  { id: '44002', name: '和装インナーシャツ', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, color: '黒', manufacturer: '丸三', sizes: ['M', 'L', 'LL'] },
  { id: '44003', name: 'ステテコ', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, manufacturer: '丸三', sizes: ['M', 'L', 'LL'] },
  { id: '44004', name: 'ステテコ', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, color: '黒', manufacturer: '丸三', sizes: ['M', 'L', 'LL'] },
  { id: '44005', name: '半襦袢', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2800, retailPrice: 6500, procurementType: ProcurementType.PURCHASE, color: '紺', sizes: ['M', 'L', 'LL'] },
  { id: '44006', name: '半襦袢', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2800, retailPrice: 6500, procurementType: ProcurementType.PURCHASE, color: 'グレー', sizes: ['M', 'L', 'LL'] },
  { id: '44007', name: '半襦袢', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2800, retailPrice: 6500, procurementType: ProcurementType.PURCHASE, color: '白', sizes: ['M', 'L', 'LL'] },
  { id: '44008', name: '白足袋', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 30, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, sizes: ['22', '23', '24', '25', '26', '27', '28', '29', '30'] },
  { id: '44009', name: '黒足袋', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, sizes: ['24', '25', '26', '27', '28', '29', '30'] },
  { id: '44010', name: 'ガクヤ・ストレッチたび', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, color: '白', sizes: ['M', 'LL', '5L'] },
  { id: '44011', name: 'ガクヤ・ストレッチたび', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, color: '紺', sizes: ['M', 'LL', '5L'] },
  { id: '44012', name: 'ソックス足袋・柄・メンズ', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 500, retailPrice: 1280, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '44013', name: 'nono・紳士ロングソックス', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 600, retailPrice: 1480, procurementType: ProcurementType.PURCHASE, manufacturer: 'マスギ', sizes: ['M', 'L'] },

  // ===== 腰紐 =====
  { id: '45001', name: '腰紐・並尺', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 30, wholesalePrice: 300, retailPrice: 780, procurementType: ProcurementType.PURCHASE, color: '白', sizes: ['フリー'] },
  { id: '45002', name: '腰紐・並尺', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 30, wholesalePrice: 300, retailPrice: 780, procurementType: ProcurementType.PURCHASE, color: 'ピンク', sizes: ['フリー'] },
  { id: '45003', name: '腰紐・長尺', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 400, retailPrice: 980, procurementType: ProcurementType.PURCHASE, color: '白・230cm', sizes: ['フリー'] },
  { id: '45004', name: '腰紐・長尺', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 450, retailPrice: 1080, procurementType: ProcurementType.PURCHASE, color: '白・265cm', sizes: ['フリー'] },
  { id: '45005', name: '腰紐・鳥獣戯画', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 800, retailPrice: 1800, procurementType: ProcurementType.PURCHASE, color: '紺', sizes: ['フリー'] },
  { id: '45006', name: '腰紐・鳥獣戯画', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 800, retailPrice: 1800, procurementType: ProcurementType.PURCHASE, color: 'グレー', sizes: ['フリー'] },
  { id: '45007', name: '腰紐・鳥獣戯画', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 800, retailPrice: 1800, procurementType: ProcurementType.PURCHASE, color: 'ベージュ', sizes: ['フリー'] },

  // ===== その他 =====
  { id: '46001', name: '扇子', category: '和装小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 30, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['フリー'] },
  { id: '46002', name: 'ベルト角帯', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2200, retailPrice: 4980, procurementType: ProcurementType.PURCHASE, manufacturer: 'マスギ', sizes: ['M', 'L'] },
  { id: '46003', name: '着物用ハンガー（帯掛け有り）', category: '着付小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, sizes: ['並尺', '長尺'] },
  
  // ===== キッズ商品 =====
  { id: '50001', name: 'キッズ兵児帯', category: 'キッズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['フリー'] },
  { id: '50002', name: '子ども浴衣・男児', category: 'キッズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 3500, retailPrice: 7800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['90', '100', '110', '120', '130', '140', '150'] },
  { id: '50003', name: '子ども浴衣・女児', category: 'キッズ浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 3800, retailPrice: 8500, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', productCode: '約3.4A', sizes: ['100', '110', '120', '130', '140', '150'] },
  { id: '50004', name: 'キッズ甚平・男児', category: 'キッズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, manufacturer: '上田・日本製・サザンクロス', sizes: ['70', '80', '90', '95', '100', '110', '120', '130', '140', '150'] },
  { id: '50005', name: 'キッズ甚平・女児', category: 'キッズ甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, manufacturer: '上田・日本製・サザンクロス', sizes: ['70', '80', '90', '95', '100', '110', '120', '130', '140', '150'] },

  // ===== レディース商品 =====
  { id: '60001', name: 'レディース甚平', category: 'レディース甚平', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 3200, retailPrice: 7200, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉・丸三', sizes: ['M-L'] },
  { id: '60002', name: 'レディース浴衣・Sサイズ', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 4500, retailPrice: 9800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['S'] },
  { id: '60003', name: 'レディース対丈浴衣', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, sizes: ['M(135cm)', 'L(145cm)', 'LL'] },
  { id: '60004', name: 'レディース浴衣・トールサイズ', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6500, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['L'] },
  { id: '60005', name: 'レディース浴衣・モデルサイズ', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6500, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['L'] },
  { id: '60006', name: 'レディース浴衣・ゆったりサイズ', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 3, wholesalePrice: 6800, retailPrice: 15800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', sizes: ['3L', '4L', '5L'] },
  { id: '60007', name: '二部式レディース浴衣', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 7800, retailPrice: 16800, procurementType: ProcurementType.PURCHASE, manufacturer: '小泉', sizes: ['M', 'L'] },
  { id: '60008', name: 'ワンピース浴衣', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 6800, retailPrice: 14800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60009', name: 'レディース対丈浴衣', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 8, wholesalePrice: 5500, retailPrice: 12500, procurementType: ProcurementType.PURCHASE, manufacturer: 'カワシマ', sizes: ['135cm', '145cm'] },
  { id: '60010', name: 'レディース浴衣・綿麻', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 6200, retailPrice: 13800, procurementType: ProcurementType.PURCHASE, manufacturer: '福和', productCode: '18A', sizes: ['S'] },
  { id: '60011', name: 'レディース浴衣・Lサイズ', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 5800, retailPrice: 12800, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['L'] },
  { id: '60012', name: 'レディース浴衣・5.5A', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 5200, retailPrice: 11800, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60013', name: '旅館浴衣・レディース', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, sizes: ['M(135cm)', 'L(140cm)', 'LL(140cm)'] },
  { id: '60014', name: 'レディース浴衣３点セット', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 8500, retailPrice: 18800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60015', name: 'レディース浴衣・着付セット', category: 'レディース浴衣', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 5, wholesalePrice: 7800, retailPrice: 16800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60016', name: 'レディース下駄', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 2000, retailPrice: 4500, procurementType: ProcurementType.PURCHASE, color: '黒・茶', sizes: ['M(2A)', 'L(2.5A)'] },
  { id: '60017', name: 'レディース下駄・LL+3L', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5500, procurementType: ProcurementType.PURCHASE, sizes: ['LL', '3L'] },
  { id: '60018', name: '茶下駄・レディース', category: '雪駄・下駄', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 2000, retailPrice: 4500, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60019', name: '半幅帯', category: '帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 2800, retailPrice: 6500, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60020', name: '飾り兵児帯', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 3200, retailPrice: 7200, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60021', name: '兵児帯・プリーツ', category: '角帯・兵児帯', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 50, wholesalePrice: 1800, retailPrice: 4200, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60022', name: '飾り紐（帯締め）', category: '腰紐・飾り紐', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60023', name: '着付けセット', category: '着付小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2500, retailPrice: 5800, procurementType: ProcurementType.PURCHASE, manufacturer: '小泉', sizes: ['M', 'L', 'フリー'] },
  { id: '60024', name: '浴衣スリップ', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1800, retailPrice: 3980, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60025', name: '伊達締め・白・並尺', category: '着付小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 800, retailPrice: 1980, procurementType: ProcurementType.PURCHASE, sizes: ['並尺(2.1m)'] },
  { id: '60026', name: '三重仮紐', category: '着付小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, sizes: ['フリー'] },
  { id: '60027', name: '帯板（メッシュ）', category: '着付小物', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 600, retailPrice: 1480, procurementType: ProcurementType.PURCHASE, productCode: 'no136', sizes: ['フリー'] },
  { id: '60028', name: 'ソックス足袋・柄・レディース', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 500, retailPrice: 1280, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60029', name: 'ソックス足袋・レース・白', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 20, wholesalePrice: 600, retailPrice: 1480, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60030', name: 'ソックス白足袋', category: '足袋', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 25, wholesalePrice: 500, retailPrice: 1280, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'LL', '5L'] },
  { id: '60031', name: 'ゆかた下', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 15, wholesalePrice: 1200, retailPrice: 2800, procurementType: ProcurementType.PURCHASE, sizes: ['M', 'L'] },
  { id: '60032', name: '下着セット', category: '和装インナー', quantity: 0, stockByLocation: {'本社倉庫': 0}, minStockLevel: 10, wholesalePrice: 2200, retailPrice: 4980, procurementType: ProcurementType.PURCHASE, manufacturer: '京都小泉', sizes: ['フリー'] },
];

const INITIAL_SALES: SalesSlip[] = [
  { id: 'S-001', date: '2023-10-20', customerName: '呉服の山田屋', totalWholesale: 265000, totalRetail: 578000, items: [
    { productId: '10001', productName: '京友禅 訪問着', quantity: 1, wholesalePrice: 180000, retailPrice: 380000 },
    { productId: '10002', productName: '西陣織 袋帯', quantity: 1, wholesalePrice: 85000, retailPrice: 198000 }
  ]},
  { id: 'S-002', date: '2023-10-21', customerName: 'きものサロン華', totalWholesale: 16000, totalRetail: 36000, items: [
     { productId: '20001', productName: '帯締め', quantity: 2, wholesalePrice: 8000, retailPrice: 18000 }
  ]},
  { id: 'S-003', date: '2023-10-22', customerName: '銀座 和楽', totalWholesale: 120000, totalRetail: 280000, items: [
     { productId: '10005', productName: '大島紬', quantity: 1, wholesalePrice: 120000, retailPrice: 280000 }
  ]},
];

const INITIAL_LENDING_RECORDS: LendingRecord[] = [
  { id: 'LR-001', productId: '10001', location: '銀座店', lentDate: '2023-10-01', expectedReturnDate: '2023-10-31', status: 'LENT' },
  { id: 'LR-002', productId: '20002', location: '銀座店', lentDate: '2023-10-15', expectedReturnDate: '2023-11-15', status: 'LENT' },
  { id: 'LR-003', productId: '30001', location: '京都支店', lentDate: '2023-09-20', expectedReturnDate: '2023-10-20', status: 'LENT' },
  { id: 'LR-004', productId: '10005', location: '京都支店', lentDate: '2023-10-10', expectedReturnDate: '2023-10-25', status: 'LENT' },
  { id: 'LR-005', productId: '10001', location: '京都支店', lentDate: '2023-10-05', expectedReturnDate: '2023-11-05', status: 'LENT' },
];

// Customer Master Data
const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'C-001', name: 'ご来客者様' },
  { id: 'C-002', name: '呉服の山田屋', phone: '03-1234-5678', address: '東京都中央区銀座1-2-3' },
  { id: 'C-003', name: 'きものサロン華', phone: '075-123-4567', address: '京都府京都市中京区四条通1-2-3' },
  { id: 'C-004', name: '銀座 和楽', phone: '03-9876-5432', address: '東京都中央区銀座5-6-7' },
  { id: 'C-005', name: '京都きもの館', phone: '075-987-6543', address: '京都府京都市東山区祇園1-2-3' },
];

// Sample Transaction Data (August 2025 - November 26, 2025)
const INITIAL_TRANSACTIONS: Transaction[] = [
  // --- 10001: 京友禅 訪問着 (高級品、月1-2回売れる) ---
  { id: 'T-001', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.PURCHASE, quantity: 5, location: '本社倉庫', date: '2025-08-05', unitPrice: 180000, memo: '夏物仕入' },
  { id: 'T-002', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-08-15', relatedDocumentId: 'S-2025-0815', unitPrice: 180000 },
  { id: 'T-003', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.SALE, quantity: -1, location: '銀座店', date: '2025-09-10', relatedDocumentId: 'S-2025-0910', unitPrice: 180000 },
  { id: 'T-004', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-10-05', relatedDocumentId: 'S-2025-1005', unitPrice: 180000 },
  { id: 'T-005', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.ADJUSTMENT, quantity: -1, location: '本社倉庫', date: '2025-10-31', memo: '棚卸による調整 (差異: -1)' },
  { id: 'T-006', productId: '10001', productName: '京友禅 訪問着 (流水に桜)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-11-12', relatedDocumentId: 'S-2025-1112', unitPrice: 180000 },

  // --- 10002: 西陣織 袋帯 (人気商品、よく売れる) ---
  { id: 'T-007', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.PURCHASE, quantity: 10, location: '本社倉庫', date: '2025-08-03', unitPrice: 85000, memo: '定期仕入' },
  { id: 'T-008', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-08-12', relatedDocumentId: 'S-2025-0812', unitPrice: 85000 },
  { id: 'T-009', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -1, location: '京都支店', date: '2025-08-20', relatedDocumentId: 'S-2025-0820', unitPrice: 85000 },
  { id: 'T-010', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-09-05', relatedDocumentId: 'S-2025-0905', unitPrice: 85000 },
  { id: 'T-011', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.PURCHASE, quantity: 8, location: '本社倉庫', date: '2025-09-10', unitPrice: 85000, memo: '追加仕入' },
  { id: 'T-012', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-09-18', relatedDocumentId: 'S-2025-0918', unitPrice: 85000 },
  { id: 'T-013', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -1, location: '京都支店', date: '2025-09-25', relatedDocumentId: 'S-2025-0925', unitPrice: 85000 },
  { id: 'T-014', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-10-08', relatedDocumentId: 'S-2025-1008', unitPrice: 85000 },
  { id: 'T-015', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.PURCHASE, quantity: 6, location: '京都支店', date: '2025-10-15', unitPrice: 85000, memo: '秋物仕入' },
  { id: 'T-016', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-10-22', relatedDocumentId: 'S-2025-1022', unitPrice: 85000 },
  { id: 'T-017', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -2, location: '京都支店', date: '2025-11-03', relatedDocumentId: 'S-2025-1103', unitPrice: 85000 },
  { id: 'T-018', productId: '10002', productName: '西陣織 袋帯 (正倉院紋様)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-11-15', relatedDocumentId: 'S-2025-1115', unitPrice: 85000 },

  // --- 10003: 加賀友禅 付下げ (委託品、売れにくい) ---
  { id: 'T-019', productId: '10003', productName: '加賀友禅 付下げ', type: TransactionType.PURCHASE, quantity: 3, location: '銀座店', date: '2025-08-10', unitPrice: 220000, memo: '委託品受入' },
  { id: 'T-020', productId: '10003', productName: '加賀友禅 付下げ', type: TransactionType.SALE, quantity: -1, location: '銀座店', date: '2025-09-20', relatedDocumentId: 'S-2025-0920', unitPrice: 220000 },
  { id: 'T-021', productId: '10003', productName: '加賀友禅 付下げ', type: TransactionType.SALE, quantity: -1, location: '銀座店', date: '2025-11-08', relatedDocumentId: 'S-2025-1108', unitPrice: 220000 },

  // --- 20001: 帯締め (小物、よく売れる) ---
  { id: 'T-022', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.PURCHASE, quantity: 30, location: '本社倉庫', date: '2025-08-01', unitPrice: 8000, memo: '夏物小物仕入' },
  { id: 'T-023', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -3, location: '本社倉庫', date: '2025-08-08', relatedDocumentId: 'S-2025-0808', unitPrice: 8000 },
  { id: 'T-024', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -2, location: '銀座店', date: '2025-08-14', relatedDocumentId: 'S-2025-0814', unitPrice: 8000 },
  { id: 'T-025', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -4, location: '本社倉庫', date: '2025-08-25', relatedDocumentId: 'S-2025-0825', unitPrice: 8000 },
  { id: 'T-026', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-09-03', relatedDocumentId: 'S-2025-0903', unitPrice: 8000 },
  { id: 'T-027', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.PURCHASE, quantity: 25, location: '本社倉庫', date: '2025-09-12', unitPrice: 8000, memo: '秋物追加仕入' },
  { id: 'T-028', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -3, location: '銀座店', date: '2025-09-18', relatedDocumentId: 'S-2025-0918-2', unitPrice: 8000 },
  { id: 'T-029', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -5, location: '本社倉庫', date: '2025-09-28', relatedDocumentId: 'S-2025-0928', unitPrice: 8000 },
  { id: 'T-030', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -3, location: '本社倉庫', date: '2025-10-10', relatedDocumentId: 'S-2025-1010', unitPrice: 8000 },
  { id: 'T-031', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -4, location: '本社倉庫', date: '2025-10-20', relatedDocumentId: 'S-2025-1020', unitPrice: 8000 },
  { id: 'T-032', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.ADJUSTMENT, quantity: -2, location: '本社倉庫', date: '2025-10-31', memo: '棚卸による調整 (差異: -2)' },
  { id: 'T-033', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -2, location: '銀座店', date: '2025-11-05', relatedDocumentId: 'S-2025-1105', unitPrice: 8000 },
  { id: 'T-034', productId: '20001', productName: '帯締め (五嶋紐)', type: TransactionType.SALE, quantity: -3, location: '本社倉庫', date: '2025-11-18', relatedDocumentId: 'S-2025-1118', unitPrice: 8000 },

  // --- 20002: 帯揚げ (小物、普通に売れる) ---
  { id: 'T-035', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.PURCHASE, quantity: 20, location: '本社倉庫', date: '2025-08-02', unitPrice: 6500, memo: '夏物小物仕入' },
  { id: 'T-036', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-08-16', relatedDocumentId: 'S-2025-0816', unitPrice: 6500 },
  { id: 'T-037', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -3, location: '京都支店', date: '2025-08-28', relatedDocumentId: 'S-2025-0828', unitPrice: 6500 },
  { id: 'T-038', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-09-12', relatedDocumentId: 'S-2025-0912', unitPrice: 6500 },
  { id: 'T-039', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.PURCHASE, quantity: 15, location: '京都支店', date: '2025-09-22', unitPrice: 6500, memo: '秋物追加仕入' },
  { id: 'T-040', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -2, location: '京都支店', date: '2025-10-05', relatedDocumentId: 'S-2025-1005-2', unitPrice: 6500 },
  { id: 'T-041', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -3, location: '本社倉庫', date: '2025-10-18', relatedDocumentId: 'S-2025-1018', unitPrice: 6500 },
  { id: 'T-042', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -2, location: '京都支店', date: '2025-11-02', relatedDocumentId: 'S-2025-1102', unitPrice: 6500 },
  { id: 'T-043', productId: '20002', productName: '帯揚げ (丹後ちりめん)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-11-20', relatedDocumentId: 'S-2025-1120', unitPrice: 6500 },

  // --- 30001: 草履 (たまに売れる) ---
  { id: 'T-044', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.PURCHASE, quantity: 12, location: '本社倉庫', date: '2025-08-05', unitPrice: 15000, memo: '夏物履物仕入' },
  { id: 'T-045', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-08-22', relatedDocumentId: 'S-2025-0822', unitPrice: 15000 },
  { id: 'T-046', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-09-14', relatedDocumentId: 'S-2025-0914', unitPrice: 15000 },
  { id: 'T-047', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-10-03', relatedDocumentId: 'S-2025-1003', unitPrice: 15000 },
  { id: 'T-048', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.SALE, quantity: -2, location: '本社倉庫', date: '2025-10-25', relatedDocumentId: 'S-2025-1025', unitPrice: 15000 },
  { id: 'T-049', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.ADJUSTMENT, quantity: +1, location: '本社倉庫', date: '2025-10-31', memo: '棚卸による調整 (差異: +1)' },
  { id: 'T-050', productId: '30001', productName: '草履 (礼装用)', type: TransactionType.SALE, quantity: -1, location: '本社倉庫', date: '2025-11-10', relatedDocumentId: 'S-2025-1110', unitPrice: 15000 },

  // --- 10005: 大島紬 (委託品、たまに売れる) ---
  { id: 'T-051', productId: '10005', productName: '大島紬 (泥染め)', type: TransactionType.PURCHASE, quantity: 4, location: '銀座店', date: '2025-08-18', unitPrice: 120000, memo: '委託品受入' },
  { id: 'T-052', productId: '10005', productName: '大島紬 (泥染め)', type: TransactionType.SALE, quantity: -1, location: '銀座店', date: '2025-09-08', relatedDocumentId: 'S-2025-0908', unitPrice: 120000 },
  { id: 'T-053', productId: '10005', productName: '大島紬 (泥染め)', type: TransactionType.SALE, quantity: -1, location: '銀座店', date: '2025-10-15', relatedDocumentId: 'S-2025-1015', unitPrice: 120000 },
];

const TABS = {
  DASHBOARD: 'DASHBOARD',
  SALES: 'SALES',
  INVENTORY: 'INVENTORY',
  LENDING: 'LENDING',
  RECEIPT: 'RECEIPT',
  STOCKTAKING: 'STOCKTAKING',
  SETTINGS: 'SETTINGS',
};

function App() {
  // Login State (with localStorage persistence)
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const saved = localStorage.getItem('kimonoai_logged_in');
    return saved === 'true';
  });
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // App State (with URL routing)
  const getInitialTab = () => {
    const hash = window.location.hash.slice(1); // Remove #
    if (hash && Object.values(TABS).includes(hash as any)) {
      return hash;
    }
    const saved = localStorage.getItem('kimonoai_active_tab');
    return saved && Object.values(TABS).includes(saved as any) ? saved : TABS.DASHBOARD;
  };
  
  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
  const [locations, setLocations] = useState<string[]>(INITIAL_LOCATIONS);
  
  const [salesHistory, setSalesHistory] = useState<SalesSlip[]>(INITIAL_SALES);
  const [lendingRecords, setLendingRecords] = useState<LendingRecord[]>(INITIAL_LENDING_RECORDS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // Save login state to localStorage
  useEffect(() => {
    localStorage.setItem('kimonoai_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  // Save active tab to localStorage and update URL
  useEffect(() => {
    localStorage.setItem('kimonoai_active_tab', activeTab);
    window.history.replaceState(null, '', `#${activeTab}`);
  }, [activeTab]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash && Object.values(TABS).includes(hash as any)) {
        setActiveTab(hash);
      }
    };
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // --- LOGIN HANDLER ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple pin check
    if (loginPin === '1234' || loginPin === '0000') {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('パスワードが違います。(Hint: 1234)');
    }
  };

  // --- ACTIONS ---

  const handleSalesSubmit = (customerName: string, items: SalesSlipItem[]) => {
    const newSlip: SalesSlip = {
      id: `S-${String(salesHistory.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      customerName,
      items,
      totalWholesale: items.reduce((sum, i) => sum + (i.wholesalePrice * i.quantity), 0),
      totalRetail: items.reduce((sum, i) => sum + (i.retailPrice * i.quantity), 0),
    };

    // 1. Add to history
    setSalesHistory(prev => [...prev, newSlip]);

    // 2. Create transactions for each sold item
    const newTransactions: Transaction[] = [];
    
    // 3. Update Inventory (Subtract from Total and try to subtract from first available location)
    const newProducts = products.map(p => {
      const soldItem = items.find(i => i.productId === p.id);
      if (soldItem) {
        let qtyToDeduct = soldItem.quantity;
        const newStockByLocation = { ...p.stockByLocation };
        
        // Simple logic: deduct from locations until satisfied
        for (const loc of locations) {
          if (qtyToDeduct <= 0) break;
          const currentLocStock = newStockByLocation[loc] || 0;
          if (currentLocStock > 0) {
            const deduction = Math.min(currentLocStock, qtyToDeduct);
            newStockByLocation[loc] = currentLocStock - deduction;
            qtyToDeduct -= deduction;
            
            // Record transaction for this location
            newTransactions.push({
              id: `T-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              productId: p.id,
              productName: p.name,
              type: TransactionType.SALE,
              quantity: -deduction, // Negative for outgoing
              location: loc,
              date: newSlip.date,
              relatedDocumentId: newSlip.id,
              unitPrice: soldItem.wholesalePrice,
            });
          }
        }

        return { 
          ...p, 
          quantity: p.quantity - soldItem.quantity, 
          stockByLocation: newStockByLocation,
          lastSoldDate: newSlip.date 
        };
      }
      return p;
    });
    setProducts(newProducts);
    setTransactions(prev => [...prev, ...newTransactions]);

    alert('売上伝票を保存し、在庫を更新しました。');
    setActiveTab(TABS.DASHBOARD);
  };

  const handleUpdateReorderPoint = (id: string, newLevel: number) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, minStockLevel: newLevel } : p));
  };

  // --- PRODUCT MASTER CRUD ---
  const handleCreateProduct = (newProduct: Product) => {
    if (products.some(p => p.id === newProduct.id)) {
      alert('エラー: その品番(ID)は既に登録されています。');
      return;
    }
    // Ensure total quantity matches sum of locations
    const totalQty = Object.values(newProduct.stockByLocation).reduce((a, b) => a + b, 0);
    const productWithCorrectTotal = { ...newProduct, quantity: totalQty };
    
    setProducts(prev => [...prev, productWithCorrectTotal]);
    alert('新商品を登録しました。');
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    // Ensure total quantity matches sum of locations
    const totalQty = Object.values(updatedProduct.stockByLocation).reduce((a, b) => a + b, 0);
    const productWithCorrectTotal = { ...updatedProduct, quantity: totalQty };

    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? productWithCorrectTotal : p));
    alert('商品情報を更新しました。');
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('本当にこの商品を削除しますか？\n(注意: 売上履歴などは保持されますが、在庫管理からは削除されます)')) {
       setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  // --- CATEGORY CRUD ---
  const handleAddCategory = (newCat: string) => {
    setCategories(prev => [...prev, newCat]);
  };

  const handleUpdateCategory = (oldCat: string, newCat: string) => {
    setCategories(prev => prev.map(c => c === oldCat ? newCat : c));
    setProducts(prev => prev.map(p => p.category === oldCat ? { ...p, category: newCat } : p));
  };

  const handleDeleteCategory = (cat: string) => {
    setCategories(prev => prev.filter(c => c !== cat));
  };

  // --- LOCATION CRUD ---
  const handleAddLocation = (newLoc: string) => {
    setLocations(prev => [...prev, newLoc]);
  };

  const handleUpdateLocation = (oldLoc: string, newLoc: string) => {
    setLocations(prev => prev.map(l => l === oldLoc ? newLoc : l));
    // Update product stocks map keys
    setProducts(prev => prev.map(p => {
      if (p.stockByLocation[oldLoc] !== undefined) {
        const newStock = { ...p.stockByLocation };
        newStock[newLoc] = newStock[oldLoc];
        delete newStock[oldLoc];
        return { ...p, stockByLocation: newStock };
      }
      return p;
    }));
    // Update Lending Records
    setLendingRecords(prev => prev.map(r => r.location === oldLoc ? { ...r, location: newLoc } : r));
  };

  const handleDeleteLocation = (loc: string) => {
    setLocations(prev => prev.filter(l => l !== loc));
    // Remove from product stock maps (quantity decreases)
    setProducts(prev => prev.map(p => {
      if (p.stockByLocation[loc] !== undefined) {
        const newStock = { ...p.stockByLocation };
        const amountToRemove = newStock[loc];
        delete newStock[loc];
        return { ...p, stockByLocation: newStock, quantity: p.quantity - amountToRemove };
      }
      return p;
    }));
  };

  // --- CUSTOMER CRUD ---
  const handleAddCustomer = (customer: Customer) => {
    setCustomers(prev => [...prev, customer]);
  };

  const handleUpdateCustomer = (customer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === customer.id ? customer : c));
  };

  const handleDeleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  // ---------------------------

  const handleTriggerAnalysis = useCallback(async () => {
    setIsLoadingAI(true);
    const result = await analyzeInventory(products, salesHistory);
    setAiAnalysis(result);
    setIsLoadingAI(false);
  }, [products, salesHistory]);

  const handleExtendReturnDate = (recordIds: string[], daysToAdd: number) => {
    setLendingRecords(prev => prev.map(record => {
      if (recordIds.includes(record.id)) {
        const currentReturn = new Date(record.expectedReturnDate);
        currentReturn.setDate(currentReturn.getDate() + daysToAdd);
        return {
          ...record,
          expectedReturnDate: currentReturn.toISOString().split('T')[0]
        };
      }
      return record;
    }));
  };

  const handleAddStock = (productId: string, quantity: number, location: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Record transaction
    const newTransaction: Transaction = {
      id: `T-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      productId: product.id,
      productName: product.name,
      type: TransactionType.PURCHASE,
      quantity: quantity, // Positive for incoming
      location: location,
      date: new Date().toISOString().split('T')[0],
      unitPrice: product.wholesalePrice,
    };
    
    setTransactions(prev => [...prev, newTransaction]);
    
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const newLocStock = (p.stockByLocation[location] || 0) + quantity;
        const newStockByLocation = { ...p.stockByLocation, [location]: newLocStock };
        return { 
          ...p, 
          quantity: p.quantity + quantity, 
          stockByLocation: newStockByLocation 
        };
      }
      return p;
    }));
  };

  const handleCommitInventory = (counts: Record<string, number>, location: string) => {
    const newTransactions: Transaction[] = [];
    
    setProducts(prev => prev.map(p => {
      if (counts[p.id] !== undefined) {
        const newLocCount = counts[p.id];
        const oldLocCount = p.stockByLocation[location] || 0;
        const diff = newLocCount - oldLocCount;
        
        // Record adjustment transaction if there's a difference
        if (diff !== 0) {
          newTransactions.push({
            id: `T-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            productId: p.id,
            productName: p.name,
            type: TransactionType.ADJUSTMENT,
            quantity: diff,
            location: location,
            date: new Date().toISOString().split('T')[0],
            memo: `棚卸による調整 (差異: ${diff > 0 ? '+' : ''}${diff})`,
          });
        }
        
        const newStockByLocation = { ...p.stockByLocation, [location]: newLocCount };
        return { 
          ...p, 
          quantity: p.quantity + diff, 
          stockByLocation: newStockByLocation 
        };
      }
      return p;
    }));
    
    setTransactions(prev => [...prev, ...newTransactions]);
    alert(`${location} の在庫データを更新しました。`);
    setActiveTab(TABS.INVENTORY);
  };

  // --- RENDER LOGIN ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-seigaiha flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8 w-full max-w-md border-t-8 border-japan-red">
          <div className="text-center mb-8">
             <div className="w-16 h-16 bg-japan-indigo text-white rounded-full flex items-center justify-center text-2xl font-serif font-bold mx-auto mb-4 border-4 border-white shadow-lg">
               和
             </div>
             <h1 className="text-2xl font-bold text-slate-800 font-serif tracking-widest">KIMONO AI</h1>
             <p className="text-slate-500 text-sm mt-2">在庫・発注管理システム</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2 text-center">ログインパスワード</label>
              <input 
                type="password" 
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="PINコードを入力 (1234)"
                className="wa-input w-full p-4 text-center text-2xl tracking-[0.5em] rounded-lg border-slate-300 focus:ring-japan-red focus:border-japan-red"
                autoFocus
              />
            </div>
            {loginError && <p className="text-red-500 text-center text-sm">{loginError}</p>}
            <button 
              type="submit"
              className="w-full bg-japan-red text-white py-4 rounded-lg font-bold text-lg shadow-lg hover:bg-rose-800 transition-all transform hover:scale-[1.02]"
            >
              ログイン
            </button>
          </form>
          <p className="text-center text-slate-400 text-xs mt-8">
            System v2.1 | Powered by Gemini
          </p>
        </div>
      </div>
    );
  }

  // --- RENDER APP ---

  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-japan-paper">
      
      {/* Mobile Header / Toggle */}
      <div className="md:hidden bg-japan-indigo text-white p-4 flex items-center shadow-md fixed top-0 left-0 right-0 z-50">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="p-2 hover:bg-white/10 rounded-lg transition-colors relative z-50"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex-1 flex justify-center">
           <span className="font-serif font-bold text-lg">和 KIMONO AI</span>
        </div>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Mobile Overlay (when sidebar is open) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:relative z-40 bg-seigaiha text-white shadow-2xl transition-all duration-300 ease-in-out flex flex-col
        md:h-full
        ${isSidebarOpen ? 'w-64 translate-x-0 h-full top-0' : 'w-64 -translate-x-full md:w-20 md:translate-x-0 h-full top-0'}
      `}>
        <div className={`p-6 flex items-center gap-3 ${isSidebarOpen ? 'justify-start' : 'justify-center'}`}>
          <div className="bg-japan-red w-8 h-8 rounded-full flex items-center justify-center text-sm font-serif flex-shrink-0 shadow-lg border border-white/20">和</div>
          {isSidebarOpen && (
            <div>
              <h1 className="text-lg font-bold tracking-widest font-serif">KIMONO AI</h1>
              <p className="text-slate-400 text-[10px]">在庫管理システム</p>
            </div>
          )}
        </div>

        {/* Desktop Toggle (inside sidebar for mini-mode) */}
        <div className="hidden md:flex justify-end px-2">
           <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-400 hover:text-white p-1">
              {isSidebarOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
              )}
           </button>
        </div>
        
        <nav className="mt-4 px-2 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          {/* Nav Items Generator */}
          {[
            { id: TABS.DASHBOARD, label: 'ダッシュボード', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
            { id: 'SEP1', type: 'label', label: '業務メニュー' },
            { id: TABS.SALES, label: '売上伝票・出荷', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
            { id: TABS.RECEIPT, label: '仕入受入・印刷', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' },
            { id: TABS.LENDING, label: '貸出・委託管理', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
            { id: TABS.STOCKTAKING, label: '棚卸 (スキャン)', icon: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z' },
            { id: 'SEP2', type: 'label', label: 'マスター管理' },
            { id: TABS.INVENTORY, label: '商品マスター', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
            { id: TABS.SETTINGS, label: '設定', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z' },
          ].map((item, idx) => {
            if (item.type === 'label') {
              return isSidebarOpen ? (
                <div key={idx} className="pt-4 pb-1 text-[10px] font-bold text-slate-500 uppercase px-4 tracking-wider border-b border-slate-700/50 mx-2 mb-2">
                  {item.label}
                </div>
              ) : <div key={idx} className="h-4"></div>;
            }
            
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 768) setIsSidebarOpen(false);
                }}
                title={item.label}
                className={`
                  w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative
                  ${isActive ? 'bg-japan-red text-white shadow-lg' : 'text-slate-400 hover:bg-white/10 hover:text-white'}
                  ${!isSidebarOpen && 'justify-center px-2'}
                `}
              >
                <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                <span className={`whitespace-nowrap transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 absolute left-full ml-2 bg-slate-800 text-white px-2 py-1 rounded text-xs z-50 pointer-events-none group-hover:opacity-100 w-auto'}`}>
                  {isSidebarOpen ? item.label : item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button 
            onClick={() => {
              setIsLoggedIn(false);
              localStorage.removeItem('kimonoai_logged_in');
            }}
            className={`flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full ${!isSidebarOpen && 'justify-center'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            {isSidebarOpen && <span>ログアウト</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden print:overflow-visible mt-16 md:mt-0">
        
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-8 print:p-0">
          {/* Breadcrumb / Header */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 md:mb-6 print:hidden border-b border-slate-200 pb-3 md:pb-4 gap-3">
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-japan-indigo font-serif">
                {activeTab === TABS.DASHBOARD && '経営ダッシュボード'}
                {activeTab === TABS.SALES && '売上伝票処理'}
                {activeTab === TABS.LENDING && '貸出・委託販売管理'}
                {activeTab === TABS.INVENTORY && '商品マスター管理'}
                {activeTab === TABS.RECEIPT && '仕入受入・ラベル印刷'}
                {activeTab === TABS.STOCKTAKING && '棚卸・在庫調整'}
                {activeTab === TABS.SETTINGS && '各種設定'}
              </h2>
              <p className="text-slate-500 text-[10px] sm:text-xs mt-1">
                 KIMONO AI | {new Date().toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full shadow-sm border border-slate-200 flex items-center justify-center text-japan-indigo font-bold text-sm">
                  YM
               </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto print:max-w-none print:mx-0">
            {activeTab === TABS.DASHBOARD && (
              <Dashboard 
                products={products} 
                salesHistory={salesHistory}
              />
            )}
            
            {activeTab === TABS.SALES && (
              <SalesSlipForm 
                products={products}
                customers={customers}
                onSubmit={handleSalesSubmit}
              />
            )}
            
            {activeTab === TABS.LENDING && (
              <LendingManager
                products={products}
                locations={locations}
                lendingRecords={lendingRecords}
                onExtendReturnDate={handleExtendReturnDate}
              />
            )}
            
            {activeTab === TABS.INVENTORY && (
              <InventoryTable 
                products={products} 
                categories={categories}
                locations={locations}
                lendingRecords={lendingRecords}
                transactions={transactions}
                salesHistory={salesHistory}
                aiAnalysis={aiAnalysis}
                isLoadingAI={isLoadingAI}
                onUpdateReorderPoint={handleUpdateReorderPoint}
                onCreateProduct={handleCreateProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
                onTriggerAnalysis={handleTriggerAnalysis}
              />
            )}

            {activeTab === TABS.RECEIPT && (
              <GoodsReceipt
                products={products}
                categories={categories}
                locations={locations}
                onAddStock={handleAddStock}
              />
            )}

            {activeTab === TABS.STOCKTAKING && (
              <Stocktaking
                products={products}
                locations={locations}
                onCommitInventory={handleCommitInventory}
              />
            )}

            {activeTab === TABS.SETTINGS && (
              <Settings
                categories={categories}
                locations={locations}
                customers={customers}
                onAddCategory={handleAddCategory}
                onUpdateCategory={handleUpdateCategory}
                onDeleteCategory={handleDeleteCategory}
                onAddLocation={handleAddLocation}
                onUpdateLocation={handleUpdateLocation}
                onDeleteLocation={handleDeleteLocation}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomer={handleUpdateCustomer}
                onDeleteCustomer={handleDeleteCustomer}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
