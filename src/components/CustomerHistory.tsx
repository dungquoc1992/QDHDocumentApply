import React, { useState, useEffect } from 'react';
import { Company, ServiceItem, PaymentRecord } from '../types';
import { Search, Plus, Trash2, FolderOpen, Calendar, CheckCircle2, Circle, AlertCircle, X, DollarSign, Check } from 'lucide-react';

interface CustomerHistoryProps {
  currentContractNo: string;
  currentClient: Company;
  currentServices: ServiceItem[];
  currentIncludeVAT: boolean;
  currentVatRate: number;
  currentContractDate: string;
  onLoadContract: (data: {
    contractNo: string;
    companyB: Company;
    services: ServiceItem[];
    includeVAT: boolean;
    contractDate: string;
  }) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function CustomerHistory({
  currentContractNo,
  currentClient,
  currentServices,
  currentIncludeVAT,
  currentVatRate,
  currentContractDate,
  onLoadContract,
  isOpen,
  onClose,
}: CustomerHistoryProps) {
  
  const [historyList, setHistoryList] = useState<PaymentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingRecord, setEditingRecord] = useState<PaymentRecord | null>(null);

  // Manual Add Form States
  const [formContractNo, setFormContractNo] = useState('');
  const [formClientName, setFormClientName] = useState('');
  const [formTotalAmount, setFormTotalAmount] = useState(0);
  const [formDateSigned, setFormDateSigned] = useState('');

  // Status Notification
  const [toastMessage, setToastMessage] = useState('');

  // 1. Load data on mount from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('quoc_dung_home_payment_history');
      if (stored) {
        setHistoryList(JSON.parse(stored));
      } else {
        // Seeds some mock demo entries initially so the history screen isn't dry right away
        const defaultSeeds: PaymentRecord[] = [
          {
            id: 'seed-id-1',
            contractNo: '1605/HĐDV-QDH',
            clientName: 'CÔNG TY TNHH ĐẦU TƯ DỊCH VỤ QUẢNG CÁO HOÀNG GIA',
            totalAmount: 16200000,
            dateSigned: '2026-05-16',
            payment1Paid: true,
            payment1Date: '2026-05-16',
            payment1Amount: 8100000,
            payment2Paid: false,
            payment2Date: '',
            payment2Amount: 8100000,
            notes: 'Đã hoàn thành quay chụp sự kiện Horizon, đang edit video'
          },
          {
            id: 'seed-id-2',
            contractNo: '2005/HĐDV-QDH',
            clientName: 'Shop Thời Trang Mẹ & Bé Bella',
            totalAmount: 12000000,
            dateSigned: '2026-05-20',
            payment1Paid: true,
            payment1Date: '2026-05-21',
            payment1Amount: 6000000,
            payment2Paid: true,
            payment2Date: '2026-05-23',
            payment2Amount: 6000000,
            notes: 'Bàn giao full media album hè, khách đã tất toán'
          }
        ];
        setHistoryList(defaultSeeds);
        localStorage.setItem('quoc_dung_home_payment_history', JSON.stringify(defaultSeeds));
      }
    } catch (e) {
      console.error('Không thể load lịch sử thanh toán:', e);
    }
  }, []);

  // 2. Persist to localStorage when history list updates
  const saveToStorage = (list: PaymentRecord[]) => {
    setHistoryList(list);
    localStorage.setItem('quoc_dung_home_payment_history', JSON.stringify(list));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // 3. Auto-calc current total
  const computeCurrentTotal = () => {
    const subTotal = currentServices.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const vatAmount = currentIncludeVAT ? Math.round(subTotal * (currentVatRate / 100)) : 0;
    return subTotal + vatAmount;
  };

  // Convert contract date formatted string to a nice ISO date "2026-05-16"
  const parseContractDateToYMD = (dateStr: string) => {
    // E.g. "ngày 16 tháng 05 năm 2026"
    const match = dateStr.match(/(\d+)/g);
    if (match && match.length >= 3) {
      const d = match[0].padStart(2, '0');
      const m = match[1].padStart(2, '0');
      const y = match[2];
      return `${y}-${m}-${d}`;
    }
    // Fallback to today
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  };

  // 4. Handle pulling current creator contract into tracking history
  const handlePullCurrentContract = () => {
    const total = computeCurrentTotal();
    const contractNoToUse = currentContractNo || `HĐ-${Date.now()}`;
    const clientNameToUse = currentClient.name || 'Khách hàng chưa đặt tên';
    const dateToUse = parseContractDateToYMD(currentContractDate);

    // Stop duplicates of the exact contract number if already tracking
    if (historyList.some(r => r.contractNo.toLowerCase() === contractNoToUse.toLowerCase())) {
      const confirmUpdate = confirm(`Hợp đồng số "${contractNoToUse}" đã tồn tại trong lịch sử. Bạn muốn ghi đè thông tin mới?`);
      if (!confirmUpdate) return;
      
      const updated = historyList.map(r => {
        if (r.contractNo.toLowerCase() === contractNoToUse.toLowerCase()) {
          return {
            ...r,
            clientName: clientNameToUse,
            totalAmount: total,
            dateSigned: dateToUse,
            payment1Amount: Math.round(total * 0.5),
            payment2Amount: total - Math.round(total * 0.5)
          };
        }
        return r;
      });
      saveToStorage(updated);
      showToast('Đã cập nhật số liệu Hợp đồng vào lịch sử!');
      return;
    }

    const half1 = Math.round(total * 0.5);
    const half2 = total - half1;

    const newRecord: PaymentRecord = {
      id: `history-${Date.now()}`,
      contractNo: contractNoToUse,
      clientName: clientNameToUse,
      totalAmount: total,
      dateSigned: dateToUse,
      payment1Paid: false,
      payment1Date: '',
      payment1Amount: half1,
      payment2Paid: false,
      payment2Date: '',
      payment2Amount: half2,
      notes: `Học dịch vụ: ${currentServices.map(s => s.serviceName).filter(Boolean).join(', ')}`
    };

    saveToStorage([newRecord, ...historyList]);
    showToast('Đã thêm Hợp đồng hiện tại vào danh sách theo dõi!');
  };

  // 5. Add custom record manually
  const handleAddManualRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formContractNo.trim() || !formClientName.trim()) {
      alert('Vui lòng nhập đầy đủ Số hợp đồng và Tên khách hàng!');
      return;
    }

    const half1 = Math.round(formTotalAmount * 0.5);
    const half2 = formTotalAmount - half1;

    const newRecord: PaymentRecord = {
      id: `manual-${Date.now()}`,
      contractNo: formContractNo.trim(),
      clientName: formClientName.trim(),
      totalAmount: formTotalAmount,
      dateSigned: formDateSigned || new Date().toISOString().split('T')[0],
      payment1Paid: false,
      payment1Date: '',
      payment1Amount: half1,
      payment2Paid: false,
      payment2Date: '',
      payment2Amount: half2,
      notes: ''
    };

    saveToStorage([newRecord, ...historyList]);
    showToast('Đã thêm khách hàng mới vào theo dõi!');
    
    // Clear forms
    setFormContractNo('');
    setFormClientName('');
    setFormTotalAmount(0);
    setFormDateSigned('');
  };

  // Delete customer history entry
  const handleDeleteRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa lịch sử thanh toán của khách hàng này?')) {
      const filtered = historyList.filter(r => r.id !== id);
      saveToStorage(filtered);
      showToast('Đã xóa dòng lịch sử!');
      if (editingRecord?.id === id) {
        setEditingRecord(null);
      }
    }
  };

  // Toggle paid status đợt 1 & đợt 2
  const handleTogglePayment1 = (recordId: string, state: boolean) => {
    const updated = historyList.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          payment1Paid: state,
          payment1Date: state ? new Date().toISOString().split('T')[0] : ''
        };
      }
      return r;
    });
    saveToStorage(updated);
    if (editingRecord?.id === recordId) {
      setEditingRecord({ ...editingRecord, payment1Paid: state, payment1Date: state ? new Date().toISOString().split('T')[0] : '' });
    }
    showToast(state ? 'Đã thu tiền đợt 1 ✅' : 'Đặt đợt 1 về chưa thu tiền');
  };

  const handleTogglePayment2 = (recordId: string, state: boolean) => {
    const updated = historyList.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          payment2Paid: state,
          payment2Date: state ? new Date().toISOString().split('T')[0] : ''
        };
      }
      return r;
    });
    saveToStorage(updated);
    if (editingRecord?.id === recordId) {
      setEditingRecord({ ...editingRecord, payment2Paid: state, payment2Date: state ? new Date().toISOString().split('T')[0] : '' });
    }
    showToast(state ? 'Đã tất toán toàn bộ hợp đồng Đợt 2 ✅' : 'Đặt đợt 2 về chưa thu');
  };

  // Set precise dates ("ngày vô tiền")
  const handleUpdatePaymentDates = (recordId: string, field: 'payment1Date' | 'payment2Date', dateStr: string) => {
    const updated = historyList.map(r => {
      if (r.id === recordId) {
        return { ...r, [field]: dateStr };
      }
      return r;
    });
    saveToStorage(updated);
    if (editingRecord?.id === recordId) {
      setEditingRecord({ ...editingRecord, [field]: dateStr });
    }
  };

  // Set detailed amount paid
  const handleUpdatePaymentAmounts = (recordId: string, field: 'payment1Amount' | 'payment2Amount', amount: number) => {
    const updated = historyList.map(r => {
      if (r.id === recordId) {
        return { ...r, [field]: amount };
      }
      return r;
    });
    saveToStorage(updated);
    if (editingRecord?.id === recordId) {
      setEditingRecord({ ...editingRecord, [field]: amount });
    }
  };

  // Update notes
  const handleUpdateNotes = (recordId: string, notesStr: string) => {
    const updated = historyList.map(r => {
      if (r.id === recordId) {
        return { ...r, notes: notesStr };
      }
      return r;
    });
    saveToStorage(updated);
  };

  // Search filter list
  const filteredList = historyList.filter(r => {
    const q = searchQuery.toLowerCase();
    return (
      r.contractNo.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      (r.notes && r.notes.toLowerCase().includes(q))
    );
  });

  // Calculate stats to display
  const totalRevenueExpect = historyList.reduce((sum, r) => sum + r.totalAmount, 0);
  const totalRevenueReceived = historyList.reduce((sum, r) => {
    const sum1 = r.payment1Paid ? r.payment1Amount : 0;
    const sum2 = r.payment2Paid ? r.payment2Amount : 0;
    return sum + sum1 + sum2;
  }, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 xl:p-8 select-text animate-fade-in print:hidden">
      
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-100">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/20">
              📊
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Lịch Sử Khách Hàng & Sổ Thanh Toán</h2>
              <p className="text-[11px] text-slate-400 font-medium">Bên A: QUỐC DŨNG HOME - Tra cứu số hợp đồng, ngày vô tiền nhanh chóng</p>
            </div>
          </div>
          
          <button 
            type="button" 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Columns Area */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 bg-slate-50/50">
          
          {/* LEFT SUBMISSION & CONTROL - 4 COLS */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Sync Creator Section */}
            <div className="bg-blue-600 rounded-2xl p-5 text-white shadow-lg shadow-blue-600/15 border border-blue-500">
              <span className="text-[10px] font-bold tracking-wider uppercase opacity-85 block mb-1">Đồng Bộ Trình Tạo</span>
              <h3 className="text-sm font-bold mb-2">Đăng ký Hợp đồng hiện tại vào Lịch sử</h3>
              <p className="text-xs opacity-90 leading-relaxed mb-4">
                Nếu bạn vừa soạn thảo xong phụ biểu hay dịch vụ cho bên B, nhấp nút dưới đây để kết chuyển Số hợp đồng, Tổng thu nhập và Đối tác trực tiếp vào mạng theo dõi thanh toán.
              </p>
              
              <div className="bg-blue-700/50 p-3 rounded-xl mb-4 text-xs font-mono space-y-1 border border-blue-500/30">
                <p><span className="opacity-75">Số HĐ:</span> {currentContractNo || '—'}</p>
                <p><span className="opacity-75">Bên B:</span> {currentClient.name || '—'}</p>
                <p><span className="opacity-75">Tổng thu:</span> {computeCurrentTotal().toLocaleString('vi-VN')} đ</p>
              </div>

              <button
                type="button"
                onClick={handlePullCurrentContract}
                className="w-full py-2.5 bg-white text-blue-600 hover:bg-slate-50 rounded-xl text-xs font-bold shadow transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Đồng bộ HĐ Đang Soạn
              </button>
            </div>

            {/* Manual Entry Form */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Ghi mới đại lý thủ công
              </h4>
              <form onSubmit={handleAddManualRecord} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Số Hợp Đồng</label>
                  <input
                    type="text"
                    required
                    value={formContractNo}
                    onChange={e => setFormContractNo(e.target.value)}
                    placeholder="E.g. 2905/HĐDV-QDH"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Tên khách hàng / Bên B</label>
                  <input
                    type="text"
                    required
                    value={formClientName}
                    onChange={e => setFormClientName(e.target.value)}
                    placeholder="Nhập tên đối tác hoặc đơn vị"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Tổng tiền (VNĐ)</label>
                    <input
                      type="number"
                      value={formTotalAmount || ''}
                      onChange={e => setFormTotalAmount(Number(e.target.value))}
                      placeholder="Số tiền đ"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Ngày ký</label>
                    <input
                      type="date"
                      value={formDateSigned}
                      onChange={e => setFormDateSigned(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none font-sans"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-bold transition-all shadow cursor-pointer active:scale-[0.98]"
                >
                  Thêm vào sổ theo dõi
                </button>
              </form>
            </div>

            {/* Total Collected Revenue Analytics Badge */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-2.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-500 block">Thống kê sổ doanh thu</span>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white p-3 rounded-lg border border-slate-150">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Dự kiến thu</span>
                  <span className="text-xs font-bold font-mono text-slate-800">{totalRevenueExpect.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                  <span className="text-[9px] text-emerald-600 block uppercase font-bold">Đã thu thực</span>
                  <span className="text-xs font-bold font-mono text-emerald-800">{totalRevenueReceived.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT HISTORY DATAGRID - 8 COLS */}
          <div className="xl:col-span-8 flex flex-col space-y-4">
            
            {/* Search filter line */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row items-center gap-3 shadow-xs">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Tra cứu số hợp đồng hoặc khách hàng..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-sans"
                />
              </div>
              
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-blue-600 font-bold hover:underline py-1.5 px-3 whitespace-nowrap"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>

            {/* Toast Alerts inside modal */}
            {toastMessage && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 animate-bounce">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* Grid display */}
            <div className="bg-white rounded-3xl border border-slate-250 shadow-sm overflow-hidden flex-1 flex flex-col">
              
              <div className="overflow-x-auto flex-1 max-h-[50vh]">
                <table className="w-full border-collapse text-left text-[11px] leading-normal">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[9px] font-bold tracking-widest border-b border-slate-150 sticky top-0 bg-white shadow-xs z-10">
                    <tr>
                      <th className="px-4 py-3.5 w-12 text-center">STT</th>
                      <th className="px-3 py-3.5 w-32">Số Hợp Đồng</th>
                      <th className="px-4 py-3.5">Bên B / Khách Hàng</th>
                      <th className="px-4 py-3.5 w-24">Tổng cộng</th>
                      <th className="px-4 py-3.5 text-center w-36 bg-blue-50/15">Đợt 1 (50%) - Vô tiền</th>
                      <th className="px-4 py-3.5 text-center w-36 bg-emerald-50/15">Đợt 2 (50%) - Tất toán</th>
                      <th className="px-3 py-3.5 w-20 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-slate-150/80">
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400 font-medium font-sans">
                          {searchQuery ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có hợp đồng nào được theo dõi trong lịch sử.'}
                        </td>
                      </tr>
                    ) : (
                      filteredList.map((record, index) => {
                        return (
                          <tr 
                            key={record.id} 
                            onClick={() => setEditingRecord(record)}
                            className={`hover:bg-slate-50/50 cursor-pointer transition-colors ${editingRecord?.id === record.id ? 'bg-blue-50/20 font-medium' : ''}`}
                          >
                            <td className="px-4 py-3 text-center text-slate-400 font-mono">{index + 1}</td>
                            <td className="px-3 py-3 font-bold text-slate-900 font-mono tracking-wide">{record.contractNo}</td>
                            <td className="px-4 py-3">
                              <p className="font-bold text-slate-800 line-clamp-1">{record.clientName}</p>
                              {record.notes && <p className="text-[10px] text-slate-500 italic mt-0.5 line-clamp-1">{record.notes}</p>}
                            </td>
                            <td className="px-4 py-3 font-bold font-mono text-slate-800">{record.totalAmount.toLocaleString('vi-VN')} đ</td>
                            
                            {/* Installment 1 Check and Date Picker */}
                            <td 
                              className="px-4 py-3 text-center bg-blue-50/5" 
                              onClick={(e) => e.stopPropagation()} /* Block modal click to focus editor */
                            >
                              <div className="flex flex-col items-center gap-1">
                                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={record.payment1Paid}
                                    onChange={(e) => handleTogglePayment1(record.id, e.target.checked)}
                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                                  />
                                  <span className={`text-[10px] font-bold ${record.payment1Paid ? 'text-blue-600' : 'text-slate-400'}`}>
                                    {record.payment1Paid ? 'Đã vô' : 'Chưa thu'}
                                  </span>
                                </label>
                                
                                {record.payment1Paid && (
                                  <input
                                    type="date"
                                    value={record.payment1Date || ''}
                                    onChange={(e) => handleUpdatePaymentDates(record.id, 'payment1Date', e.target.value)}
                                    className="text-[9px] px-1.5 py-0.5 border border-slate-200 rounded-md outline-none max-w-[100px] text-slate-600 text-center font-mono mt-0.5"
                                    title="Nhấp chỉnh ngày thực tế vô tiền đợt 1"
                                  />
                                )}
                              </div>
                            </td>

                            {/* Installment 2 Check and Date Picker */}
                            <td 
                              className="px-4 py-3 text-center bg-emerald-50/5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex flex-col items-center gap-1">
                                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={record.payment2Paid}
                                    onChange={(e) => handleTogglePayment2(record.id, e.target.checked)}
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 cursor-pointer"
                                  />
                                  <span className={`text-[10px] font-bold ${record.payment2Paid ? 'text-emerald-700' : 'text-slate-400'}`}>
                                    {record.payment2Paid ? 'Đôi đợt 2' : 'Chưa thu'}
                                  </span>
                                </label>
                                
                                {record.payment2Paid && (
                                  <input
                                    type="date"
                                    value={record.payment2Date || ''}
                                    onChange={(e) => handleUpdatePaymentDates(record.id, 'payment2Date', e.target.value)}
                                    className="text-[9px] px-1.5 py-0.5 border border-slate-200 rounded-md outline-none max-w-[100px] text-slate-600 text-center font-mono mt-0.5"
                                    title="Nhấp chỉnh ngày thực tế vô tiền đợt 2"
                                  />
                                )}
                              </div>
                            </td>

                            {/* Actions panel */}
                            <td className="px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <div className="flex justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Load back to parent text editors
                                    onLoadContract({
                                      contractNo: record.contractNo,
                                      companyB: {
                                        name: record.clientName,
                                        representative: '',
                                        position: '',
                                        address: '',
                                        taxCode: '',
                                        phone: '',
                                        bankAccount: ''
                                      },
                                      services: [
                                        {
                                          id: `history-svc-${record.id}`,
                                          serviceName: record.notes?.replace('Học dịch vụ: ', '') || 'Dịch vụ từ lịch sử',
                                          unitPrice: record.totalAmount,
                                          quantity: 1,
                                          unit: 'Gói',
                                          note: ''
                                        }
                                      ],
                                      includeVAT: false,
                                      contractDate: 'ngày ' + record.dateSigned.split('-')[2] + ' tháng ' + record.dateSigned.split('-')[1] + ' năm ' + record.dateSigned.split('-')[0]
                                    });
                                    onClose();
                                    showToast('Đã tải hợp đồng ra Trình Soạn!');
                                  }}
                                  className="p-1 px-1.5 text-blue-600 hover:text-white hover:bg-blue-600 rounded border border-blue-200 bg-white transition-all cursor-pointer flex items-center gap-0.5"
                                  title="Tải khách hàng ra Trình Soạn để in/kiểm tra lại"
                                >
                                  <FolderOpen className="w-3.5 h-3.5" />
                                  <span>Nạp</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteRecord(record.id, e)}
                                  className="p-1 text-slate-400 hover:text-red-650 hover:bg-slate-100 rounded transition-all cursor-pointer"
                                  title="Xóa dòng"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Editing Record Details footer panel */}
              {editingRecord && (
                <div className="bg-slate-50 p-4 border-t border-slate-200 shrink-0 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">
                      ✏️ Edit nhanh: <span className="text-blue-600">{editingRecord.contractNo}</span> - {editingRecord.clientName}
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setEditingRecord(null)}
                      className="text-xs text-slate-400 hover:text-slate-800 font-bold"
                    >
                      Đóng chỉnh sửa nhanh
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Installment 1 Specific Money amount */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Tiền đợt 1 (VNĐ)</label>
                      <input
                        type="number"
                        value={editingRecord.payment1Amount}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setEditingRecord({ ...editingRecord, payment1Amount: val });
                          handleUpdatePaymentAmounts(editingRecord.id, 'payment1Amount', val);
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-mono outline-none"
                      />
                    </div>
                    {/* Installment 2 Specific Money amount */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Tiền đợt 2 (VNĐ)</label>
                      <input
                        type="number"
                        value={editingRecord.payment2Amount}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setEditingRecord({ ...editingRecord, payment2Amount: val });
                          handleUpdatePaymentAmounts(editingRecord.id, 'payment2Amount', val);
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-mono outline-none"
                      />
                    </div>
                    {/* Detailed Notes */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Ghi chú dịch vụ</label>
                      <input
                        type="text"
                        value={editingRecord.notes || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingRecord({ ...editingRecord, notes: val });
                          handleUpdateNotes(editingRecord.id, val);
                        }}
                        placeholder="Nội dung, cam kết phụ đính..."
                        className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

        {/* Modal footer status info */}
        <div className="bg-slate-50 p-4 shrink-0 text-right border-t border-slate-200 text-[10px] font-medium text-slate-500 font-sans">
          Bản nháp và lịch sử lưu hoàn toàn Bảo mật cục bộ trên thiết bị của bạn.
        </div>

      </div>

    </div>
  );
}
