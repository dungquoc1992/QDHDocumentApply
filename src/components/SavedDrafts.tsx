import React, { useState } from 'react';
import { DocumentDraft } from '../types';
import { Save, FolderOpen, Trash2, Calendar, UserCheck, PlusCircle, Check } from 'lucide-react';

interface SavedDraftsProps {
  currentDraft: Omit<DocumentDraft, 'id' | 'updatedAt' | 'title'>;
  onLoadDraft: (draft: DocumentDraft) => void;
  savedDrafts: DocumentDraft[];
  setSavedDrafts: React.Dispatch<React.SetStateAction<DocumentDraft[]>>;
}

export default function SavedDrafts({
  currentDraft,
  onLoadDraft,
  savedDrafts,
  setSavedDrafts,
}: SavedDraftsProps) {
  
  const [newTitle, setNewTitle] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const saveCurrentAsDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const draftId = Math.random().toString(36).substring(2, 9);
    const currentDate = new Date().toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    const draftToSave: DocumentDraft = {
      ...currentDraft,
      id: draftId,
      title: newTitle.trim(),
      updatedAt: currentDate,
    };

    setSavedDrafts(prev => {
      const existingIdx = prev.findIndex(d => d.title.toLowerCase() === newTitle.trim().toLowerCase());
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = draftToSave;
        return updated;
      }
      return [draftToSave, ...prev];
    });

    setNewTitle('');
    setSuccessMsg('Đã lưu dữ liệu thành công!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const deleteDraft = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa bản ghi nhớ này?')) {
      setSavedDrafts(prev => prev.filter(d => d.id !== id));
    }
  };

  const loadMockSampleOne = () => {
    const mockB: DocumentDraft = {
      id: 'mock-1',
      title: 'Hợp đồng Thiết kế Web & Marketing - Galaxy Hub',
      updatedAt: '23/05/2026 12:00',
      companyA: {
        name: "CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ QUỐC DŨNG HOME",
        representative: "Ông ĐINH QUỐC DŨNG",
        position: "Giám Đốc",
        address: "72/3 Bành Văn Trân, Phường Tân Sơn Nhất, TP Hồ Chí Minh",
        taxCode: "0318323789",
        phone: "0932678083",
        bankAccount: "909202698 – Ngân hàng TMCP Á Châu (ACB)"
      },
      companyB: {
        name: "CÔNG TY CỔ PHẦN CÔNG NGHỆ & TRUYỀN THÔNG GALAXY HUB",
        representative: "Bà Nguyễn Thị Minh Thư",
        position: "Trưởng phòng Marketing",
        address: "74-76 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP Hồ Chí Minh",
        taxCode: "0315894123",
        phone: "0901234567",
        bankAccount: "102384729 - Ngân hàng Vietcombank"
      },
      services: [
        {
          id: 's-1',
          serviceName: 'Gói xây dựng Website doanh nghiệp và Tối ưu SEO tối đa',
          unitPrice: 18500000,
          quantity: 1,
          unit: 'Gói',
          note: 'Thiết kế chuẩn UX/UI, tối ưu hóa di động, tặng 1 năm Hosting tốc độ cao'
        },
        {
          id: 's-2',
          serviceName: 'Dịch vụ Setup và Quản trị Fanpage Facebook trọn gói chuyên sâu',
          unitPrice: 4500000,
          quantity: 3,
          unit: 'Tháng',
          note: 'Cam kết tối thiểu 15 bài viết chuẩn content, 10 thiết kế ảnh premium, báo cáo định kỳ'
        },
        {
          id: 's-3',
          serviceName: 'Quản trị và Đo tối ưu Quảng cáo Google Search & Facebook Ads',
          unitPrice: 6000000,
          quantity: 2,
          unit: 'Tháng',
          note: 'Ngân sách phân bổ độc lập, cam kết CPA tối ưu nhất cho đại lý'
        }
      ],
      includeVAT: true,
      vatRate: 8,
      contractNo: "12/2026/HDD-QDH",
      contractDate: "ngày 23 tháng 05 năm 2026",
      paymentTerms: "Thanh toán làm 2 đợt:\n- Đợt 1: Tạm ứng trước 50% ngay sau khi ký hợp đồng.\n- Đợt 2: Tất toán 50% còn lại trong vòng 05 ngày sau khi nghiệm thu toàn bộ sản phẩm bàn giao."
    };
    onLoadDraft(mockB);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6" id="saved-drafts-panel">
      
      {/* Save Draft Area */}
      <div>
        <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2.5 flex items-center gap-2">
          <Save className="w-4 h-4 text-blue-600 animate-pulse" />
          Lưu bản nháp hiện tại
        </h4>
        <form onSubmit={saveCurrentAsDraft} className="flex gap-2">
          <input
            id="input-draft-title"
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Tên gợi nhớ: VD: Khách hàng Galaxy Hub..."
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 bg-[#F8FAFC]/70 transition-all font-medium placeholder:text-slate-400"
          />
          <button
            id="btn-save-draft"
            type="submit"
            className="px-4 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-semibold shadow-md shadow-blue-500/10 flex items-center gap-1.5 cursor-pointer shrink-0 transition-all active:scale-[0.98]"
          >
            Lưu nháp
          </button>
        </form>
        {successMsg && (
          <p className="text-[11px] text-emerald-600 font-semibold mt-2 flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            {successMsg}
          </p>
        )}
      </div>

      <div className="h-px bg-slate-100"></div>

      {/* Drafts Archive Directory */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <FolderOpen className="w-4 h-4 text-slate-400" />
            Bản ghi nhớ lưu trữ ({savedDrafts.length})
          </h4>
          
          <button
            id="btn-load-sample"
            type="button"
            onClick={loadMockSampleOne}
            className="text-[10px] text-blue-600 hover:text-blue-700 font-bold tracking-tight hover:underline cursor-pointer"
          >
            Tải dữ liệu mẫu
          </button>
        </div>

        {savedDrafts.length === 0 ? (
          <div className="text-center py-7 px-4 border border-dashed border-slate-200 rounded-2xl bg-[#F8FAFC]/50">
            <p className="text-xs text-slate-400">Không tìm thấy bản lưu trữ nào.</p>
            <button
              id="btn-quick-sample"
              type="button"
              onClick={loadMockSampleOne}
              className="text-[11px] text-blue-600 font-bold hover:underline mt-2 inline-flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Nạp dữ liệu mẫu tức thì
            </button>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {savedDrafts.map((draft) => (
              <div
                id={`draft-item-${draft.id}`}
                key={draft.id}
                onClick={() => onLoadDraft(draft)}
                className="group flex justify-between items-start text-left p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/20 cursor-pointer transition-all duration-150 shadow-2xs hover:shadow-xs"
              >
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700 group-hover:text-blue-700 block line-clamp-1 transition-colors">
                    {draft.title}
                  </span>
                  
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="flex items-center gap-0.5 bg-slate-105 px-1.5 py-0.5 rounded font-mono">
                      <Calendar className="w-3 h-3 text-slate-400 mr-0.5" />
                      {draft.updatedAt}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <UserCheck className="w-3 h-3 text-blue-500 shrink-0 mr-0.5" />
                      {draft.companyB.name || "Khách chưa nhập"}
                    </span>
                  </div>
                </div>

                <button
                  id={`btn-delete-draft-${draft.id}`}
                  type="button"
                  onClick={(e) => deleteDraft(draft.id, e)}
                  className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Xóa nháp"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
