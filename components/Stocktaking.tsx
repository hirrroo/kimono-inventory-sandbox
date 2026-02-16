
import React, { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Product } from '../types';

interface StocktakingProps {
  products: Product[];
  locations: string[];
  onCommitInventory: (counts: Record<string, number>, location: string) => void;
}

export const Stocktaking: React.FC<StocktakingProps> = ({ products, locations, onCommitInventory }) => {
  const [selectedLocation, setSelectedLocation] = useState(locations[0] || '');
  const [scanInput, setScanInput] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [lastScannedId, setLastScannedId] = useState<string | null>(null);
  const [isCameraMode, setIsCameraMode] = useState(false); // Always start with manual input
  const [isCameraReady, setIsCameraReady] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const cameraElementId = 'barcode-reader';

  // Update default loc
  useEffect(() => {
    if (locations.length > 0 && !locations.includes(selectedLocation)) {
      setSelectedLocation(locations[0]);
    }
  }, [locations]);

  // Start camera when camera mode is enabled
  useEffect(() => {
    if (isCameraMode && !isCameraReady) {
      startCamera();
    } else if (!isCameraMode && isCameraReady) {
      stopCamera();
    }
  }, [isCameraMode]);

  // Keep focus on scan input mostly, but allow manual edit (only in manual mode)
  useEffect(() => {
    if (!isCameraMode) {
      const focusInterval = setInterval(() => {
         // Only auto-focus if not editing quantity
         if (document.activeElement !== qtyInputRef.current) {
           inputRef.current?.focus();
         }
      }, 2000);
      return () => clearInterval(focusInterval);
    }
  }, [isCameraMode]);

  // Camera cleanup on unmount
  useEffect(() => {
    return () => {
      // Cleanup function - stop camera on unmount
      if (html5QrCodeRef.current) {
        try {
          if (isCameraReady) {
            html5QrCodeRef.current.stop().catch(console.error);
          }
          // Don't call clear in cleanup as it might cause race conditions
          html5QrCodeRef.current = null;
        } catch (err) {
          console.error('Cleanup error:', err);
        }
      }
    };
  }, [isCameraReady]);

  const startCamera = async () => {
    try {
      // Check if running on HTTPS or localhost
      const isSecure = window.location.protocol === 'https:' || 
                       window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1';
      
      if (!isSecure) {
        alert('カメラを使用するにはHTTPS接続が必要です。\n現在のURL: ' + window.location.href);
        return;
      }

      // Check if camera permission is available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          // Request camera permission first
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } 
          });
          // Stop the test stream immediately
          stream.getTracks().forEach(track => track.stop());
        } catch (permErr: any) {
          console.error('カメラ許可エラー:', permErr);
          let message = 'カメラへのアクセスが拒否されました。\n\n';
          
          if (permErr.name === 'NotAllowedError' || permErr.name === 'PermissionDeniedError') {
            message += '【対処方法】\n';
            message += '1. ブラウザのアドレスバー横のカメラアイコンをタップ\n';
            message += '2. カメラの許可を「許可」に変更\n';
            message += '3. ページを再読み込み';
          } else if (permErr.name === 'NotFoundError' || permErr.name === 'DevicesNotFoundError') {
            message += 'カメラが見つかりませんでした。\nデバイスにカメラが搭載されているか確認してください。';
          } else if (permErr.name === 'NotReadableError' || permErr.name === 'TrackStartError') {
            message += 'カメラが他のアプリケーションで使用中の可能性があります。\n他のカメラアプリを閉じてから再度お試しください。';
          } else {
            message += 'エラー: ' + permErr.message;
          }
          
          alert(message);
          return;
        }
      } else {
        alert('このブラウザはカメラアクセスに対応していません。\n最新版のChrome、Safari、またはEdgeをお使いください。');
        return;
      }
      
      // First set camera mode to true so the DOM element is rendered
      setIsCameraMode(true);
      
      // Wait for DOM to be ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Check if element exists
      const element = document.getElementById(cameraElementId);
      if (!element) {
        throw new Error('Camera container element not found');
      }

      // Stop any existing camera before starting a new one
      if (html5QrCodeRef.current) {
        try {
          if (isCameraReady) {
            await html5QrCodeRef.current.stop();
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          html5QrCodeRef.current.clear();
        } catch (err) {
          console.log('Clearing previous camera instance');
        }
        html5QrCodeRef.current = null;
      }
      
      // Create new instance
      html5QrCodeRef.current = new Html5Qrcode(cameraElementId);

      const config = { 
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        // Support multiple formats including barcodes
        formatsToSupport: [
          0, // QR_CODE
          8, // CODE_128
          9, // CODE_39
          10, // CODE_93
          11, // EAN_8
          12, // EAN_13
        ]
      };

      await html5QrCodeRef.current.start(
        { facingMode: "environment" }, // Use back camera
        config,
        (decodedText) => {
          // On successful scan
          handleCameraScan(decodedText);
        },
        (errorMessage) => {
          // Scan error (too frequent, ignore most)
        }
      );

      setIsCameraReady(true);
    } catch (err: any) {
      console.error('カメラ起動エラー:', err);
      alert('カメラの初期化に失敗しました。\n\nエラー: ' + (err.message || err) + '\n\nページを再読み込みしてもう一度お試しください。');
      setIsCameraMode(false);
      setIsCameraReady(false);
    }
  };

  const stopCamera = async () => {
    try {
      if (html5QrCodeRef.current) {
        const scanner = html5QrCodeRef.current;
        
        // Check if scanner is running before stopping
        if (isCameraReady) {
          await scanner.stop();
          // Wait a bit for stop to complete
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Clear the scanner instance
        try {
          scanner.clear();
        } catch (clearErr) {
          // Ignore clear errors as the scanner might already be cleared
          console.log('Scanner already cleared');
        }
        
        // Reset the ref
        html5QrCodeRef.current = null;
      }
      setIsCameraReady(false);
      setIsCameraMode(false);
    } catch (err) {
      console.error('カメラ停止エラー:', err);
      // Force reset even on error
      setIsCameraReady(false);
      setIsCameraMode(false);
      html5QrCodeRef.current = null;
    }
  };

  const handleCameraScan = (code: string) => {
    const product = products.find(p => p.id === code);
    if (product) {
      const currentCount = counts[code] || 0;
      const newCount = currentCount + 1;
      
      setCounts(prev => ({
        ...prev,
        [code]: newCount
      }));
      setLastScannedId(code);
      
      // Play success sound/vibration
      if (navigator.vibrate) {
        navigator.vibrate(100);
      }
    }
  };

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = scanInput.trim();
    if (!code) return;

    const product = products.find(p => p.id === code);
    if (product) {
      // CONTINUOUS SCAN LOGIC: Increment if exists, set to 1 if new
      const currentCount = counts[code] || 0;
      const newCount = currentCount + 1;
      
      setCounts(prev => ({
        ...prev,
        [code]: newCount
      }));
      setLastScannedId(code);
      setScanInput('');
    } else {
      alert(`商品コード「${code}」は見つかりませんでした。`);
      setScanInput('');
    }
  };

  const handleManualQtyChange = (val: string) => {
    if (lastScannedId) {
       const num = parseInt(val);
       if (!isNaN(num)) {
         setCounts(prev => ({...prev, [lastScannedId]: num}));
       } else if (val === '') {
         setCounts(prev => ({...prev, [lastScannedId]: 0}));
       }
    }
  };

  // Filter products to show only those that have been scanned or have stock IN THE SELECTED LOCATION
  const activeProducts = products.filter(p => (p.stockByLocation[selectedLocation] || 0) > 0 || counts[p.id] !== undefined);

  const getDifference = (product: Product) => {
    const actual = counts[product.id] || 0;
    const system = product.stockByLocation[selectedLocation] || 0;
    return actual - system;
  };

  const handleCommit = () => {
    if (!selectedLocation) return;
    const confirmMsg = `場所: ${selectedLocation}\n現在の「棚卸数」でシステム在庫を上書きします。よろしいですか？`;
    if (window.confirm(confirmMsg)) {
      onCommitInventory(counts, selectedLocation);
      setCounts({});
      setLastScannedId(null);
    }
  };

  const lastProduct = lastScannedId ? products.find(p => p.id === lastScannedId) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-6 h-full">
      
      {/* LEFT: SCANNER & ACTIVE CARD (Mobile Optimized) */}
      <div className="lg:col-span-5 flex flex-col gap-3 sm:gap-4">
        
        {/* 0. Location Selector */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">棚卸実施場所</label>
           <select
             value={selectedLocation}
             onChange={async (e) => {
               if (Object.keys(counts).length > 0 && !window.confirm("場所を変更すると現在のスキャンデータはリセットされます。よろしいですか？")) return;
               if (isCameraMode) {
                 await stopCamera();
               }
               setSelectedLocation(e.target.value);
               setCounts({});
               setLastScannedId(null);
             }}
             className="wa-input w-full p-3 text-lg font-bold"
           >
             {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
             ))}
           </select>
        </div>

        {/* 1. Scan Area */}
        <div className="bg-japan-indigo p-4 sm:p-6 rounded-xl shadow-lg text-white">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-indigo-200 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
              {isCameraMode ? 'カメラスキャン' : 'バーコードスキャン'}
            </label>
            <button
              onClick={() => {
                if (isCameraMode) {
                  stopCamera();
                } else {
                  startCamera();
                }
              }}
              disabled={!selectedLocation}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
            >
              {isCameraMode ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  手入力に切替
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  カメラに切替
                </>
              )}
            </button>
          </div>

          {isCameraMode ? (
            <div className="relative">
              <div id={cameraElementId} className="rounded-lg overflow-hidden w-full"></div>
              <p className="text-xs text-indigo-300 mt-2 text-center">バーコードまたはQRコードをカメラに向けてください</p>
            </div>
          ) : (
            <>
              <form onSubmit={handleScan} className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="コード入力またはスキャン"
                  className="wa-input w-full p-4 pl-12 rounded-lg text-xl font-mono font-bold shadow-inner border-none"
                  autoComplete="off"
                  inputMode="numeric"
                  disabled={!selectedLocation}
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </div>
              </form>
              <p className="text-xs text-indigo-300 mt-2 text-center">バーコードリーダー、またはキーボード入力</p>
            </>
          )}
        </div>

        {/* 2. Active Card (Last Scanned) */}
        {lastProduct ? (
          <div className="bg-white rounded-xl border-2 border-japan-gold shadow-xl p-4 sm:p-6 flex flex-col gap-3 sm:gap-4 animate-fade-in">
             <div className="flex justify-between items-start">
               <div className="flex-1 min-w-0">
                 <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">最終スキャン</div>
                 <h3 className="text-lg sm:text-xl font-bold text-slate-800 leading-tight truncate">{lastProduct.name}</h3>
                 <div className="text-slate-500 font-mono mt-1 text-sm">{lastProduct.id}</div>
               </div>
               <div className="bg-japan-gold text-white px-2 sm:px-3 py-1 rounded text-xs font-bold flex-shrink-0">編集中</div>
             </div>

             <div className="flex items-center gap-2 sm:gap-4 bg-yellow-50 p-3 sm:p-4 rounded-lg border border-yellow-100">
                <div className="flex-1 min-w-0">
                  <label className="block text-xs font-bold text-slate-500 mb-1 text-center">棚卸数量</label>
                  <input
                    ref={qtyInputRef}
                    type="number"
                    value={counts[lastProduct.id] || ''}
                    onChange={(e) => handleManualQtyChange(e.target.value)}
                    className="wa-input w-full text-center text-3xl sm:text-4xl font-black h-16 sm:h-20 rounded-lg border-slate-300 shadow-sm p-2"
                    onFocus={(e) => e.target.select()}
                  />
                </div>
                <div className="flex flex-col gap-2">
                   <button 
                     onClick={() => setCounts(prev => ({...prev, [lastProduct.id]: (prev[lastProduct.id]||0) + 1}))}
                     className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-white border border-slate-200 shadow hover:bg-slate-50 active:scale-95 transition-transform flex items-center justify-center text-xl sm:text-2xl font-bold text-japan-indigo"
                   >
                     +
                   </button>
                   <button 
                     onClick={() => setCounts(prev => ({...prev, [lastProduct.id]: Math.max(0, (prev[lastProduct.id]||0) - 1)}))}
                     className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-white border border-slate-200 shadow hover:bg-slate-50 active:scale-95 transition-transform flex items-center justify-center text-xl sm:text-2xl font-bold text-slate-400"
                   >
                     -
                   </button>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="text-center p-2 bg-slate-50 rounded">
                   <div className="text-[10px] sm:text-xs text-slate-400">システム在庫</div>
                   <div className="font-bold text-base sm:text-lg">{lastProduct.stockByLocation[selectedLocation] || 0}</div>
                </div>
                <div className="text-center p-2 bg-slate-50 rounded">
                   <div className="text-[10px] sm:text-xs text-slate-400">差異</div>
                   <div className={`font-bold text-base sm:text-lg ${getDifference(lastProduct) !== 0 ? 'text-red-600' : 'text-green-600'}`}>
                     {getDifference(lastProduct) > 0 ? '+' : ''}{getDifference(lastProduct)}
                   </div>
                </div>
             </div>
          </div>
        ) : (
          <div className="bg-white/50 rounded-xl border-2 border-dashed border-slate-300 p-6 sm:p-8 flex items-center justify-center text-slate-400 text-center min-h-[200px] sm:min-h-[250px]">
            <div>
              <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
              <p className="text-sm sm:text-base">スキャン待ち...</p>
            </div>
          </div>
        )}

        <button
            onClick={handleCommit}
            disabled={Object.keys(counts).length === 0 || !selectedLocation}
            className="w-full bg-japan-red text-white py-4 sm:py-5 rounded-xl shadow-lg hover:bg-rose-800 active:scale-98 disabled:opacity-50 text-lg sm:text-xl font-bold flex items-center justify-center gap-2 sm:gap-3 mt-auto transition-transform"
          >
            <span>棚卸確定・完了</span>
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </button>
      </div>

      {/* RIGHT: TABLE LIST */}
      <div className="lg:col-span-7 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[400px] sm:h-[500px] lg:h-auto">
        <div className="p-3 sm:p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center sticky top-0 z-10">
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">集計リスト ({selectedLocation})</h3>
          <span className="text-[10px] sm:text-xs bg-slate-200 px-2 py-1 rounded text-slate-600">
            {Object.keys(counts).length} 品目
          </span>
        </div>
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-xs sm:text-sm text-left text-slate-600">
            <thead className="text-[10px] sm:text-xs text-slate-500 bg-white border-b border-slate-100 sticky top-0">
              <tr>
                <th className="px-2 sm:px-4 py-2">商品情報</th>
                <th className="px-2 sm:px-4 py-2 text-right w-12 sm:w-16">帳簿</th>
                <th className="px-2 sm:px-4 py-2 text-right w-14 sm:w-20">実数</th>
                <th className="px-2 sm:px-4 py-2 text-center w-10 sm:w-16">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {activeProducts.map(p => {
                const diff = getDifference(p);
                const actual = counts[p.id] || 0;
                const hasScan = counts[p.id] !== undefined;
                const isCurrent = p.id === lastScannedId;
                
                return (
                  <tr key={p.id} className={`${isCurrent ? 'bg-yellow-50' : hasScan ? 'bg-white' : 'bg-slate-50/50'} hover:bg-indigo-50 transition-colors`}>
                    <td className="px-2 sm:px-4 py-2 sm:py-3">
                      <div className={`font-bold text-xs sm:text-sm ${isCurrent ? 'text-japan-indigo' : 'text-slate-700'} truncate max-w-[120px] sm:max-w-none`}>{p.name}</div>
                      <div className="font-mono text-[10px] sm:text-xs text-slate-400">{p.id}</div>
                    </td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-400 text-xs font-mono">{p.stockByLocation[selectedLocation] || 0}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-right">
                      {hasScan ? (
                        <span className="text-base sm:text-lg font-bold text-japan-indigo font-mono">{actual}</span>
                      ) : <span className="text-slate-300">-</span>}
                    </td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                       {hasScan && diff !== 0 ? (
                         <span className="w-2 h-2 rounded-full bg-red-500 inline-block" title="差異あり"></span>
                       ) : hasScan ? (
                         <span className="w-2 h-2 rounded-full bg-green-500 inline-block" title="OK"></span>
                       ) : (
                         <span className="w-2 h-2 rounded-full bg-slate-300 inline-block"></span>
                       )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
