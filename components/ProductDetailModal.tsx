import React, { useMemo } from 'react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Product, Transaction, TransactionType } from '../types';

interface ProductDetailModalProps {
  product: Product;
  transactions: Transaction[];
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, transactions, onClose }) => {
  // Filter transactions for this product
  const productTransactions = useMemo(() => {
    return transactions
      .filter(t => t.productId === product.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, product.id]);

  // Calculate stock and sales trends
  const chartData = useMemo(() => {
    if (productTransactions.length === 0) {
      // No transactions, just show current stock
      return [{ 
        date: new Date().toISOString().split('T')[0], 
        baseStock: product.quantity, 
        purchaseStock: 0,
        sales: 0 
      }];
    }

    // Group transactions by date and calculate daily totals
    const dailyData = new Map<string, { sales: number; purchases: number; adjustments: number }>();
    
    productTransactions.forEach(tx => {
      if (!dailyData.has(tx.date)) {
        dailyData.set(tx.date, { sales: 0, purchases: 0, adjustments: 0 });
      }
      
      const day = dailyData.get(tx.date)!;
      
      if (tx.type === TransactionType.SALE) {
        day.sales += Math.abs(tx.quantity);
      } else if (tx.type === TransactionType.PURCHASE) {
        day.purchases += tx.quantity;
      } else if (tx.type === TransactionType.ADJUSTMENT) {
        day.adjustments += tx.quantity;
      }
    });

    // Calculate starting stock by working backwards from current stock
    let startStock = product.quantity;
    
    // Reverse calculate: current - all transactions = starting stock
    productTransactions.forEach(tx => {
      startStock -= tx.quantity; // Reverse the transaction
    });

    // Build timeline data going forward
    const dates = Array.from(new Set(productTransactions.map(t => t.date))).sort();
    const data: { date: string; baseStock: number; purchaseStock: number; sales: number }[] = [];
    
    let currentStock = startStock;
    
    dates.forEach(date => {
      const day = dailyData.get(date)!;
      
      // Stock at the start of the day (before any transactions)
      const stockBeforeTransactions = currentStock;
      
      // Apply transactions for this day
      currentStock += day.purchases + day.adjustments - day.sales;
      
      // For display: base stock (blue) + purchase stock (dark blue)
      data.push({
        date,
        baseStock: Math.max(0, stockBeforeTransactions), // Base inventory (light blue)
        purchaseStock: day.purchases > 0 ? day.purchases : 0, // Purchase increase (dark blue)
        sales: day.sales, // Sales (red line)
      });
    });

    // Add current date if not in the data
    const today = new Date().toISOString().split('T')[0];
    if (data.length === 0 || data[data.length - 1].date !== today) {
      data.push({ 
        date: today, 
        baseStock: product.quantity, 
        purchaseStock: 0,
        sales: 0 
      });
    }
    
    return data;
  }, [productTransactions, product.quantity]);

  // Transaction summary
  const summary = useMemo(() => {
    const totalSales = productTransactions
      .filter(t => t.type === TransactionType.SALE)
      .reduce((sum, t) => sum + Math.abs(t.quantity), 0);
    
    const totalPurchases = productTransactions
      .filter(t => t.type === TransactionType.PURCHASE)
      .reduce((sum, t) => sum + t.quantity, 0);
    
    const totalAdjustments = productTransactions
      .filter(t => t.type === TransactionType.ADJUSTMENT)
      .reduce((sum, t) => sum + t.quantity, 0);
    
    return { totalSales, totalPurchases, totalAdjustments };
  }, [productTransactions]);

  // Recent transactions (last 10)
  const recentTransactions = useMemo(() => {
    return [...productTransactions].reverse().slice(0, 10);
  }, [productTransactions]);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-japan-indigo text-white p-4 sm:p-6 rounded-t-2xl flex justify-between items-start z-10">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold mb-1 truncate">{product.name}</h2>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-white/20 px-2 py-1 rounded">品番: {product.id}</span>
              <span className="bg-white/20 px-2 py-1 rounded">{product.category}</span>
              <span className="bg-white/20 px-2 py-1 rounded">{product.procurementType}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-blue-50 p-3 sm:p-4 rounded-lg border border-blue-200">
              <div className="text-xs sm:text-sm text-blue-600 font-bold mb-1">現在庫</div>
              <div className="text-xl sm:text-2xl font-black text-blue-900">{product.quantity}</div>
            </div>
            <div className="bg-red-50 p-3 sm:p-4 rounded-lg border border-red-200">
              <div className="text-xs sm:text-sm text-red-600 font-bold mb-1">発注点</div>
              <div className="text-xl sm:text-2xl font-black text-red-900">{product.minStockLevel}</div>
            </div>
            <div className="bg-green-50 p-3 sm:p-4 rounded-lg border border-green-200">
              <div className="text-xs sm:text-sm text-green-600 font-bold mb-1">累計仕入</div>
              <div className="text-xl sm:text-2xl font-black text-green-900">{summary.totalPurchases}</div>
            </div>
            <div className="bg-purple-50 p-3 sm:p-4 rounded-lg border border-purple-200">
              <div className="text-xs sm:text-sm text-purple-600 font-bold mb-1">累計販売</div>
              <div className="text-xl sm:text-2xl font-black text-purple-900">{summary.totalSales}</div>
            </div>
          </div>

          {/* Combined Stock and Sales Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-japan-indigo" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              在庫・売上推移グラフ
            </h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={450}>
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return `${date.getMonth() + 1}/${date.getDate()}`;
                    }}
                  />
                  <YAxis 
                    tick={{ fontSize: 11 }}
                    label={{ value: '数量', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                  />
                  <Tooltip 
                    labelFormatter={(value) => `日付: ${value}`}
                    formatter={(value: number, name: string) => {
                      if (name === '基本在庫') return [value, '基本在庫'];
                      if (name === '仕入増加') return [value, '仕入増加'];
                      if (name === '販売数') return [value, '売上'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <ReferenceLine 
                    y={product.minStockLevel} 
                    stroke="#ef4444" 
                    strokeDasharray="5 5" 
                    strokeWidth={2}
                    label={{ 
                      value: `発注点 (${product.minStockLevel})`, 
                      position: 'right', 
                      fill: '#ef4444', 
                      fontSize: 11,
                      fontWeight: 'bold'
                    }}
                  />
                  {/* Stacked Bars for Stock */}
                  <Bar 
                    dataKey="baseStock" 
                    stackId="stock"
                    fill="#60a5fa"
                    name="基本在庫"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar 
                    dataKey="purchaseStock" 
                    stackId="stock"
                    fill="#1e3a8a"
                    name="仕入増加"
                    radius={[4, 4, 0, 0]}
                  />
                  {/* Line for Sales */}
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#be123c" 
                    strokeWidth={3}
                    name="販売数" 
                    dot={{ r: 5, fill: '#be123c', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 py-8">
                トランザクションデータがありません
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-japan-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              最近のトランザクション（最新10件）
            </h3>
            {recentTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="text-left p-2 sm:p-3 font-bold text-slate-600">日付</th>
                      <th className="text-left p-2 sm:p-3 font-bold text-slate-600">種別</th>
                      <th className="text-right p-2 sm:p-3 font-bold text-slate-600">数量</th>
                      <th className="text-left p-2 sm:p-3 font-bold text-slate-600">場所</th>
                      <th className="text-left p-2 sm:p-3 font-bold text-slate-600">備考</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="p-2 sm:p-3 text-slate-600">{tx.date}</td>
                        <td className="p-2 sm:p-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            tx.type === TransactionType.SALE ? 'bg-red-100 text-red-700' :
                            tx.type === TransactionType.PURCHASE ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className={`p-2 sm:p-3 text-right font-mono font-bold ${
                          tx.quantity > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {tx.quantity > 0 ? '+' : ''}{tx.quantity}
                        </td>
                        <td className="p-2 sm:p-3 text-slate-600">{tx.location}</td>
                        <td className="p-2 sm:p-3 text-slate-400 text-xs">{tx.memo || tx.relatedDocumentId || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                トランザクション履歴がありません
              </div>
            )}
          </div>

          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

