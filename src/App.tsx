import React, { useState, useEffect } from 'react';
import { Company, ServiceItem, DocumentDraft, TemplateType } from './types';
import CompanyForm from './components/CompanyForm';
import ServiceSheet from './components/ServiceSheet';
import SavedDrafts from './components/SavedDrafts';
import DocumentPreview from './components/DocumentPreview';
import CustomerHistory from './components/CustomerHistory';
import { FileSpreadsheet, FilePenLine, Eye, Building2, HelpCircle, FileText, Printer, FileDown, Check, Database, Copy } from 'lucide-react';

export default function App() {
  
  // 1. Initial State for Bên A (fixed but editable)
  const [companyA, setCompanyA] = useState<Company>({
    name: "CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ QUỐC DŨNG HOME",
    representative: "Ông ĐINH QUỐC DŨNG",
    position: "Giám Đốc",
    address: "72/3 Bành Văn Trân, Phường Tân Sơn Nhất, TP Hồ Chí Minh",
    taxCode: "0318323789",
    phone: "0932678083",
    bankAccount: "909202698 – ACB"
  });

  // 2. Initial State for Bên B (Client details)
  const [companyB, setCompanyB] = useState<Company>({
    name: "",
    representative: "",
    position: "",
    address: "",
    taxCode: "",
    phone: "",
    bankAccount: ""
  });

  // 3. Services List State (defaults to an empty row for user editing)
  const [services, setServices] = useState<ServiceItem[]>([
    {
      id: "init-row-1",
      serviceName: "",
      unitPrice: 0,
      quantity: 1,
      unit: "Gói",
      note: ""
    }
  ]);

  // 4. Meta and clauses states
  const [includeVAT, setIncludeVAT] = useState<boolean>(false);
  const [vatRate] = useState<number>(8); // fixed at 8% as per Viet Nam standard / prompt guidelines
  const [contractNo, setContractNo] = useState<string>("");
  const [contractDate, setContractDate] = useState<string>("");
  const [paymentTerms, setPaymentTerms] = useState<string>(
    "Thanh toán chuyển khoản làm 02 đợt sau:\n- Đợt 1: Tạm ứng 50% ngay sau khi ký hợp đồng.\n- Đợt 2: Thanh toán nốt 50% còn lại trong vòng 05 ngày kể từ ngày nghiệm thu bàn giao toàn bộ sản phẩm dịch vụ."
  );
  const [aiTerms, setAiTerms] = useState<string>("");
  const [activeTemplate, setActiveTemplate] = useState<TemplateType>('contract');
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // 5. Saved drafts and local storage persistence
  const [savedDrafts, setSavedDrafts] = useState<DocumentDraft[]>([]);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [exportNotice, setExportNotice] = useState<string>('');

  // Load Saved Drafts on Initial Mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('quoc_dung_home_drafts');
      if (stored) {
        setSavedDrafts(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Không thể load bản nháp từ localStorage:', e);
    }

    // Set default contract code and date on load
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    setContractDate(`ngày ${day} tháng ${month} năm ${year}`);
    setContractNo(`01-${year}/BG-QDH`);
  }, []);

  // Sync Drafts into LocalStorage on changes
  useEffect(() => {
    if (savedDrafts.length > 0) {
      localStorage.setItem('quoc_dung_home_drafts', JSON.stringify(savedDrafts));
    }
  }, [savedDrafts]);

  // When a draft is chosen from sidebar, load all parameters
  const handleLoadDraft = (draft: DocumentDraft) => {
    setCompanyA(draft.companyA);
    setCompanyB(draft.companyB);
    setServices(draft.services);
    setIncludeVAT(draft.includeVAT);
    setContractNo(draft.contractNo);
    setContractDate(draft.contractDate);
    setPaymentTerms(draft.paymentTerms);
    setAiTerms(draft.aiGeneratedTerms || "");
    
    // Switch to preview mode to see results instantly
    setActiveTab('preview');
  };

  const handleLoadContractFromHistory = (data: {
    contractNo: string;
    companyB: Company;
    services: ServiceItem[];
    includeVAT: boolean;
    contractDate: string;
  }) => {
    setContractNo(data.contractNo);
    setCompanyB({
      name: data.companyB.name,
      representative: '',
      position: '',
      address: '',
      taxCode: '',
      phone: '',
      bankAccount: ''
    });
    setServices(data.services);
    setIncludeVAT(data.includeVAT);
    setContractDate(data.contractDate);
    setActiveTab('preview'); // Set tab directly to preview contract loaded!
    setExportNotice(`Đã nạp Hợp đồng hoặc khách hàng ${data.companyB.name || data.contractNo}!`);
    setTimeout(() => setExportNotice(''), 3000);
  };

  const triggerPrintUnified = () => {
    window.print();
  };

  const copyExcelValuesQuick = async () => {
    try {
      const header = "Nội dung\tĐơn giá\tĐơn vị tính\tSố lượng\tGhi chú\n";
      const rows = services.map(s => `${s.serviceName}\t${s.unitPrice}\t${s.unit}\t${s.quantity}\t${s.note}`).join("\n");
      await navigator.clipboard.writeText(header + rows);
      setExportNotice('Đã copy dữ liệu bảng dịch vụ dạng Tab!');
      setTimeout(() => setExportNotice(''), 3000);
    } catch (err) {
      alert('Không thể truy cập bộ nhớ tạm sao chép.');
    }
  };

  const handleResetDocument = () => {
    if (confirm('Bạn có chắc chắn muốn xóa tất cả thông tin để viết hợp đồng mới?')) {
      setCompanyB({
        name: "",
        representative: "",
        position: "",
        address: "",
        taxCode: "",
        phone: "",
        bankAccount: ""
      });
      setServices([
        {
          id: Math.random().toString(36).substring(2, 9),
          serviceName: "",
          unitPrice: 0,
          quantity: 1,
          unit: "Gói",
          note: ""
        }
      ]);
      setAiTerms("");
      const today = new Date();
      setContractNo(`01-${today.getFullYear()}/BG-QDH`);
      setExportNotice('Đã làm mới bảng soạn thảo!');
      setTimeout(() => setExportNotice(''), 3000);
    }
  };

  const currentDraftObject = {
    companyA,
    companyB,
    services,
    includeVAT,
    vatRate,
    contractNo,
    contractDate,
    paymentTerms,
    aiGeneratedTerms: aiTerms
  };

  // Safe calculated draft capacity limit
  const draftMaxLimit = 50;
  const draftCount = savedDrafts.length;
  const draftPercentage = Math.min(100, Math.round((draftCount / draftMaxLimit) * 100));

  return (
    <div id="main-application" className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans flex antialiased overflow-hidden">
      
      {/* 1. LEFT SIDEBAR (Standard Sleek aside panel on desktop, hidden on print/mobile) */}
      <aside className="hidden lg:flex w-64 bg-slate-900 flex-col shrink-0 border-r border-slate-800 print:hidden select-none text-slate-300">
        
        {/* Sidebar Header QD BRAND */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-base tracking-wider shadow-md shadow-blue-500/20">
              QD
            </div>
            <div>
              <span className="text-white font-bold text-sm tracking-tight block">Quốc Dũng Home</span>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider font-semibold block uppercase">Document Suite</span>
            </div>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-5 space-y-5 overflow-y-auto">
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1.5 mb-2.5">Quản lý dữu liệu</div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={handleResetDocument}
                className="w-full flex items-center gap-3 px-4 py-3 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/15 font-bold text-xs text-left transition-all hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
              >
                <FileText className="w-4 h-4 opacity-80" />
                <span>Viết tài liệu mới</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl font-bold text-xs text-left transition-all cursor-pointer"
              >
                <Database className="w-4 h-4 text-slate-500" />
                <span>Lịch sử thanh toán</span>
              </button>

              <button
                type="button"
                onClick={triggerPrintUnified}
                className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl font-bold text-xs text-left transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>Xuất PDF / Bản in</span>
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1.5 mb-2.5">Trích xuất nhanh</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={triggerPrintUnified}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer"
                title="Bấm để in PDF"
              >
                PDF
              </button>
              <button
                type="button"
                onClick={copyExcelValuesQuick}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer"
                title="Copy dữ liệu thô dạng Excel Tab"
              >
                EXCEL
              </button>
            </div>
          </div>
        </nav>

        {/* LocalStorage quota state indicator */}
        <div className="p-5 mt-auto border-t border-slate-800 bg-slate-950/20">
          <div className="bg-slate-800/30 p-4 rounded-xl space-y-2 border border-slate-800/30">
            <div className="flex justify-between items-center text-[9px] font-bold tracking-wider text-slate-500 uppercase">
              <span>Bộ nhớ nháp</span>
              <span className="text-blue-400 font-mono">{draftCount}/{draftMaxLimit} bản nháp</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-300" 
                style={{ width: `${draftPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CREATOR CONTENT AREA (Header + grid inputs & previews) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header Panel */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shrink-0 print:hidden select-none">
          <div className="flex items-center gap-2.5">
            <span className="lg:hidden w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-[12px]">QD</span>
            <h1 className="text-sm sm:text-base font-bold text-slate-800 tracking-tight">Trình tạo Hợp đồng Kỹ thuật số</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block text-[11px] font-bold font-mono tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded">
              ID: {contractNo || '01-2026/BG'}
            </span>
            
            <button
              id="btn-print-header"
              type="button"
              onClick={triggerPrintUnified}
              className="bg-green-500 hover:bg-green-600 text-white px-4.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-green-500/20 flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cập nhật & Xuất file</span>
            </button>
          </div>
        </header>

        {/* Global Toast notifications for Copying/Resets */}
        {exportNotice && (
          <div className="mx-6 sm:mx-8 mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs font-bold text-blue-700 animate-pulse flex items-center gap-2 print:hidden shrink-0 shadow-sm">
            <Check className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Responsive Content Grid */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* MOBILE/TABLET COMPACT TABS BUTTONS BAR */}
          <div className="col-span-12 lg:hidden flex bg-slate-200/50 p-1 rounded-xl border border-slate-200/40">
            <button
              id="btn-tab-edit"
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-slate-600 ${activeTab === 'edit' ? 'bg-white text-slate-900 shadow-sm' : ''}`}
            >
              <FilePenLine className="w-3.5 h-3.5 text-slate-500" />
              1. Nhập Số Liệu & Sheet
            </button>
            <button
              id="btn-tab-preview"
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-slate-600 ${activeTab === 'preview' ? 'bg-white text-blue-600 shadow-sm' : ''}`}
            >
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              2. Xem & Xuất Văn Bản
            </button>
          </div>

          {/* LEFT WRITER PANEL (Form entries, saved drafts sidebar, and spreadsheet) */}
          <div className={`col-span-12 lg:col-span-6 space-y-6 ${activeTab === 'edit' ? 'block' : 'hidden lg:block'}`}>
            
            {/* Drafts board panel */}
            <SavedDrafts 
              currentDraft={currentDraftObject} 
              onLoadDraft={handleLoadDraft}
              savedDrafts={savedDrafts}
              setSavedDrafts={setSavedDrafts}
            />

            {/* General metadata and company dates details */}
            <CompanyForm
              companyA={companyA}
              companyB={companyB}
              setCompanyA={setCompanyA}
              setCompanyB={setCompanyB}
              contractNo={contractNo}
              setContractNo={setContractNo}
              contractDate={contractDate}
              setContractDate={setContractDate}
              paymentTerms={paymentTerms}
              setPaymentTerms={setPaymentTerms}
            />

            {/* Smart spreadsheet editor */}
            <ServiceSheet
              services={services}
              setServices={setServices}
              includeVAT={includeVAT}
              setIncludeVAT={setIncludeVAT}
              vatRate={vatRate}
            />

          </div>

          {/* RIGHT VIEWPORT PANEL (A4 print representation) */}
          <div className={`col-span-12 lg:col-span-6 space-y-6 ${activeTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
            <div className="lg:sticky lg:top-6 space-y-5">
              
              {/* Micro Helper tips */}
              <div className="bg-blue-50/50 border border-blue-100/50 rounded-2xl p-4.5 flex items-start gap-3 shadow-sm print:hidden">
                <Building2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-blue-800 block uppercase tracking-wider">Trợ lý Văn Bản Điện Tử</span>
                  <p className="text-[11px] text-blue-700/90 leading-relaxed font-sans font-medium">
                    Chọn tab <strong>Hợp đồng</strong>, <strong>Báo giá</strong>, hoặc <strong>Nghiệm thu</strong> dưới đây để tự động kết chuyển dữ liệu bảng kê tương ứng sang khung in A4 chuẩn chỉnh.
                  </p>
                </div>
              </div>

              {/* PDF Preview rendering engine */}
              <DocumentPreview
                companyA={companyA}
                companyB={companyB}
                services={services}
                includeVAT={includeVAT}
                vatRate={vatRate}
                contractNo={contractNo}
                contractDate={contractDate}
                paymentTerms={paymentTerms}
                aiTerms={aiTerms}
                setAiTerms={setAiTerms}
                activeTemplate={activeTemplate}
                setActiveTemplate={setActiveTemplate}
              />

            </div>
          </div>

        </div>

        {/* Desktop screen footer */}
        <footer className="bg-slate-900 border-t border-slate-850 text-center py-4 text-slate-500 text-[10px] select-none print:hidden shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-0.5 font-sans">
            <p>© 2026 CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ QUỐC DŨNG HOME. Bảo lưu mọi quyền.</p>
            <p className="font-mono text-[9px] text-slate-600">Trình soạn thảo điện tử thông minh. Nền tảng phát triển thiết kế bởi Sleek Interface Theme.</p>
          </div>
        </footer>

      </div>

      {/* Customer history payment dates modal overlay portal */}
      <CustomerHistory
        currentContractNo={contractNo}
        currentClient={companyB}
        currentServices={services}
        currentIncludeVAT={includeVAT}
        currentVatRate={vatRate}
        currentContractDate={contractDate}
        onLoadContract={handleLoadContractFromHistory}
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
      />

    </div>
  );
}
