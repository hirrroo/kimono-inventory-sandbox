
import React, { useState, useEffect, useRef } from 'react';
import { Product, ProcurementType } from '../types';
import QRCode from 'qrcode';

interface GoodsReceiptProps {
  products: Product[];
  categories: string[];
  locations: string[];
  onAddStock: (productId: string, quantity: number, location: string) => void;
}

interface LabelItem {
  id: string; // unique id for list
  product: Product;
  count: number;
  qrUrl: string;
}

export const GoodsReceipt: React.FC<GoodsReceiptProps> = ({ products, categories, locations, onAddStock }) => {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(locations[0] || '');
  const [quantity, setQuantity] = useState(1);
  
  // Print Queue
  const [printQueue, setPrintQueue] = useState<LabelItem[]>([]);
  
  const selectedProduct = products.find(p => p.id === selectedProductId);

  useEffect(() => {
    // Update default location if locations change
    if (locations.length > 0 && !locations.includes(selectedLocation)) {
      setSelectedLocation(locations[0]);
    }
  }, [locations]);

  const generateQr = async (text: string): Promise<string> => {
    try {
      return await QRCode.toDataURL(text, { width: 100, margin: 0 });
    } catch (e) {
      console.error(e);
      return '';
    }
  };

  const handleStockInOnly = () => {
    if (!selectedProduct || !selectedLocation) return;
    onAddStock(selectedProduct.id, quantity, selectedLocation);
    alert(`${selectedProduct.name} を ${quantity}点、${selectedLocation}に入庫しました。`);
    // Reset
    setSelectedProductId('');
    setQuantity(1);
  };

  const handleStockInAndLabel = async () => {
    if (!selectedProduct || !selectedLocation) return;
    
    // Add to stock first
    onAddStock(selectedProduct.id, quantity, selectedLocation);
    
    // Generate QR and add to print queue
    const url = await generateQr(selectedProduct.id);
    const newItem: LabelItem = {
      id: Date.now().toString(),
      product: selectedProduct,
      count: quantity,
      qrUrl: url
    };
    
    setPrintQueue(prev => [...prev, newItem]);
    alert(`${selectedProduct.name} を ${quantity}点、${selectedLocation}に入庫し、ラベルをキューに追加しました。`);
    
    // Reset
    setSelectedProductId('');
    setQuantity(1);
  };

  const handleLabelOnly = async () => {
    if (!selectedProduct) return;
    
    const url = await generateQr(selectedProduct.id);
    const newItem: LabelItem = {
      id: Date.now().toString(),
      product: selectedProduct,
      count: quantity,
      qrUrl: url
    };
    
    setPrintQueue(prev => [...prev, newItem]);
    alert(`${selectedProduct.name} のラベル ${quantity}枚をキューに追加しました。`);
    
    // Reset
    setSelectedProductId('');
    setQuantity(1);
  };

  const handleRemoveFromQueue = (index: number) => {
    const newQ = [...printQueue];
    newQ.splice(index, 1);
    setPrintQueue(newQ);
  };

  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* LEFT: Input Form */}
      <div className="space-y-6">
        {/* Unified Stock In & Label Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <span className="bg-japan-indigo text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            商品の選択・入庫・ラベル作成
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">対象商品選択</label>
              <select
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setPrintCount(1);
                }}
                className="wa-input w-full p-3 text-base"
              >
                <option value="">▼ 商品を選択してください</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.id} : {p.name}</option>
                ))}
              </select>
            </div>

            {selectedProduct && (
              <div className="p-4 bg-japan-paper rounded border border-japan-gold/30 text-sm space-y-2">
                 <div className="flex justify-between">
                   <span className="text-slate-500">現在総在庫:</span>
                   <span className="font-bold text-lg">{selectedProduct.quantity}</span>
                 </div>
                 <div className="flex justify-between border-t border-slate-200 pt-1">
                   <span className="text-slate-500">下代:</span>
                   <span>¥{selectedProduct.wholesalePrice.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-500">上代:</span>
                   <span>¥{selectedProduct.retailPrice.toLocaleString()}</span>
                 </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">入庫先 (場所)</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="wa-input w-full p-3 text-base"
              >
                {locations.map(loc => (
                   <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">入庫数量</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="wa-input w-full p-3 font-bold text-right"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={handleStockInAndLabel}
                disabled={!selectedProduct || !selectedLocation}
                className="bg-japan-red text-white py-3 px-4 rounded-lg hover:bg-rose-800 disabled:opacity-50 font-bold shadow-sm flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm">在庫追加・ラベル作成</span>
              </button>
              <button
                onClick={handleStockInOnly}
                disabled={!selectedProduct || !selectedLocation}
                className="bg-japan-indigo text-white py-3 px-4 rounded-lg hover:bg-slate-800 disabled:opacity-50 font-bold shadow-sm text-sm"
              >
                在庫追加のみ
              </button>
              <button
                onClick={handleLabelOnly}
                disabled={!selectedProduct}
                className="bg-white border-2 border-japan-indigo text-japan-indigo py-3 px-4 rounded-lg hover:bg-indigo-50 disabled:opacity-50 font-bold text-sm"
              >
                ラベル作成のみ
              </button>
            </div>
          </div>
        </div>

        {/* 2. Label Print Queue */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <span className="bg-japan-red text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
            ラベル印刷キュー
          </h2>

          {/* Queue List */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
            <div className="px-4 py-2 bg-slate-100 text-xs font-bold text-slate-500 border-b border-slate-200 flex justify-between">
              <span>印刷待機リスト ({printQueue.length}件)</span>
              <span>合計枚数: {printQueue.reduce((acc, item) => acc + item.count, 0)}枚</span>
            </div>
            <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {printQueue.length === 0 ? (
                 <li className="p-8 text-center text-slate-400 text-sm">リストは空です</li>
              ) : (
                printQueue.map((item, idx) => (
                  <li key={item.id} className="p-3 flex justify-between items-center bg-white hover:bg-slate-50">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="bg-slate-100 p-1 rounded"><img src={item.qrUrl} className="w-8 h-8" /></div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate w-40 md:w-64">{item.product.name}</div>
                        <div className="text-xs text-slate-500 flex gap-2">
                          <span>{item.product.id}</span>
                          <span>¥{item.product.retailPrice.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-japan-indigo bg-indigo-50 px-2 py-1 rounded">{item.count}枚</span>
                      <button onClick={() => handleRemoveFromQueue(idx)} className="text-slate-400 hover:text-red-500 p-1">
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
          
          <div className="mt-4 text-right">
             <button
                onClick={handlePrintAll}
                disabled={printQueue.length === 0}
                className="bg-japan-indigo text-white py-3 px-8 rounded-md hover:bg-slate-800 disabled:opacity-50 font-bold shadow-lg flex items-center gap-2 ml-auto"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                まとめて印刷する
              </button>
              <p className="text-xs text-slate-400 mt-2">※A4タックシール用紙 (44面/65面など) を推奨</p>
          </div>
        </div>
      </div>

      {/* RIGHT: Label Preview (and Print Area) */}
      <div className="bg-slate-800 p-8 rounded-xl flex flex-col items-center min-h-[600px] relative overflow-hidden shadow-inner">
         <div className="absolute top-4 left-4 text-slate-400 text-xs font-bold uppercase tracking-widest">印刷プレビュー</div>
         
         {printQueue.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-full text-slate-500 mt-20">
             <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
             <p>商品を追加するとプレビューが表示されます</p>
           </div>
         ) : (
           <div id="print-area" className="bg-white p-0 shadow-2xl w-full h-full box-border"> 
             {/* Grid Layout for Labels - optimized for 44-up (4 cols x 11 rows approx) */}
             <div className="grid grid-cols-4 gap-0 auto-rows-min">
               {printQueue.map((item) => (
                 // Item Count Loop
                 Array.from({ length: item.count }).map((_, i) => (
                   <div key={`${item.id}-${i}`} className="border border-slate-200 p-1 w-full h-[25.4mm] flex overflow-hidden relative break-inside-avoid page-break-inside-avoid">
                     {/* Compact QR */}
                     <div className="w-[18mm] flex-shrink-0 flex items-center justify-center">
                        <img src={item.qrUrl} alt="QR" className="w-full h-auto object-contain mix-blend-multiply" />
                     </div>
                     
                     {/* Compact Info */}
                     <div className="pl-1 flex-1 flex flex-col justify-center min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <div className="text-[8px] text-slate-500 font-mono leading-none truncate">{item.product.id}</div>
                          <div className="text-[6px] text-slate-400 leading-none truncate max-w-[20px]">{item.product.category}</div>
                        </div>
                        <div className={`font-bold leading-tight line-clamp-2 mb-0.5 h-[3em] ${
                          item.product.name.length > 20 ? 'text-[8px]' : 'text-[9px]'
                        }`}>{item.product.name}</div>
                        <div className="mt-auto text-right">
                           <span className="text-[8px] font-bold text-slate-600 mr-0.5">税込</span>
                           <span className={`font-black tracking-tighter ${
                             item.product.retailPrice >= 1000000 ? 'text-[9px]' :
                             item.product.retailPrice >= 100000 ? 'text-[11px]' :
                             'text-sm'
                           }`}>¥{item.product.retailPrice.toLocaleString()}</span>
                        </div>
                     </div>
                   </div>
                 ))
               ))}
             </div>
           </div>
         )}
      </div>
    </div>
  );
};
