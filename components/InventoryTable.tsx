
import React, { useState } from 'react';
import { Product, ProcurementType, LendingRecord, Transaction, AIAnalysisResult, SalesSlip } from '../types';
import { ProductDetailModal } from './ProductDetailModal';

interface InventoryTableProps {
  products: Product[];
  categories: string[];
  locations: string[];
  lendingRecords?: LendingRecord[];
  transactions: Transaction[];
  salesHistory: SalesSlip[];
  aiAnalysis: AIAnalysisResult | null;
  isLoadingAI: boolean;
  onUpdateReorderPoint: (id: string, newLevel: number) => void;
  onCreateProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onTriggerAnalysis: () => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ 
  products, 
  categories,
  locations,
  lendingRecords = [],
  transactions,
  salesHistory,
  aiAnalysis,
  isLoadingAI,
  onUpdateReorderPoint,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onTriggerAnalysis
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);
  const [isAIExpanded, setIsAIExpanded] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [editForm, setEditForm] = useState<Partial<Product>>({});

  const filteredProducts = products.filter(p => {
    const matchCategory = filterCategory === 'ALL' || p.category === filterCategory;
    const matchSearch = p.name.includes(searchTerm) || p.id.includes(searchTerm);
    return matchCategory && matchSearch;
  });

  const getConsignedCount = (productId: string) => {
    return lendingRecords.filter(r => r.productId === productId && r.status === 'LENT').length;
  };

  // Handlers for Modal
  const openCreateModal = () => {
    setModalMode('CREATE');
    setEditForm({
      id: '',
      name: '',
      category: categories[0] || '',
      quantity: 0,
      stockByLocation: {},
      minStockLevel: 1,
      wholesalePrice: 0,
      retailPrice: 0,
      procurementType: ProcurementType.PURCHASE,
      imageUrl: ''
    });
    setIsModalOpen(true);
    setSelectedProduct(null); // Close detail panel
  };

  const openEditModal = (product: Product) => {
    setModalMode('EDIT');
    setEditForm({ ...product, stockByLocation: { ...product.stockByLocation } });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    // Basic validation
    if (!editForm.id || !editForm.name) {
      alert('品番と商品名は必須です。');
      return;
    }
    
    const productData = editForm as Product;
    // Calculate total quantity from locations if not set automatically
    const totalQty = Object.values(productData.stockByLocation || {}).reduce((a, b) => a + b, 0);
    productData.quantity = totalQty;

    if (modalMode === 'CREATE') {
      onCreateProduct(productData);
    } else {
      onUpdateProduct(productData);
      // Update selected product view if open
      if (selectedProduct && selectedProduct.id === productData.id) {
        setSelectedProduct(productData);
      }
    }
    setIsModalOpen(false);
  };

  const handleRowClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleLocationStockChange = (loc: string, val: string) => {
    const num = parseInt(val) || 0;
    setEditForm(prev => ({
      ...prev,
      stockByLocation: {
        ...prev.stockByLocation,
        [loc]: num
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* AI Analysis Section - Collapsible */}
      <div className="bg-japan-indigo rounded-xl shadow-xl overflow-hidden border border-slate-700">
        <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
          <svg width="300" height="300" viewBox="0 0 100 100" fill="white">
            <path d="M0 0h100v100H0z" fill="none"/>
            <circle cx="50" cy="50" r="40" stroke="white" strokeWidth="1" fill="none" />
            <circle cx="50" cy="50" r="30" stroke="white" strokeWidth="1" fill="none" />
            <circle cx="50" cy="50" r="20" stroke="white" strokeWidth="1" fill="none" />
          </svg>
        </div>

        {/* Header - Always Visible */}
        <div 
          className="relative z-10 p-4 cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setIsAIExpanded(!isAIExpanded)}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">✨</span>
                <div>
                  <h3 className="text-base font-bold font-serif tracking-wider text-white">
                    AI 在庫分析
                  </h3>
                  <p className="text-indigo-200 text-[10px] opacity-70">Powered by Gemini 2.5 Flash</p>
                </div>
              </div>
              {aiAnalysis && (
                <span className="text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded font-bold">
                  {aiAnalysis.suggestedReorderPoints.length}件の提案
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onTriggerAnalysis();
                }}
                disabled={isLoadingAI}
                className="bg-white/10 backdrop-blur text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-white/20 disabled:opacity-50 transition-all border border-white/10"
              >
                {isLoadingAI ? '分析中...' : '分析実行'}
              </button>
              <svg 
                className={`w-5 h-5 text-white transition-transform ${isAIExpanded ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Content - Collapsible */}
        {isAIExpanded && (
          <div className="relative z-10 p-6 pt-0 text-white animate-fade-in"

          >
            {aiAnalysis ? (
              <div className="space-y-5">
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h4 className="text-[10px] font-bold text-indigo-300 uppercase mb-2 tracking-widest">市場傾向分析</h4>
                <p className="text-sm leading-relaxed font-medium text-slate-100">{aiAnalysis.marketTrendSummary}</p>
              </div>
              
              {aiAnalysis.suggestedReorderPoints.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-indigo-300 uppercase mb-2 tracking-widest">発注点最適化提案</h4>
                  <div className="space-y-2">
                    {aiAnalysis.suggestedReorderPoints.map((suggestion, i) => {
                      const product = products.find(p => p.id === suggestion.productId);
                      if (!product) return null;
                      
                      return (
                        <div key={i} className="bg-slate-800/30 p-4 rounded border border-slate-700">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex-1 min-w-0">
                              <div className="font-bold text-white mb-1">{product.name}</div>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono text-indigo-200">{product.id}</span>
                                <span className="text-slate-400">|</span>
                                <span className="text-indigo-300">{product.category}</span>
                              </div>
                            </div>
                            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded font-bold text-xs flex-shrink-0">
                              推奨
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 mb-3">
                            <div className="bg-slate-700/50 p-2 rounded text-center">
                              <div className="text-[10px] text-slate-400 mb-1">現在の発注点</div>
                              <div className="text-xl font-bold">{product.minStockLevel}</div>
                            </div>
                            <div className="bg-green-500/10 p-2 rounded text-center border border-green-500/30">
                              <div className="text-[10px] text-green-300 mb-1">推奨値</div>
                              <div className="text-xl font-bold text-green-400">{suggestion.suggestedLevel}</div>
                            </div>
                          </div>
                          
                          <div className="text-xs text-slate-300 mb-3 bg-slate-700/30 p-2 rounded">
                            <strong className="text-indigo-200">理由：</strong> {suggestion.reason}
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                onUpdateReorderPoint(product.id, suggestion.suggestedLevel);
                                alert(`${product.name} の発注点を ${suggestion.suggestedLevel} に更新しました。`);
                              }}
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors"
                            >
                              実行
                            </button>
                            <button
                              onClick={() => alert('提案を却下しました。')}
                              className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors"
                            >
                              却下
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-indigo-300 text-sm opacity-60">
                <p>分析ボタンを押して最新の推奨データを取得してください</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* TABLE SECTION */}
      <div className="relative flex gap-4 h-[calc(100vh-450px)]">
        {/* MAIN TABLE CONTAINER */}
        <div className={`flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 ${selectedProduct ? 'w-2/3' : 'w-full'}`}>
        
        {/* HEADER TOOLBAR */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
               <div className="bg-japan-blue text-white p-1.5 rounded">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                 </svg>
               </div>
              商品マスター
            </h2>
            <button 
              onClick={openCreateModal}
              className="bg-japan-red text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-rose-800 transition-colors flex items-center gap-1 shadow-sm whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              新規登録
            </button>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
              className="wa-input p-2.5 text-sm w-32 md:w-40"
            >
              <option value="ALL">全カテゴリー</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="品番・商品名検索"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="wa-input p-2.5 text-sm w-full md:w-48"
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-bold w-20">品番</th>
                <th className="px-4 py-3 font-bold">商品名 / カテゴリー</th>
                <th className="px-4 py-3 font-bold text-center w-20">調達</th>
                <th className="px-4 py-3 font-bold text-right w-24">総在庫</th>
                <th className="px-4 py-3 font-bold text-right w-24 text-japan-blue bg-blue-50/30">委託中</th>
                <th className="px-4 py-3 font-bold text-right w-24">発注点</th>
                <th className="px-4 py-3 font-bold text-right hidden lg:table-cell">下代</th>
                <th className="px-4 py-3 font-bold text-right hidden lg:table-cell">上代</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredProducts.map((product) => {
                const isLowStock = product.quantity <= product.minStockLevel;
                const consignedCount = getConsignedCount(product.id);
                const isSelected = selectedProduct?.id === product.id;
                
                return (
                  <tr 
                    key={product.id} 
                    onClick={() => handleRowClick(product)}
                    className={`cursor-pointer transition-colors group border-l-4 ${isSelected ? 'bg-indigo-50 border-l-japan-indigo' : 'hover:bg-slate-50 border-l-transparent'}`}
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-500">{product.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate max-w-[200px]">{product.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 inline-block border border-slate-200 rounded px-1.5 bg-white">{product.category}</div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailModalProduct(product);
                          }}
                          className="flex-shrink-0 bg-japan-blue text-white p-1.5 rounded hover:bg-japan-indigo transition-colors"
                          title="詳細・グラフ表示"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        product.procurementType === ProcurementType.CONSIGNMENT
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-blue-100 text-blue-800'
                      }`}>
                        {product.procurementType === ProcurementType.CONSIGNMENT ? '委託' : '買取'}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-right font-bold text-base ${isLowStock ? 'text-japan-red' : 'text-slate-800'}`}>
                      {product.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-base text-japan-blue bg-blue-50/30">
                      {consignedCount > 0 ? consignedCount : '-'}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-400 text-xs">
                      {product.minStockLevel}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 hidden lg:table-cell">¥{product.wholesalePrice.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 hidden lg:table-cell">¥{product.retailPrice.toLocaleString()}</td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                 <tr>
                   <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                     該当する商品がありません。
                   </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SIDE DETAIL PANEL */}
      <div className={`fixed inset-y-0 right-0 z-20 bg-white shadow-2xl border-l border-slate-200 w-96 transform transition-transform duration-300 ease-in-out flex flex-col ${selectedProduct ? 'translate-x-0' : 'translate-x-full'}`}>
        {selectedProduct && (
          <>
            {/* Panel Header */}
            <div className="p-4 border-b border-slate-100 bg-japan-indigo text-white flex justify-between items-start">
               <div>
                 <div className="text-xs font-mono opacity-70 mb-1">{selectedProduct.id}</div>
                 <h3 className="text-lg font-bold leading-tight">{selectedProduct.name}</h3>
               </div>
               <button onClick={() => setSelectedProduct(null)} className="text-white/70 hover:text-white p-1">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
               
               {/* Image Section */}
               <div className="aspect-[4/3] bg-slate-100 rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center relative group">
                  {selectedProduct.imageUrl ? (
                    <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center">
                       <svg className="w-12 h-12 mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                       <span className="text-xs">画像なし</span>
                    </div>
                  )}
               </div>

               {/* Stats */}
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                     <div className="text-xs text-slate-500 mb-1">総在庫</div>
                     <div className="text-2xl font-bold text-slate-800">{selectedProduct.quantity}</div>
                  </div>
                  <div className="p-3 bg-indigo-50 rounded border border-indigo-100">
                     <div className="text-xs text-indigo-600 mb-1">委託中在庫</div>
                     <div className="text-2xl font-bold text-japan-indigo">{getConsignedCount(selectedProduct.id)}</div>
                  </div>
               </div>

               {/* Location Breakdown Table */}
               <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">保管場所別在庫</h4>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                     <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500">
                           <tr>
                              <th className="px-3 py-2 text-left">場所・店舗</th>
                              <th className="px-3 py-2 text-right">数量</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                           {locations.map(loc => (
                              <tr key={loc}>
                                 <td className="px-3 py-2 text-slate-700">{loc}</td>
                                 <td className="px-3 py-2 text-right font-bold">{selectedProduct.stockByLocation[loc] || 0}</td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
               
               {/* Prices */}
               <div className="space-y-2 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-sm text-slate-500">下代 (卸値)</span>
                    <span className="font-mono font-bold">¥{selectedProduct.wholesalePrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-sm text-slate-500">上代 (小売)</span>
                    <span className="font-mono font-bold">¥{selectedProduct.retailPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-sm text-slate-500">発注点</span>
                    <span className="font-mono font-bold text-japan-red">{selectedProduct.minStockLevel}</span>
                  </div>
               </div>

               {/* Consignment Locations Details */}
               <div>
                 <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <span className="w-1 h-4 bg-japan-indigo rounded-sm"></span>
                    貸出状況 (詳細)
                 </h4>
                 {getConsignedCount(selectedProduct.id) > 0 ? (
                   <ul className="space-y-2">
                     {lendingRecords
                       .filter(r => r.productId === selectedProduct.id && r.status === 'LENT')
                       .map(r => (
                           <li key={r.id} className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm text-sm">
                             <div className="font-bold text-slate-700 mb-1">{r.location}</div>
                             <div className="flex justify-between text-xs text-slate-500">
                               <span>貸出: {r.lentDate}</span>
                               <span className={new Date(r.expectedReturnDate) < new Date() ? 'text-red-600 font-bold' : ''}>
                                 返却: {r.expectedReturnDate}
                               </span>
                             </div>
                           </li>
                         ))
                     }
                   </ul>
                 ) : (
                   <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded border border-dashed border-slate-200">
                     現在、貸出中の商品はありません。
                   </p>
                 )}
               </div>
            </div>

            {/* Actions Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3">
               <button 
                 onClick={() => openEditModal(selectedProduct)}
                 className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded-lg font-bold hover:bg-slate-50 transition-colors shadow-sm"
               >
                 編集
               </button>
               <button 
                 onClick={() => {
                    onDeleteProduct(selectedProduct.id);
                    setSelectedProduct(null);
                 }}
                 className="bg-white border border-red-200 text-red-600 py-2 px-4 rounded-lg font-bold hover:bg-red-50 transition-colors"
               >
                 削除
               </button>
            </div>
          </>
        )}
      </div>

      {/* MODAL (CREATE / EDIT) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {modalMode === 'CREATE' ? (
                   <><span className="w-2 h-6 bg-japan-red rounded-sm"></span> 新規商品登録</>
                ) : (
                   <><span className="w-2 h-6 bg-japan-blue rounded-sm"></span> 商品情報編集</>
                )}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">品番 (ID)</label>
                  <input
                    type="text"
                    value={editForm.id || ''}
                    onChange={(e) => setEditForm({ ...editForm, id: e.target.value })}
                    disabled={modalMode === 'EDIT'}
                    className={`wa-input w-full p-3 ${modalMode === 'EDIT' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
                    placeholder="例: 10001"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">カテゴリー</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="wa-input w-full p-3"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">商品名</label>
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="wa-input w-full p-3"
                    placeholder="例: 京友禅 訪問着 (流水に桜)"
                  />
                </div>

                 <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">商品画像URL</label>
                  <input
                    type="text"
                    value={editForm.imageUrl || ''}
                    onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                    className="wa-input w-full p-3 text-xs font-mono"
                    placeholder="https://..."
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">下代 (卸価格)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.wholesalePrice}
                    onChange={(e) => setEditForm({ ...editForm, wholesalePrice: parseInt(e.target.value) || 0 })}
                    className="wa-input w-full p-3 text-right"
                  />
                </div>
                 <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">上代 (小売価格)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.retailPrice}
                    onChange={(e) => setEditForm({ ...editForm, retailPrice: parseInt(e.target.value) || 0 })}
                    className="wa-input w-full p-3 text-right"
                  />
                </div>

                {/* LOCATION STOCK EDIT */}
                <div className="md:col-span-2 bg-slate-50 p-4 rounded border border-slate-200">
                   <h4 className="text-xs font-bold text-slate-600 uppercase mb-3">在庫数管理 (場所別)</h4>
                   <div className="grid grid-cols-2 gap-4">
                     {locations.map(loc => (
                        <div key={loc}>
                           <label className="block text-xs text-slate-500 mb-1">{loc}</label>
                           <input
                              type="number"
                              min="0"
                              value={editForm.stockByLocation?.[loc] || 0}
                              onChange={(e) => handleLocationStockChange(loc, e.target.value)}
                              className="wa-input w-full p-2 text-right font-bold"
                           />
                        </div>
                     ))}
                   </div>
                   <div className="mt-2 text-right text-xs text-slate-500">
                      総在庫: {(Object.values(editForm.stockByLocation || {}) as number[]).reduce((a, b) => a + b, 0)} 点
                   </div>
                </div>

                <div className="md:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">調達区分</label>
                  <select
                    value={editForm.procurementType || ProcurementType.PURCHASE}
                    onChange={(e) => setEditForm({ ...editForm, procurementType: e.target.value as ProcurementType })}
                    className="wa-input w-full p-3"
                  >
                    <option value={ProcurementType.PURCHASE}>発注 (買取)</option>
                    <option value={ProcurementType.CONSIGNMENT}>委託購入</option>
                  </select>
                </div>
                
                <div className="md:col-span-1">
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1">発注点</label>
                   <input
                     type="number"
                     min="0"
                     value={editForm.minStockLevel}
                     onChange={(e) => setEditForm({ ...editForm, minStockLevel: parseInt(e.target.value) || 0 })}
                     className="wa-input w-full p-3 text-right text-japan-red font-bold"
                   />
                </div>

              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
               <button 
                 onClick={() => setIsModalOpen(false)}
                 className="px-6 py-3 rounded-lg border border-slate-300 text-slate-600 font-bold hover:bg-white transition-colors"
               >
                 キャンセル
               </button>
               <button 
                 onClick={handleSave}
                 className="px-6 py-3 rounded-lg bg-japan-indigo text-white font-bold hover:bg-slate-800 shadow-lg transition-colors"
               >
                 保存する
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Modal with Charts */}
      {detailModalProduct && (
        <ProductDetailModal
          product={detailModalProduct}
          transactions={transactions}
          onClose={() => setDetailModalProduct(null)}
        />
      )}
      </div>
    </div>
  );
};
