
import React, { useState, useEffect } from 'react';
import { Product, SalesSlipItem, ProcurementType, Customer } from '../types';

interface SalesSlipFormProps {
  products: Product[];
  customers: Customer[];
  onSubmit: (customerName: string, items: SalesSlipItem[]) => void;
}

export const SalesSlipForm: React.FC<SalesSlipFormProps> = ({ products, customers, onSubmit }) => {
  const [customerName, setCustomerName] = useState('ご来客者様');
  const [currentItemId, setCurrentItemId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<SalesSlipItem[]>([]);

  // Derived state for selected product info to display preview
  const selectedProduct = products.find(p => p.id === currentItemId);

  const handleAddItem = () => {
    if (!selectedProduct) return;
    if (quantity <= 0) return;

    const newItem: SalesSlipItem = {
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity: quantity,
      wholesalePrice: selectedProduct.wholesalePrice,
      retailPrice: selectedProduct.retailPrice,
    };

    setCart([...cart, newItem]);
    // Reset item inputs
    setCurrentItemId('');
    setQuantity(1);
  };

  const handleRemoveItem = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const handleSubmit = () => {
    if (!customerName || cart.length === 0) return;
    onSubmit(customerName, cart);
    setCustomerName('');
    setCart([]);
  };

  const totalWholesale = cart.reduce((sum, item) => sum + (item.wholesalePrice * item.quantity), 0);
  const totalRetail = cart.reduce((sum, item) => sum + (item.retailPrice * item.quantity), 0);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
        <div className="bg-japan-red text-white p-1.5 rounded">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        売上伝票作成 (帳合)
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">得意先名</label>
          <div className="flex gap-2">
            <select
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="wa-input flex-1 p-3 text-base"
            >
              {customers.map(customer => (
                <option key={customer.id} value={customer.name}>
                  {customer.name}
                </option>
              ))}
              <option value="__custom__">-- その他（入力） --</option>
            </select>
            {customerName === '__custom__' && (
              <input
                type="text"
                placeholder="得意先名を入力"
                onChange={(e) => setCustomerName(e.target.value)}
                className="wa-input flex-1 p-3 text-base"
                autoFocus
              />
            )}
          </div>
        </div>
      </div>

      <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 mb-6">
        <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
           <span className="w-2 h-2 bg-japan-indigo rounded-full"></span> 商品明細の追加
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs text-slate-500 mb-1">商品選択</label>
            <select
              value={currentItemId}
              onChange={(e) => setCurrentItemId(e.target.value)}
              className="wa-input w-full p-3 text-sm"
            >
              <option value="">商品を選択してください</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.id} : {p.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-500 mb-1">数量</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              className="wa-input w-full p-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-slate-500 mb-1">単価(下代/上代)</label>
            <div className="text-xs text-slate-700 py-3 bg-white px-3 rounded border border-slate-200 h-[46px] flex items-center">
              {selectedProduct ? (
                <div className="leading-tight">
                  <div className="font-bold text-slate-800">¥{selectedProduct.wholesalePrice.toLocaleString()}</div>
                  <div className="text-[10px] text-slate-400">¥{selectedProduct.retailPrice.toLocaleString()}</div>
                </div>
              ) : '-'}
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              onClick={handleAddItem}
              disabled={!selectedProduct}
              className="w-full bg-japan-indigo text-white py-3 px-4 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-bold shadow-md"
            >
              明細に追加
            </button>
          </div>
        </div>
      </div>

      {/* Cart Table */}
      {cart.length > 0 && (
        <div className="mb-6 overflow-x-auto border rounded-lg border-slate-200">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-100">
              <tr>
                <th className="px-4 py-3 font-bold">品番</th>
                <th className="px-4 py-3 font-bold">商品名</th>
                <th className="px-4 py-3 text-right font-bold">下代単価</th>
                <th className="px-4 py-3 text-right font-bold text-slate-400">上代単価</th>
                <th className="px-4 py-3 text-right font-bold">数量</th>
                <th className="px-4 py-3 text-right font-bold">下代計</th>
                <th className="px-4 py-3 text-center font-bold">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {cart.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-slate-500">{item.productId}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.productName}</td>
                  <td className="px-4 py-3 text-right">¥{item.wholesalePrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-slate-400">¥{item.retailPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold">{item.quantity}</td>
                  <td className="px-4 py-3 text-right font-bold text-japan-indigo">¥{(item.wholesalePrice * item.quantity).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleRemoveItem(index)}
                      className="text-slate-400 hover:text-japan-red transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
              <tr>
                <td colSpan={5} className="px-4 py-4 text-right text-sm">合計 (下代):</td>
                <td className="px-4 py-4 text-right text-xl text-japan-indigo">¥{totalWholesale.toLocaleString()}</td>
                <td></td>
              </tr>
               <tr>
                <td colSpan={5} className="px-4 py-2 text-right text-xs font-normal text-slate-500">合計 (上代参考):</td>
                <td className="px-4 py-2 text-right text-xs font-normal text-slate-500">¥{totalRetail.toLocaleString()}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={cart.length === 0 || !customerName}
          className="bg-japan-red text-white py-4 px-10 rounded-lg shadow-lg hover:bg-rose-800 disabled:opacity-50 disabled:shadow-none transition-all font-bold text-lg flex items-center gap-2 transform hover:scale-[1.02]"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          伝票確定・在庫引当
        </button>
      </div>
    </div>
  );
};
