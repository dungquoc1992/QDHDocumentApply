import React, { useState } from 'react';
import { ServiceItem } from '../types';
import { Plus, Trash2, ClipboardPaste, Info, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { numberToVietnameseWords } from '../utils/numberToVietnameseWords';

interface ServiceSheetProps {
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  includeVAT: boolean;
  setIncludeVAT: (val: boolean) => void;
  vatRate: number; // usually 8
}

export default function ServiceSheet({
  services,
  setServices,
  includeVAT,
  setIncludeVAT,
  vatRate,
}: ServiceSheetProps) {
  
  const [pasteText, setPasteText] = useState('');
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteError, setPasteError] = useState('');

  // Add empty row
  const addRow = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    setServices(prev => [
      ...prev,
      {
        id: newId,
        serviceName: '',
        unitPrice: 0,
        quantity: 1,
        unit: 'Gói',
        note: '',
      }
    ]);
  };

  // Delete specific row
  const deleteRow = (id: string) => {
    if (services.length <= 1) {
      // Keep at least one row, just clear it
      setServices([
        {
          id: Math.random().toString(36).substring(2, 9),
          serviceName: '',
          unitPrice: 0,
          quantity: 1,
          unit: 'Gói',
          note: '',
        }
      ]);
      return;
    }
    setServices(prev => prev.filter(item => item.id !== id));
  };

  // Update cell field
  const updateCell = (id: string, field: keyof ServiceItem, value: any) => {
    setServices(prev => prev.map(item => {
      if (item.id === id) {
        let parsedVal = value;
        if (field === 'unitPrice' || field === 'quantity') {
          // Parse number safely
          parsedVal = Number(value) || 0;
          if (parsedVal < 0) parsedVal = 0;
        }
        return { ...item, [field]: parsedVal };
      }
      return item;
    }));
  };

  // Safe Excel clipboard data parsing (tab separated columns, carriage return rows)
  const handlePasteExecute = () => {
    try {
      if (!pasteText.trim()) {
        setPasteError('Vui lòng nhập dữ liệu sao chép từ Excel / Google Sheets.');
        return;
      }

      const rows = pasteText.split(/\r?\n/);
      const parsedItems: ServiceItem[] = [];

      for (const row of rows) {
        if (!row.trim()) continue;
        const cols = row.split('\t'); // tab separated

        const rawName = cols[0] || '';
        
        // Clean and parse unit price
        let rawPriceText = cols[1] || '0';
        rawPriceText = rawPriceText.replace(/[^0-9]/g, '');
        const price = Number(rawPriceText) || 0;

        const unit = cols[2]?.trim() || 'Gói';
        
        // Clean and parse quantity
        let rawQtyText = cols[3] || '1';
        rawQtyText = rawQtyText.replace(/[^0-9]/g, '');
        const quantity = Number(rawQtyText) || 1;

        const note = cols[4]?.trim() || '';

        parsedItems.push({
          id: Math.random().toString(36).substring(2, 9),
          serviceName: rawName.trim(),
          unitPrice: price,
          quantity: quantity > 0 ? quantity : 1,
          unit: unit,
          note: note,
        });
      }

      if (parsedItems.length > 0) {
        setServices(parsedItems);
        setPasteText('');
        setPasteError('');
        setShowPasteModal(false);
      } else {
        setPasteError('Không thể phân tích dữ liệu. Đảm bảo bạn dán đúng các cột phân tách bằng phím Tab.');
      }
    } catch (err) {
      setPasteError('Đã xảy ra lỗi khi phân tích dữ liệu: ' + String(err));
    }
  };

  // Calculations
  const subTotal = services.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const vatAmount = includeVAT ? Math.round(subTotal * (vatRate / 100)) : 0;
  const grandTotal = subTotal + vatAmount;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="service-sheet-wrapper">
      
      {/* Table Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            Bảng chi tiết dịch vụ
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Dán dữ liệu hàng loạt từ Excel hoặc nhập từng ô truyền thông bên dưới.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            id="btn-open-paste"
            type="button"
            onClick={() => setShowPasteModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-slate-500" />
            Nhập nhanh từ Excel
          </button>
          
          <button
            id="btn-add-row"
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-750 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm dòng dịch vụ
          </button>
        </div>
      </div>

      {/* Spreadsheet Main Grid */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl max-w-full">
        <table className="min-w-full divide-y divide-slate-100 text-sm cell-grid bg-white" id="spreadsheet-table">
          <thead>
            <tr className="bg-[#F8FAFC]">
              <th className="px-3 py-3.5 text-center w-12 border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">STT</th>
              <th className="px-4 py-3.5 text-left border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nội dung / Dịch vụ</th>
              <th className="px-3 py-3.5 text-center w-28 border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">ĐVT</th>
              <th className="px-3 py-3.5 text-center w-24 border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Số lượng</th>
              <th className="px-3 py-3.5 text-right w-40 border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Đơn giá (VND)</th>
              <th className="px-3 py-3.5 text-right w-40 border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Thành tiền</th>
              <th className="px-3 py-3.5 text-left border-r border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ghi chú</th>
              <th className="px-2 py-3.5 text-center w-12 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {services.map((item, index) => {
              const rowTotal = item.unitPrice * item.quantity;
              return (
                <tr key={item.id} className="group hover:bg-[#F8FAFC]/55 transition-colors">
                  {/* STT */}
                  <td className="px-3 py-2 text-center text-slate-400 font-bold border-r border-slate-150 bg-[#F8FAFC]/30 text-xs">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  
                  {/* SERVICE NAME */}
                  <td className="px-2 py-1.5 border-r border-slate-150">
                    <input
                      id={`input-service-${index}-name`}
                      type="text"
                      value={item.serviceName}
                      onChange={(e) => updateCell(item.id, 'serviceName', e.target.value)}
                      placeholder="Sản xuất nội dung Video ngắn, Chạy Ads..."
                      className="w-full bg-transparent px-2.5 py-1 text-slate-800 text-sm font-medium border-0 focus:ring-1 focus:ring-blue-100 rounded focus:bg-slate-50 focus:outline-none placeholder:text-slate-300"
                    />
                  </td>

                  {/* UNIT */}
                  <td className="px-2 py-1.5 border-r border-slate-150">
                    <input
                      id={`input-service-${index}-unit`}
                      type="text"
                      value={item.unit}
                      onChange={(e) => updateCell(item.id, 'unit', e.target.value)}
                      placeholder="Gói, Tháng..."
                      className="w-full bg-transparent px-2 py-1 text-slate-600 text-center text-sm border-0 focus:ring-1 focus:ring-blue-100 rounded focus:bg-slate-50 focus:outline-none"
                    />
                  </td>

                  {/* QUANTITY */}
                  <td className="px-2 py-1.5 border-r border-slate-150">
                    <input
                      id={`input-service-${index}-qty`}
                      type="number"
                      value={item.quantity === 0 ? '' : item.quantity}
                      onChange={(e) => updateCell(item.id, 'quantity', e.target.value)}
                      placeholder="1"
                      className="w-full bg-transparent px-2 py-1 text-slate-600 text-center text-sm font-semibold border-0 focus:ring-1 focus:ring-blue-100 rounded focus:bg-slate-50 focus:outline-none"
                    />
                  </td>

                  {/* UNIT PRICE */}
                  <td className="px-2 py-1.5 border-r border-slate-150 text-right">
                    <div className="flex items-center justify-end">
                      <input
                        id={`input-service-${index}-price`}
                        type="text"
                        value={item.unitPrice === 0 ? '' : item.unitPrice}
                        onChange={(e) => {
                          const cleanVal = e.target.value.replace(/[^0-9]/g, '');
                          updateCell(item.id, 'unitPrice', cleanVal);
                        }}
                        placeholder="0"
                        className="w-full bg-transparent px-1 py-1 text-right font-mono font-bold text-slate-800 text-sm border-0 focus:ring-1 focus:ring-blue-100 rounded focus:bg-slate-50 focus:outline-none"
                      />
                    </div>
                  </td>

                  {/* ROW TOTAL (READONLY) */}
                  <td className="px-4 py-2 text-right border-r border-slate-150 font-mono font-bold text-slate-800 text-sm bg-slate-50/20">
                    {rowTotal.toLocaleString('vi-VN')}
                  </td>

                  {/* NOTE */}
                  <td className="px-2 py-1.5 border-r border-slate-150">
                    <input
                      id={`input-service-${index}-notes`}
                      type="text"
                      value={item.note}
                      onChange={(e) => updateCell(item.id, 'note', e.target.value)}
                      placeholder="Audit & Optimization..."
                      className="w-full bg-transparent px-2 py-1 text-slate-400 text-xs text-left italic border-0 focus:ring-1 focus:ring-blue-100 rounded focus:bg-slate-50 focus:outline-none placeholder:text-slate-300"
                    />
                  </td>

                  {/* REMOVE Row */}
                  <td className="px-1 py-1.5 text-center">
                    <button
                      id={`btn-service-${index}-delete`}
                      type="button"
                      onClick={() => deleteRow(item.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors inline-block cursor-pointer"
                      title="Xóa dòng này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Spreadsheet Summary Calculations */}
      <div className="mt-6 flex flex-col lg:flex-row justify-between items-start gap-6 pt-5 border-t border-slate-100">
        
        {/* VAT Options & Money in Words info */}
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-2.5">
            <input
              id="checkbox-vat"
              type="checkbox"
              checked={includeVAT}
              onChange={(e) => setIncludeVAT(e.target.checked)}
              className="w-4.5 h-4.5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="checkbox-vat" className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer select-none">
              Bao gồm thuế VAT giá trị gia tăng ({vatRate}%)
            </label>
          </div>
          
          <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-150 flex items-start gap-3">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bằng chữ</span>
              <span className="text-xs font-bold text-slate-700 italic">
                {numberToVietnameseWords(grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Totals math panel */}
        <div className="w-full lg:w-72 bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200/60 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Tạm tính:</span>
            <span className="font-mono font-semibold text-slate-800 text-sm">
              {subTotal.toLocaleString('vi-VN')} VNĐ
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">VAT (8%):</span>
            <span className="font-mono font-semibold text-orange-600 text-sm">
              {includeVAT ? `${vatAmount.toLocaleString('vi-VN')} VNĐ` : `0 VNĐ`}
            </span>
          </div>

          <div className="h-px bg-slate-250"></div>

          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tổng cộng:</span>
            <span className="font-mono font-bold text-blue-700 text-base">
              {grandTotal.toLocaleString('vi-VN')} VNĐ
            </span>
          </div>
        </div>
      </div>

      {/* Copy-Paste Modal Dialog */}
      {showPasteModal && (
        <div id="paste-modal-overlay" className="fixed inset-0 bg-slate-900/65 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div id="paste-modal" className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl p-6 border border-slate-200 overflow-hidden space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-base font-bold text-slate-850">Nhập dữ liệu hàng loạt từ Excel</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Mở bảng tính, bôi đen copy (Ctrl+C) vùng dữ liệu có 5 cột rồi dán vào khung dưới đây.
                </p>
              </div>
            </div>

            <div className="bg-orange-50/50 border border-orange-100 p-4 rounded-2xl text-xs text-orange-850 space-y-2">
              <p className="font-bold flex items-center gap-1">
                <AlertCircle className="w-4 h-4 text-orange-500" />
                Cấu trúc 5 cột mong đợi (ngăn cách bởi dấu Tab):
              </p>
              <div className="font-mono grid grid-cols-2 md:grid-cols-5 gap-2 text-[10px] font-semibold text-orange-800">
                <span className="bg-white p-2 rounded border border-orange-100 text-center">Cột 1: Tên dịch vụ</span>
                <span className="bg-white p-2 rounded border border-orange-100 text-center">Cột 2: Đơn giá</span>
                <span className="bg-white p-2 rounded border border-orange-100 text-center">Cột 3: Đơn vị</span>
                <span className="bg-white p-2 rounded border border-orange-100 text-center">Cột 4: Số lượng</span>
                <span className="bg-white p-2 rounded border border-orange-100 text-center">Cột 5: Ghi chú</span>
              </div>
            </div>

            <textarea
              id="textarea-excel-paste"
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Dán dữ liệu hàng loạt copy từ Excel vào đây..."
              className="w-full text-xs font-mono p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/55"
            />

            {pasteError && (
              <p className="text-xs text-red-500 font-bold flex items-center gap-1 animate-shake">
                <AlertCircle className="w-4 h-4" />
                {pasteError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                id="btn-close-paste"
                type="button"
                onClick={() => {
                  setShowPasteModal(false);
                  setPasteError('');
                }}
                className="px-4.5 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                id="btn-confirm-paste"
                type="button"
                onClick={handlePasteExecute}
                className="px-5 py-2.5 bg-blue-600 text-white hover:bg-blue-700 font-bold rounded-xl text-xs shadow-lg shadow-blue-500/10 cursor-pointer"
              >
                Phân tích & Nạp vào bảng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
