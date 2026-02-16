
import React, { useMemo } from 'react';
import { Product, SalesSlip, ProcurementType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  products: Product[];
  salesHistory: SalesSlip[];
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  products, 
  salesHistory
}) => {
  
  // KPI Calculations (Alert when stock is BELOW reorder point)
  const lowStockItems = products.filter(p => p.quantity < p.minStockLevel);
  const totalSalesValue = salesHistory.reduce((sum, slip) => sum + slip.totalWholesale, 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.wholesalePrice * p.quantity), 0);
  
  // Chart Data Preparation
  const salesData = useMemo(() => {
    // Aggregate sales by date (simple version)
    const data: Record<string, number> = {};
    salesHistory.forEach(slip => {
      data[slip.date] = (data[slip.date] || 0) + slip.totalWholesale;
    });
    return Object.keys(data).sort().slice(-7).map(date => ({
      date: date.slice(5), // remove year
      sales: data[date]
    }));
  }, [salesHistory]);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <div className="text-slate-400 text-xs font-bold uppercase mb-1">今月の売上 (下代ベース)</div>
          <div className="text-3xl font-bold text-japan-indigo">¥{totalSalesValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <div className="text-slate-400 text-xs font-bold uppercase mb-1">在庫資産合計 (下代)</div>
          <div className="text-3xl font-bold text-japan-indigo">¥{totalInventoryValue.toLocaleString()}</div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 border-l-4 border-l-japan-red">
          <div className="text-slate-400 text-xs font-bold uppercase mb-1">発注推奨品目数</div>
          <div className="text-3xl font-bold text-japan-red flex items-baseline gap-1">
            {lowStockItems.length} <span className="text-sm text-slate-400 font-medium">品目</span>
          </div>
        </div>
         <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <div className="text-slate-400 text-xs font-bold uppercase mb-1">全商品数</div>
          <div className="text-3xl font-bold text-japan-indigo">{products.length}</div>
        </div>
      </div>

      {/* Low Stock Alert List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="w-2 h-6 bg-japan-red rounded-sm"></span>
              発注・補充アラート
            </h3>
          </div>
          {lowStockItems.length === 0 ? (
            <div className="text-slate-400 text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              現在、発注が必要な商品はありません。
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase text-left">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">商品</th>
                    <th className="px-4 py-3 text-center">区分</th>
                    <th className="px-4 py-3 text-right">現在庫</th>
                    <th className="px-4 py-3 text-right">発注点</th>
                    <th className="px-4 py-3 text-right rounded-r-lg">不足数</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map(item => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium">
                        <span className="text-slate-400 mr-2 font-mono text-xs">{item.id}</span>
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${item.procurementType === ProcurementType.CONSIGNMENT ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'}`}>
                          {item.procurementType === ProcurementType.CONSIGNMENT ? '委託' : '発注'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-japan-red font-bold text-lg">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-slate-500">{item.minStockLevel}</td>
                      <td className="px-4 py-3 text-right font-bold text-slate-800">
                        {Math.max(0, item.minStockLevel - item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      {/* Sales Trend Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
           <span className="w-2 h-6 bg-japan-blue rounded-sm"></span>
           週間売上推移
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <Tooltip 
                cursor={{fill: '#f1f5f9'}}
                contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                itemStyle={{color: '#1e293b', fontWeight: 'bold'}}
              />
              <Bar dataKey="sales" fill="#2e4c6d" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
