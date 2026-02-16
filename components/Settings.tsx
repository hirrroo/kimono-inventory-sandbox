import React, { useState } from 'react';
import { Customer } from '../types';

interface SettingsProps {
  categories: string[];
  locations: string[];
  customers: Customer[];
  onAddCategory: (category: string) => void;
  onUpdateCategory: (oldCategory: string, newCategory: string) => void;
  onDeleteCategory: (category: string) => void;
  onAddLocation: (location: string) => void;
  onUpdateLocation: (oldLocation: string, newLocation: string) => void;
  onDeleteLocation: (location: string) => void;
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  categories,
  locations,
  customers,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddLocation,
  onUpdateLocation,
  onDeleteLocation,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer
}) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'locations' | 'customers'>('categories');
  
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editCatValue, setEditCatValue] = useState('');

  const [newLocation, setNewLocation] = useState('');
  const [editingLocation, setEditingLocation] = useState<string | null>(null);
  const [editLocValue, setEditLocValue] = useState('');

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', address: '' });
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // --- Category Handlers ---
  const handleAddCat = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      alert('そのカテゴリーは既に存在します。');
      return;
    }
    onAddCategory(newCategory.trim());
    setNewCategory('');
  };

  const startEditCat = (cat: string) => {
    setEditingCategory(cat);
    setEditCatValue(cat);
  };

  const saveEditCat = () => {
    if (!editCatValue.trim()) return;
    onUpdateCategory(editingCategory!, editCatValue.trim());
    setEditingCategory(null);
  };

  const handleDeleteCat = (cat: string) => {
    if (window.confirm(`カテゴリー "${cat}" を削除しますか？`)) {
      onDeleteCategory(cat);
    }
  };

  // --- Location Handlers ---
  const handleAddLoc = () => {
    if (!newLocation.trim()) return;
    if (locations.includes(newLocation.trim())) {
      alert('その場所は既に存在します。');
      return;
    }
    onAddLocation(newLocation.trim());
    setNewLocation('');
  };

  const startEditLoc = (loc: string) => {
    setEditingLocation(loc);
    setEditLocValue(loc);
  };

  const saveEditLoc = () => {
    if (!editLocValue.trim()) return;
    onUpdateLocation(editingLocation!, editLocValue.trim());
    setEditingLocation(null);
  };

  const handleDeleteLoc = (loc: string) => {
    if (window.confirm(`場所 "${loc}" を削除しますか？（在庫データも影響を受けます）`)) {
      onDeleteLocation(loc);
    }
  };

  // --- Customer Handlers ---
  const handleAddCustomer = () => {
    if (!newCustomer.name.trim()) {
      alert('得意先名を入力してください。');
      return;
    }
    const customer: Customer = {
      id: `C-${Date.now()}`,
      name: newCustomer.name.trim(),
      phone: newCustomer.phone.trim() || undefined,
      address: newCustomer.address.trim() || undefined,
    };
    onAddCustomer(customer);
    setNewCustomer({ name: '', phone: '', address: '' });
  };

  const startEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
  };

  const saveEditCustomer = () => {
    if (!editingCustomer || !editingCustomer.name.trim()) return;
    onUpdateCustomer(editingCustomer);
    setEditingCustomer(null);
  };

  const handleDeleteCustomer = (customer: Customer) => {
    if (window.confirm(`得意先 "${customer.name}" を削除しますか？`)) {
      onDeleteCustomer(customer.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex-1 px-6 py-4 font-bold transition-colors ${
              activeTab === 'categories'
                ? 'bg-japan-indigo text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              商品カテゴリー
            </div>
          </button>
          <button
            onClick={() => setActiveTab('locations')}
            className={`flex-1 px-6 py-4 font-bold transition-colors ${
              activeTab === 'locations'
                ? 'bg-japan-indigo text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              保管場所
            </div>
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`flex-1 px-6 py-4 font-bold transition-colors ${
              activeTab === 'customers'
                ? 'bg-japan-indigo text-white'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              得意先マスター
            </div>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">新規カテゴリー追加</h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCat()}
                    placeholder="例: 小物・装飾品"
                    className="wa-input flex-1 p-3"
                  />
                  <button
                    onClick={handleAddCat}
                    className="bg-japan-indigo text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 shadow-sm"
                  >
                    追加
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">登録済みカテゴリー ({categories.length}件)</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div key={cat} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg">
                      {editingCategory === cat ? (
                        <>
                          <input
                            type="text"
                            value={editCatValue}
                            onChange={(e) => setEditCatValue(e.target.value)}
                            className="wa-input flex-1 p-2"
                          />
                          <button onClick={saveEditCat} className="text-green-600 hover:text-green-800 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </button>
                          <button onClick={() => setEditingCategory(null)} className="text-slate-400 hover:text-slate-600 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 font-medium">{cat}</span>
                          <button onClick={() => startEditCat(cat)} className="text-blue-600 hover:text-blue-800 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button onClick={() => handleDeleteCat(cat)} className="text-red-500 hover:text-red-700 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Locations Tab */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">新規場所追加</h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddLoc()}
                    placeholder="例: 大阪支店"
                    className="wa-input flex-1 p-3"
                  />
                  <button
                    onClick={handleAddLoc}
                    className="bg-japan-indigo text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 shadow-sm"
                  >
                    追加
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">登録済み場所 ({locations.length}件)</h3>
                <div className="space-y-2">
                  {locations.map((loc) => (
                    <div key={loc} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg">
                      {editingLocation === loc ? (
                        <>
                          <input
                            type="text"
                            value={editLocValue}
                            onChange={(e) => setEditLocValue(e.target.value)}
                            className="wa-input flex-1 p-2"
                          />
                          <button onClick={saveEditLoc} className="text-green-600 hover:text-green-800 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </button>
                          <button onClick={() => setEditingLocation(null)} className="text-slate-400 hover:text-slate-600 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 font-medium">{loc}</span>
                          <button onClick={() => startEditLoc(loc)} className="text-blue-600 hover:text-blue-800 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button onClick={() => handleDeleteLoc(loc)} className="text-red-500 hover:text-red-700 p-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">新規得意先追加</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newCustomer.name}
                    onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                    placeholder="得意先名 *"
                    className="wa-input w-full p-3"
                  />
                  <input
                    type="text"
                    value={newCustomer.phone}
                    onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                    placeholder="電話番号（任意）"
                    className="wa-input w-full p-3"
                  />
                  <input
                    type="text"
                    value={newCustomer.address}
                    onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                    placeholder="住所（任意）"
                    className="wa-input w-full p-3"
                  />
                  <button
                    onClick={handleAddCustomer}
                    className="bg-japan-indigo text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 shadow-sm w-full"
                  >
                    追加
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">登録済み得意先 ({customers.length}件)</h3>
                <div className="space-y-2">
                  {customers.map((customer) => (
                    <div key={customer.id} className="bg-slate-50 p-4 rounded-lg">
                      {editingCustomer?.id === customer.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingCustomer.name}
                            onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                            placeholder="得意先名"
                            className="wa-input w-full p-2"
                          />
                          <input
                            type="text"
                            value={editingCustomer.phone || ''}
                            onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                            placeholder="電話番号"
                            className="wa-input w-full p-2"
                          />
                          <input
                            type="text"
                            value={editingCustomer.address || ''}
                            onChange={(e) => setEditingCustomer({ ...editingCustomer, address: e.target.value })}
                            placeholder="住所"
                            className="wa-input w-full p-2"
                          />
                          <div className="flex gap-2">
                            <button onClick={saveEditCustomer} className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700">
                              保存
                            </button>
                            <button onClick={() => setEditingCustomer(null)} className="flex-1 bg-slate-300 text-slate-700 px-4 py-2 rounded-lg font-bold hover:bg-slate-400">
                              キャンセル
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-bold text-lg mb-1">{customer.name}</div>
                            {customer.phone && (
                              <div className="text-sm text-slate-600 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                {customer.phone}
                              </div>
                            )}
                            {customer.address && (
                              <div className="text-sm text-slate-600 flex items-center gap-1 mt-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                {customer.address}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => startEditCustomer(customer)} className="text-blue-600 hover:text-blue-800 p-2">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                            <button onClick={() => handleDeleteCustomer(customer)} className="text-red-500 hover:text-red-700 p-2">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
