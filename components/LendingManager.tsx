
import React, { useState, useMemo } from 'react';
import { Product, LendingRecord } from '../types';

interface LendingManagerProps {
  products: Product[];
  locations: string[];
  lendingRecords: LendingRecord[];
  onExtendReturnDate: (recordIds: string[], daysToAdd: number) => void;
}

export const LendingManager: React.FC<LendingManagerProps> = ({
  products,
  locations,
  lendingRecords,
  onExtendReturnDate
}) => {
  const [activeLocation, setActiveLocation] = useState<string>(locations[0] || '');
  const [selectedRecordIds, setSelectedRecordIds] = useState<Set<string>>(new Set());

  // Filter records for the active location and join with product info
  const activeRecords = useMemo(() => {
    return lendingRecords
      .filter(r => r.location === activeLocation && r.status === 'LENT')
      .map(r => {
        const product = products.find(p => p.id === r.productId);
        return { ...r, product };
      })
      .sort((a, b) => new Date(a.expectedReturnDate).getTime() - new Date(b.expectedReturnDate).getTime());
  }, [lendingRecords, activeLocation, products]);

  const handleToggleSelect = (id: string) => {
    const newSet = new Set(selectedRecordIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedRecordIds(newSet);
  };

  const handleSelectAll = () => {
    if (selectedRecordIds.size === activeRecords.length) {
      setSelectedRecordIds(new Set());
    } else {
      setSelectedRecordIds(new Set(activeRecords.map(r => r.id)));
    }
  };

  const handleExtend = (days: number) => {
    if (selectedRecordIds.size === 0) return;
    onExtendReturnDate(Array.from(selectedRecordIds), days);
    setSelectedRecordIds(new Set()); // Clear selection after action
  };

  // Helper to check overdue
  const isOverdue = (dateStr: string) => {
    const today = new Date();
    const returnDate = new Date(dateStr);
    return returnDate < today;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[600px] flex flex-col">
      {/* Header & Location Selection */}
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <div className="bg-japan-gold text-white p-1.5 rounded">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
             </svg>
          </div>
          貸出・委託在庫管理
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {locations.map(loc => (
            <button
              key={loc}
              onClick={() => {
                setActiveLocation(loc);
                setSelectedRecordIds(new Set());
              }}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                activeLocation === loc
                  ? 'border-japan-indigo bg-indigo-50 text-japan-indigo shadow-md transform scale-[1.02]'
                  : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="font-bold text-base leading-tight">{loc}</div>
              <div className="mt-2 text-xs font-medium flex justify-between items-center">
                <span>貸出中:</span>
                <span className={`px-2 py-0.5 rounded-full font-bold ${
                  lendingRecords.filter(r => r.location === loc && r.status === 'LENT').length > 0 
                  ? 'bg-white text-japan-indigo border border-indigo-100' 
                  : 'text-slate-400'
                }`}>
                  {lendingRecords.filter(r => r.location === loc && r.status === 'LENT').length} 点
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 bg-slate-50/50">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="text-sm font-medium text-slate-600">
               選択中: <span className="text-japan-indigo font-bold text-lg">{selectedRecordIds.size}</span> 点
             </div>
          </div>
          
          <div className="flex gap-2 items-center">
             <span className="text-xs font-bold text-slate-400 uppercase mr-2">返却期限延長:</span>
             <button
               onClick={() => handleExtend(7)}
               disabled={selectedRecordIds.size === 0}
               className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded hover:bg-slate-50 hover:text-japan-indigo disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               + 1週間
             </button>
             <button
               onClick={() => handleExtend(14)}
               disabled={selectedRecordIds.size === 0}
               className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded hover:bg-slate-50 hover:text-japan-indigo disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               + 2週間
             </button>
             <button
               onClick={() => handleExtend(30)}
               disabled={selectedRecordIds.size === 0}
               className="px-4 py-2 bg-japan-indigo text-white text-sm font-bold rounded hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
             >
               + 1ヶ月
             </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 w-12 text-center">
                  <input 
                    type="checkbox" 
                    checked={activeRecords.length > 0 && selectedRecordIds.size === activeRecords.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-japan-indigo focus:ring-japan-indigo w-4 h-4"
                  />
                </th>
                <th className="px-4 py-3 font-bold">商品情報</th>
                <th className="px-4 py-3 font-bold">貸出日</th>
                <th className="px-4 py-3 font-bold">返却予定日</th>
                <th className="px-4 py-3 font-bold text-right">金額 (上代)</th>
                <th className="px-4 py-3 font-bold text-center">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    この場所への貸出商品はありません。
                  </td>
                </tr>
              ) : (
                activeRecords.map((record) => {
                  const isSelected = selectedRecordIds.has(record.id);
                  const overdue = isOverdue(record.expectedReturnDate);
                  return (
                    <tr 
                      key={record.id} 
                      onClick={() => handleToggleSelect(record.id)}
                      className={`cursor-pointer transition-colors hover:bg-indigo-50/30 ${isSelected ? 'bg-indigo-50/60' : ''}`}
                    >
                      <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(record.id)}
                          className="rounded border-slate-300 text-japan-indigo focus:ring-japan-indigo w-4 h-4"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-bold text-slate-800">{record.product?.name || '不明な商品'}</div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">{record.productId}</div>
                      </td>
                      <td className="px-4 py-4 font-mono text-slate-500">
                        {record.lentDate}
                      </td>
                      <td className="px-4 py-4">
                        <div className={`font-mono font-bold flex items-center gap-2 ${overdue ? 'text-red-600' : 'text-slate-700'}`}>
                          {record.expectedReturnDate}
                          {overdue && (
                            <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-[10px] rounded font-bold">期限切れ</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right text-slate-600 font-mono">
                         ¥{record.product?.retailPrice.toLocaleString() ?? '-'}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
                          貸出中
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
