import React from 'react';
import { Company } from '../types';
import { Building2, User, MapPin, Inbox, Phone, CreditCard, Settings } from 'lucide-react';

interface CompanyFormProps {
  companyA: Company;
  companyB: Company;
  setCompanyA: React.Dispatch<React.SetStateAction<Company>>;
  setCompanyB: React.Dispatch<React.SetStateAction<Company>>;
  contractNo: string;
  setContractNo: (val: string) => void;
  contractDate: string;
  setContractDate: (val: string) => void;
  paymentTerms: string;
  setPaymentTerms: (val: string) => void;
}

export default function CompanyForm({
  companyA,
  companyB,
  setCompanyA,
  setCompanyB,
  contractNo,
  setContractNo,
  contractDate,
  setContractDate,
  paymentTerms,
  setPaymentTerms,
}: CompanyFormProps) {
  
  const handleAChange = (field: keyof Company, value: string) => {
    setCompanyA(prev => ({ ...prev, [field]: value }));
  };

  const handleBChange = (field: keyof Company, value: string) => {
    setCompanyB(prev => ({ ...prev, [field]: value }));
  };

  const setTodayDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    setContractDate(`ngày ${day} tháng ${month} năm ${year}`);
  };

  return (
    <div className="space-y-6" id="company-form-container">
      {/* Document Meta Configuration */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Settings className="w-4 h-4 text-blue-600" />
          Thông tin tài liệu (Số & Ngày tháng)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Số hợp đồng / báo giá</label>
            <input
              id="input-contract-no"
              type="text"
              value={contractNo}
              onChange={(e) => setContractNo(e.target.value)}
              placeholder="VD: 01/2026/HĐDV/QDH"
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 transition-all font-medium text-slate-800"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex justify-between">
              <span>Ngày lập tài liệu</span>
              <button 
                id="btn-set-today"
                type="button" 
                onClick={setTodayDate}
                className="text-[10px] text-blue-600 hover:text-blue-700 hover:underline font-bold transition-colors cursor-pointer"
              >
                Lấy ngày hôm nay
              </button>
            </label>
            <input
              id="input-contract-date"
              type="text"
              value={contractDate}
              onChange={(e) => setContractDate(e.target.value)}
              placeholder="VD: ngày 23 tháng 05 năm 2026"
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 transition-all font-medium text-slate-800"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kỳ hạn thanh toán</label>
          <textarea
            id="input-payment-terms"
            rows={2}
            value={paymentTerms}
            onChange={(e) => setPaymentTerms(e.target.value)}
            placeholder="VD: Thanh toán làm 02 đợt: Đợt 1 tạm ứng 50%..."
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 transition-all font-medium text-slate-800"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* BÊN A (Đơn vị cung cấp - Quốc Dũng Home) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm border-l-4 border-l-blue-500 relative overflow-hidden">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              Bên A (Nhà cung cấp)
            </h2>
            <span className="bg-blue-50 text-blue-600 text-[10px] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">Cố định</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Tên công ty bên A</label>
              <input
                id="input-company-a-name"
                type="text"
                value={companyA.name}
                onChange={(e) => handleAChange('name', e.target.value)}
                className="w-full text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 text-slate-800"
                placeholder="Nhập tên công ty bên A"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Đại diện</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-a-rep"
                    type="text"
                    value={companyA.representative}
                    onChange={(e) => handleAChange('representative', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-medium"
                    placeholder="VD: Ông Đinh Quốc Dũng"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Chức vụ</label>
                <input
                  id="input-company-a-position"
                  type="text"
                  value={companyA.position}
                  onChange={(e) => handleAChange('position', e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="VD: Giám Đốc"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Mã số thuế bên A</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Inbox className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <input
                  id="input-company-a-tax"
                  type="text"
                  value={companyA.taxCode}
                  onChange={(e) => handleAChange('taxCode', e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="VD: 0318323789"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Địa chỉ liên hệ</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <input
                  id="input-company-a-address"
                  type="text"
                  value={companyA.address}
                  onChange={(e) => handleAChange('address', e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="Nhập địa chỉ"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Số điện thoại</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-a-phone"
                    type="text"
                    value={companyA.phone}
                    onChange={(e) => handleAChange('phone', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-mono"
                    placeholder="VD: 0932678083"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Tài khoản ngân hàng bên A</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-a-bank"
                    type="text"
                    value={companyA.bankAccount}
                    onChange={(e) => handleAChange('bankAccount', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/50 font-medium text-xs"
                    placeholder="909202698 – ACB"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BÊN B (Khách hàng) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm border-l-4 border-l-orange-400 relative overflow-hidden">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xs font-bold text-orange-600 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-orange-600" />
              Bên B (Khách hàng)
            </h2>
            <span className="bg-orange-50 text-orange-600 text-[10px] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider animate-pulse">Đang nhập</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Tên công ty / Cá nhân bên B</label>
              <input
                id="input-company-b-name"
                type="text"
                value={companyB.name}
                onChange={(e) => handleBChange('name', e.target.value)}
                className="w-full text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 text-slate-800"
                placeholder="VD: CÔNG TY TNHH DIGITAL GALAXY"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Đại diện</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-b-rep"
                    type="text"
                    value={companyB.representative}
                    onChange={(e) => handleBChange('representative', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-medium"
                    placeholder="VD: Nguyễn Văn Bình"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Chức vụ</label>
                <input
                  id="input-company-b-position"
                  type="text"
                  value={companyB.position}
                  onChange={(e) => handleBChange('position', e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="VD: Giám Đốc"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Mã số thuế bên B</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Inbox className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <input
                  id="input-company-b-tax"
                  type="text"
                  value={companyB.taxCode}
                  onChange={(e) => handleBChange('taxCode', e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="VD: 0319485721"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Địa chỉ thanh toán</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <input
                  id="input-company-b-address"
                  type="text"
                  value={companyB.address}
                  onChange={(e) => handleBChange('address', e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-medium"
                  placeholder="Nhập địa chỉ bên B"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Số điện thoại</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-b-phone"
                    type="text"
                    value={companyB.phone}
                    onChange={(e) => handleBChange('phone', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-mono"
                    placeholder="VD: 0987654321"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Tài khoản ngân hàng bên B</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                  <input
                    id="input-company-b-bank"
                    type="text"
                    value={companyB.bankAccount}
                    onChange={(e) => handleBChange('bankAccount', e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 bg-[#F8FAFC]/50 font-medium text-xs"
                    placeholder="VD: 5493012 - Techcombank"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
