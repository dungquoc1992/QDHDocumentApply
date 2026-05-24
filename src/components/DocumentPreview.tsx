import React, { useRef, useState } from 'react';
import { Company, ServiceItem, TemplateType } from '../types';
import { FileText, Printer, FileDown, Sparkles, RefreshCw, AlertCircle, Copy, Check } from 'lucide-react';
import { numberToVietnameseWords } from '../utils/numberToVietnameseWords';
import { exportToWord } from '../utils/wordExport';

interface DocumentPreviewProps {
  companyA: Company;
  companyB: Company;
  services: ServiceItem[];
  includeVAT: boolean;
  vatRate: number;
  contractNo: string;
  contractDate: string;
  paymentTerms: string;
  aiTerms: string;
  setAiTerms: (val: string) => void;
  activeTemplate: TemplateType;
  setActiveTemplate: (val: TemplateType) => void;
}

export default function DocumentPreview({
  companyA,
  companyB,
  services,
  includeVAT,
  vatRate,
  contractNo,
  contractDate,
  paymentTerms,
  aiTerms,
  setAiTerms,
  activeTemplate,
  setActiveTemplate,
}: DocumentPreviewProps) {
  
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  
  const printContainerRef = useRef<HTMLDivElement>(null);

  // Math Calculations
  const subTotal = services.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const vatAmount = includeVAT ? Math.round(subTotal * (vatRate / 100)) : 0;
  const grandTotal = subTotal + vatAmount;

  // Trigger browser A4 printing
  const handlePrint = () => {
    window.print();
  };

  // Convert current HTML preview to Microsoft Word doc file
  const handleExportWord = () => {
    if (!printContainerRef.current) return;
    
    let filename = 'Tai_lieu';
    if (activeTemplate === 'contract') {
      filename = `Hop_dong_Quoc_Dung_Home_${companyB.name ? companyB.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Chua_dat_ten'}`;
    } else if (activeTemplate === 'quotation') {
      filename = `Bao_gia_Quoc_Dung_Home_${companyB.name ? companyB.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Chua_dat_ten'}`;
    } else {
      filename = `Bien_ban_Nghiem_thu_Quoc_Dung_Home_${companyB.name ? companyB.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Chua_dat_ten'}`;
    }
    
    // Pass the actual innerHTML of the preview content container
    exportToWord(filename, printContainerRef.current.innerHTML);
  };

  // Copy current template as Rich Text so users can paste directly into Word without saving file!
  const handleCopyToClipboard = async () => {
    if (!printContainerRef.current) return;
    try {
      const type = 'text/html';
      const blob = new Blob([printContainerRef.current.innerHTML], { type });
      const data = [new ClipboardItem({ [type]: blob })];
      await navigator.clipboard.write(data);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      // Fallback: standard copy text
      try {
        await navigator.clipboard.writeText(printContainerRef.current.innerText);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 3000);
      } catch (e) {
        console.error('Không thể copy:', e);
      }
    }
  };

  // Call the server Gemini AI helper to write custom contract terms based on entered media table
  const generateAiClauses = async () => {
    setLoadingAi(true);
    setAiError('');
    try {
      const response = await fetch('/api/gemini/generate-terms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyB, services }),
      });
      const data = await response.json();
      if (data.success && data.text) {
        setAiTerms(data.text);
      } else {
        setAiError(data.error || 'Có lỗi xảy ra khi tạo điều khoản AI.');
      }
    } catch (err: any) {
      setAiError(err?.message || 'Không thể kết nối với máy chủ AI.');
    } finally {
      setLoadingAi(false);
    }
  };

  const renderActiveTemplate = () => {
    switch (activeTemplate) {
      case 'contract':
        const half1 = Math.round(grandTotal * 0.5);
        const half2 = grandTotal - half1;
        return (
          <div className="text-black font-sans leading-relaxed text-sm antialiased" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
            {/* National Motto */}
            <div className="text-center mb-6">
              <p className="font-bold text-base uppercase tracking-wider mb-1">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-bold text-sm tracking-wide mb-1">Độc lập - Tự do - Hạnh phúc</p>
              <p className="text-[13px] font-bold">_______o0o_______</p>
            </div>

            {/* Document Title */}
            <div className="text-center mb-8">
              <h1 className="text-xl font-bold uppercase mb-2">HỢP ĐỒNG DỊCH VỤ</h1>
              <p className="font-bold italic text-slate-800 text-xs">Số: {contractNo || '................/HĐDV/QDH'} – QUỐC DŨNG HOME</p>
            </div>

            <div className="space-y-4 mb-6 text-[13px]">
              <p className="italic font-sans">
                - Căn cứ vào Bộ luật dân sự của Nước Cộng hoà Xã hội Chủ nghĩa Việt Nam số 91/2015/QH13 được Quốc hội thông qua ngày 24/11/2015;<br />
                - Căn cứ Luật Thương mại của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam số 36/2005/QH11 được Quốc hội thông qua ngày 14/6/2005;<br />
                - Căn cứ theo chức năng, nhu cầu và sự thoả thuận của hai bên.
              </p>
              <p className="font-sans">Hôm nay, {contractDate || 'ngày.......tháng.......năm 2026'}, tại Thành Phố Hồ Chí Minh, chúng tôi gồm có:</p>
            </div>

            {/* BÊN A */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[14px] mb-2">
                BÊN A: CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ QUỐC DŨNG HOME
              </p>
              <div className="grid grid-cols-1 gap-1.5 pl-4 border-l-2 border-slate-300">
                <p><span className="font-bold">Người đại diện:</span> {companyA.representative || 'Ông ĐINH QUỐC DŨNG'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span className="font-bold">Chức vụ:</span> {companyA.position || 'Giám Đốc'}</p>
                <p><span className="font-bold">Địa chỉ:</span> {companyA.address}</p>
                <p><span className="font-bold">Mã số thuế:</span> {companyA.taxCode}</p>
                <p><span className="font-bold">Số điện thoại:</span> {companyA.phone || '...................................................'}</p>
                <p><span className="font-bold">Tài khoản ngân hàng:</span> {companyA.bankAccount || '909202698 – Ngân hàng TMCP Á Châu (ACB)'}</p>
              </div>
            </div>

            {/* BÊN B */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[14px] mb-2">
                BÊN B: {companyB.name || '..................................................................................................'}
              </p>
              <div className="grid grid-cols-1 gap-1.5 pl-4 border-l-2 border-orange-300">
                <p><span className="font-bold">Người đại diện:</span> {companyB.representative || '........................................................'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span className="font-bold">Chức vụ:</span> {companyB.position || '........................................................'}</p>
                <p><span className="font-bold">Địa chỉ:</span> {companyB.address || '..................................................................................................'}</p>
                <p><span className="font-bold">Mã số thuế:</span> {companyB.taxCode || '...................................................................................'}</p>
                <p><span className="font-bold">Số điện thoại:</span> {companyB.phone || '...................................................................................'}</p>
                <p><span className="font-bold">Tài khoản ngân hàng:</span> {companyB.bankAccount || '..................................................................................................'}</p>
              </div>
            </div>

            <p className="mb-4 text-[13px] italic font-sans text-slate-700">“Hai Bên” trong hợp đồng này được hiểu là Bên A và Bên B. Hai Bên thống nhất ký kết hợp đồng dịch vụ này với các điều khoản cụ thể sau:</p>

            {/* ĐIỀU 1: NỘI DUNG HỢP ĐỒNG */}
            <div className="space-y-3 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 1: Nội dung hợp đồng</p>
              <p className="leading-relaxed">
                Bên B đồng ý sử dụng và Bên A đồng ý nhận cung cấp dịch vụ <span className="font-bold">“{services.map(s => s.serviceName).filter(Boolean).join(', ') || 'Quay phim, chụp hình sự kiện ngày 29.5.2026'}”</span> theo yêu cầu của Bên B.
              </p>
              
              <p className="font-bold pl-2">1. Thông tin cụ thể về dịch vụ cung cấp như sau:</p>
              <table className="w-full border-collapse border border-black text-[12px] my-4 leading-normal">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-2 py-2 text-center font-bold w-12">STT</th>
                    <th className="border border-black px-2 py-2 text-left font-bold">Nội dung dịch vụ</th>
                    <th className="border border-black px-2 py-2 text-center font-bold w-20">Số lượng</th>
                    <th className="border border-black px-2 py-2 text-center font-bold w-20">Đơn vị</th>
                    <th className="border border-black px-2 py-2 text-right font-bold w-32">Đơn giá (VNĐ)</th>
                    <th className="border border-black px-2 py-2 text-right font-bold w-32">Thành tiền (VNĐ)</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s, index) => (
                    <tr key={s.id} className="border border-black">
                      <td className="border border-black px-2 py-1.5 text-center">{index + 1}</td>
                      <td className="border border-black px-2 py-1.5">
                        <p className="font-semibold">{s.serviceName || 'Dịch vụ chưa nhập nội dung'}</p>
                        {s.note && <p className="text-[10px] text-slate-500 italic mt-0.5">{s.note}</p>}
                      </td>
                      <td className="border border-black px-2 py-1.5 text-center">{s.quantity}</td>
                      <td className="border border-black px-2 py-1.5 text-center">{s.unit || 'Gói'}</td>
                      <td className="border border-black px-2 py-1.5 text-right">{s.unitPrice.toLocaleString('vi-VN')}</td>
                      <td className="border border-black px-2 py-1.5 text-right">{(s.unitPrice * s.quantity).toLocaleString('vi-VN')}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold">Tổng cộng chưa thuế:</td>
                    <td className="border border-black px-3 py-1.5 text-right font-bold">{subTotal.toLocaleString('vi-VN')}</td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold">Thuế GTGT VAT (8%):</td>
                    <td className="border border-black px-3 py-1.5 text-right font-bold">{includeVAT ? `${vatAmount.toLocaleString('vi-VN')}` : 'Chưa tính VAT'}</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold text-[13px]">Tổng cộng giá trị (Đã bao gồm VAT):</td>
                    <td className="border border-black px-3 py-1.5 text-right font-bold text-[13px]">{grandTotal.toLocaleString('vi-VN')}</td>
                  </tr>
                </tbody>
              </table>

              <p className="font-sans italic pl-2">
                <span className="font-bold text-slate-800">Bằng chữ: </span> {numberToVietnameseWords(grandTotal)}
              </p>

              <p className="font-bold pl-2">2. Phương thức bàn giao sản phẩm:</p>
              <p className="pl-6">- 01 đường link lưu trữ trên Google Drive.</p>
              <p className="pl-6">- Thời gian lưu trữ: 01 Năm đối với sản phẩm hoàn chỉnh, 06 tháng đối với source gốc quay thực tế.</p>
            </div>

            {/* ĐIỀU 2: GIÁ TRỊ HỢP ĐỒNG, TIẾN ĐỘ VÀ HÌNH THỨC THANH TOÁN */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 2: Giá trị Hợp đồng, tiến độ và hình thức thanh toán</p>
              <p className="font-semibold">1. Giá trị Hợp đồng:</p>
              <p className="pl-4 leading-relaxed">
                Tổng giá trị Hợp đồng (đã bao gồm thuế VAT 8%): <span className="font-bold">{grandTotal.toLocaleString('vi-VN')} VNĐ</span> (Bằng chữ: <span className="font-bold italic">{numberToVietnameseWords(grandTotal)}</span>.)
              </p>
              
              <p className="font-semibold">2. Tiến độ thanh toán:</p>
              <p className="pl-4">Bên B thanh toán cho Bên A chia làm 2 đợt như sau:</p>
              <div className="pl-6 space-y-1">
                <p>
                  <span className="font-semibold">- Đợt 1:</span> Thanh toán 50% giá trị hợp đồng trước khi triển khai dịch vụ, tương ứng với số tiền <span className="font-bold">{half1.toLocaleString('vi-VN')} VNĐ</span> (Bằng chữ: <span className="italic">{numberToVietnameseWords(half1)}</span>)
                </p>
                <p>
                  <span className="font-semibold">- Đợt 2:</span> Thanh toán 50% giá trị còn lại cho bên A bao gồm các chi phí phát sinh (nếu có) trong vòng 07 ngày sau khi bên A bàn giao sản phẩm và bên B nghiệm thu sản phẩm, tương ứng với số tiền <span className="font-bold">{half2.toLocaleString('vi-VN')} VNĐ</span> (Bằng chữ: <span className="italic">{numberToVietnameseWords(half2)}</span>)
                </p>
              </div>
              <p className="pl-4">
                <span className="font-semibold">Phương thức thanh toán:</span> Chuyển khoản qua số tài khoản đại diện Bên A.
              </p>
            </div>

            {/* ĐIỀU 3: QUYỀN VÀ TRÁCH NHIỆM */}
            <div className="space-y-3 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 3: Quyền và trách nhiệm của các Bên</p>
              
              <p className="font-bold">3.1 Quyền và trách nhiệm của Bên B:</p>
              <ol className="list-decimal pl-6 space-y-1">
                <li>Bên B được toàn quyền sử dụng và khai thác hình ảnh, sản phẩm tại Điều 1, không giới hạn về thời gian.</li>
                <li>Có quyền yêu cầu Bên A cung cấp lịch làm việc để Bên B kịp thời phối hợp trong quá trình thực hiện hợp đồng.</li>
                <li>Có quyền nghiệm thu kịch bản và sản phẩm hoàn chỉnh, đưa ra các yêu cầu chỉnh sửa, bổ sung tối đa không quá 03 lần dựa trên nội dung đã thống nhất kể từ khi Bên A bàn giao sản phẩm demo lần 1. Từ lần chỉnh sửa thứ 04 sẽ được tính vào chi phí phát sinh và được sự thống nhất của hai bên.</li>
                <li>Nếu các sản phẩm của Bên A không đạt chất lượng theo Điều 1 tại Hợp đồng này thì bên B có quyền từ chối nhận sản phẩm và Bên A phải chỉnh sửa theo đúng chất lượng đã cam kết.</li>
                <li>Bên B có nghĩa vụ cung cấp đầy đủ thông tin, tài liệu và tạo điều kiện tốt nhất cho Bên A thực hiện công việc trong phạm vi Hợp đồng. Trong trường hợp 2 bên không thể sắp xếp lịch làm việc theo Hợp đồng thì sẽ có Phụ lục điều chỉnh lịch bàn giao sản phẩm theo thời gian tương ứng.</li>
                <li>Bên B chịu trách nhiệm hoàn toàn về tính xác thực của các thông tin, tài liệu đã cung cấp cho Bên A trước pháp luật.</li>
                <li>Bên B có trách nhiệm thanh toán đầy đủ và đúng hạn theo hợp đồng cho Bên A.</li>
                <li>Khi có sự tranh chấp của bên thứ ba về những nội dung thông tin kinh tế, nhãn hiệu hàng hoá, bản quyền……đối với Bên B thì Bên B phải tự mình giải quyết, trong trường hợp đó Bên A có quyền đơn phương đình chỉ Hợp đồng và yêu cầu Bên B chịu trách nhiệm bồi thường chi phí cho Bên A (nếu có).</li>
                <li>Bên B có quyền kiểm tra, giám sát việc thực hiện Hợp đồng theo nội dung, điều khoản đã ký kết.</li>
                <li>Các quyền và nghĩa vụ khác theo quy định của Hợp đồng này và quy định của pháp luật.</li>
              </ol>

              <p className="font-bold mt-2">3.2 Quyền và trách nhiệm của Bên A:</p>
              <ol className="list-decimal pl-6 space-y-1">
                <li>Bên A có quyền yêu cầu bên B cung cấp đầy đủ thông tin và tài liệu đúng thời hạn.</li>
                <li>Bên A có quyền yêu cầu bên B thanh toán đúng thời gian và giá trị Hợp đồng theo Khoản 2 - Điều 2 tại hợp đồng này.</li>
                <li>Bên A không cung cấp bất kỳ nội dung nào bao gồm tài liệu, hình ảnh, video do Bên B cung cấp cho Bên A, hoặc các nội dung do Bên A tạo ra với mục đích đáp ứng nghĩa vụ thực hiện hợp đồng, cho bất kỳ bên thứ ba nào khác, với bất kỳ mục đích nào khác; ngoại trừ sử dụng hình ảnh hoàn chỉnh do Bên A sản xuất cho Bên B với mục đích giới thiệu về năng lực sản xuất của Bên A và không phục vụ cho mục đích thương mại khác.</li>
                <li>Bên A không sử dụng sản phẩm này để thay mặt Bên B thực hiện bất kỳ giao dịch, cam kết nào.</li>
                <li>Bên A có nghĩa vụ đảm bảo thực hiện công việc theo đúng tiến độ và chất lượng quy định tại Hợp đồng.</li>
                <li>Có trách nhiệm cung cấp lịch làm việc cho Bên B để Bên B kịp thời phối hợp trong quá trình thực hiện sản xuất.</li>
                <li>Đảm bảo hình ảnh đủ tiêu chuẩn để phân phối trên các nền tảng website, phù hợp văn hóa và pháp luật Việt Nam.</li>
                <li>Bên A có trách nhiệm cung cấp cho Bên B file quay dự án định dạng .mp4, .mov, . Và các ấn phẩm liên quan nếu Bên B yêu cầu ngay sau khi Bên B hoàn tất thanh toán toàn bộ giá trị Hợp đồng.</li>
                <li>Có quyền từ chối chỉnh sửa của Bên B nếu đã chỉnh sửa quá 03 (ba) lần nếu không có khoản chi phí phát sinh hoặc việc chỉnh sửa, bổ sung các nội dung ngoài phạm vi công việc tại Điều 1 của Hợp đồng.</li>
                <li>Bên A có trách nhiệm bảo mật thông tin, tài liệu do Bên B cung cấp, ngoài các nội dung trong sản phẩm của Hợp đồng.</li>
                <li>Các quyền và nghĩa vụ khác theo quy định của Hợp đồng này và quy định của pháp luật.</li>
              </ol>
            </div>

            {/* ĐIỀU 4: PHẠT VI PHẠM VÀ BỒI THƯỜNG THIỆT HẠI */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 4: Phạt vi phạm và bồi thường thiệt hại</p>
              <p className="leading-relaxed">
                4.1. Trường hợp một Bên vi phạm các nghĩa vụ Hợp đồng, Bên vi phạm chịu phạt vi phạm Hợp đồng với mức phạt vi phạm là 8% giá trị phần nghĩa vụ Hợp đồng bị vi phạm.<br />
                4.2. Trường hợp hành vi vi phạm Hợp đồng gây thiệt hại cho Bên bị vi phạm, Bên vi phạm bồi thường thiệt hại cho Bên bị vi phạm với giá trị bằng giá trị tổn thất thực tế, trực tiếp mà Bên bị vi phạm phải chịu do Bên vi phạm gây ra, cộng với khoản lợi ích trực tiếp mà Bên bị vi phạm đáng lẽ được hưởng nếu không có hành vi vi phạm.<br />
                4.3. Hành vi vi phạm, thiệt hại và lợi ích đáng lẽ được hưởng nói trên phải được một bên thứ ba có thẩm quyền độc lập chứng minh. Chi phí chứng minh do Bên có yêu cầu chi trả.
              </p>
            </div>

            {/* ĐIỀU 5: BẢN QUYỀN VÀ LƯU TRỮ THÔNG TIN */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 5: Bản quyền và lưu trữ thông tin</p>
              <p className="leading-relaxed">
                1. Bản quyền toàn bộ thông tin, hình ảnh do Bên B cung cấp cho Bên A thuộc về Bên B.<br />
                2. Sản phẩm hoàn chỉnh do Bên A sản xuất thuộc quyền sở hữu duy nhất và trọn vẹn của Bên B sau khi Bên B hoàn thành nghĩa vụ thanh toán.<br />
                3. Bên A cam kết sử dụng hình ảnh, âm nhạc có bản quyền hợp pháp. Nếu vi phạm thì bên A chịu hoàn toàn trách nhiệm trước pháp luật và trước bên bị xâm phạm bản quyền, đồng thời phải bồi thường cho Bên B toàn bộ thiệt hại phát sinh.<br />
                4. Bên A sẽ bàn giao ngay khi Bên B hoàn tất đồng thời lưu trữ thông tin về sản phẩm bao gồm: dữ liệu quay, âm nhạc, hình ảnh thông tin có liên quan theo như khoản 3 điều 1 hoàn toàn miễn phí tuyển dụng kể từ ngày bàn giao sản phẩm hoàn thiện.
              </p>
            </div>

            {/* ĐIỀU 6: HIỆU LỰC HỢP ĐỒNG VÀ GIẢI QUYẾT TRANH CHẤP */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 6 : Hiệu lực Hợp đồng và giải quyết tranh chấp</p>
              <p className="leading-relaxed">
                1. Hợp đồng có hiệu lực kể từ ngày ký và hết hiệu lực khi hai bên hoàn thành toàn bộ nghĩa vụ phát sinh từ Hợp đồng.<br />
                2. Hợp đồng này sẽ chấm dứt trong các trường hợp sau:<br />
                &nbsp;&nbsp;&nbsp;&nbsp;2.1. Theo thỏa thuận bằng văn bản của Hai Bên. Trường hợp này, Các Bên hoàn thành các nghĩa vụ đối với nhau theo văn bản thỏa thuận chấm dứt.<br />
                &nbsp;&nbsp;&nbsp;&nbsp;2.2. Sau khi các bên hoàn thành tất cả các nghĩa vụ theo quy định của Hợp đồng và Phụ lục của Hợp đồng, các bên sẽ thực hiện thanh lý chấm dứt Hợp đồng.<br />
                &nbsp;&nbsp;&nbsp;&nbsp;2.3. Bên A có quyền đơn phương chấm dứt Hợp đồng trong trường hợp Bên B không bàn giao Sản Phẩm đáp ứng đầy đủ các yêu cầu, tiêu chuẩn chất lượng theo yêu cầu của Bên A và/hoặc quy định tại Hợp đồng và Phụ lục của Hợp đồng trong thời hạn và theo phương thức quy định tại Điều 1 của Hợp đồng không do Bất Khả Kháng và/hoặc không do lỗi của Bên A.<br />
                &nbsp;&nbsp;&nbsp;&nbsp;2.4. Khi một Bên vi phạm các điều khoản và điều kiện của Hợp đồng nhưng không chấm dứt việc vi phạm và khắc phục hậu quả trong vòng 15 (mười lăm) ngày kể từ ngày nhận được thông báo bằng văn bản yêu cầu chấm dứt/khắc phục vi phạm của Bên kia, Bên bị vi phạm có quyền đơn phương chấm dứt Hợp đồng bằng cách gửi thông báo bằng văn bản cho Bên vi phạm. Thông báo về việc chấm dứt Hợp đồng phải được gửi tới Bên còn lại tối thiểu là 15 (mười lăm) ngày trước khi chấm dứt Hợp đồng.<br />
                &nbsp;&nbsp;&nbsp;&nbsp;2.5. Các trường hợp khác theo quy định của pháp luật.<br />
                3. Trong mọi trường hợp chấm dứt hợp đồng, Bên A đồng ý thanh toán cho Bên B đối với hạng mục đã hoàn thành được Bên A nghiệm thu bằng văn bản. Số tiền chênh lệch do giá trị đã thanh toán/tạm ứng lớn hơn giá trị được nghiệm thu (nếu có) phải được Bên B hoàn trả cho Bên A ngay tại thời điểm chấm dứt Hợp đồng này.<br />
                4. Bất kỳ sự thay đổi, bổ sung nào của Hợp đồng, hai bên đều phải lập phụ lục Hợp đồng có ký, đóng dấu hợp pháp của hai bên.<br />
                5. Hợp đồng này vẫn có giá trị trong những trường hợp một trong hai Bên có sự thay đổi về nhân sự, cơ cấu quản lý (chia, tách, sáp nhập, hợp nhất, chuyển đổi…).<br />
                6. Khi có phát sinh bởi bên thứ 3, nếu có vướng mắc gì thì Các Bên chủ động thương lượng, hòa giải để giải quyết trên tinh thần hợp tác, tôn trọng lẫn nhau để tiếp tục thực hiện đúng Hợp đồng đã ký kết. Trong trường hợp không thể tiếp tục Hợp đồng, Các Bên có thể thỏa thuận bằng văn bản để chấm dứt Hợp đồng. Hoặc, nếu hai Bên không tự giải quyết được trong vòng ba mươi (30) ngày kể từ ngày phát sinh tranh chấp thì mỗi Bên đều sẽ có quyền chuyển vụ việc tới Toà án có thẩm quyền để giải quyết theo quy định của pháp luật.
              </p>
            </div>

            {/* ĐIỀU 7: SỰ KIỆN BẤT KHẢ KHÁNG */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 7: Sự kiện bất khả kháng</p>
              <p className="leading-relaxed">
                1. Các Bên sẽ không bị coi là vi phạm Hợp đồng và không phải chịu trách nhiệm về việc không thực hiện, hay chậm thực hiện các nghĩa vụ của mình theo Hợp đồng do các nguyên nhân bất khả kháng như thiên tai, hỏa hoạn, thời tiết, chiến tranh, cấm đường, sự ngăn cấm của các cơ quan có thẩm quyền, thiếu nhân lực hay hàng hóa không thể lường trước được do hoạt động của Chính phủ hoặc dịch bệnh gây ra.<br />
                2. Khi sự kiện bất khả kháng xảy ra, hai bên có nghĩa vụ thông báo bằng văn bản cho bên còn lại trong vòng 05 ngày kể từ ngày sự kiện bất khả kháng xảy ra và phải tiến hành các biện pháp ngăn ngừa hợp lý và các biện pháp thay thế cần thiết để hạn chế tối đa ảnh hưởng do sự kiện bất khả kháng gây ra.
              </p>
            </div>

            {/* ĐIỀU 8: ĐIỀU KHOẢN CHUNG */}
            <div className="space-y-2 mb-6 text-[13px]">
              <p className="font-bold uppercase text-[13px]">ĐIỀU 8: Điều khoản chung</p>
              <p className="leading-relaxed">
                1. Hợp đồng này không được phép chuyển nhượng cho bên thứ ba khi chưa được sự thông báo và đồng ý chính thức bằng văn bản của bên còn lại.<br />
                2. Các phụ lục chi tiết đính kèm theo Hợp đồng này là phần không tách rời.<br />
                3. Các vấn đề phát sinh liên quan trong quá trình thực hiện Hợp đồng, nếu trong Hợp đồng không quy định và các bên không thoả thuận được thì thực hiện theo các quy định của pháp luật Việt Nam hiện hành.<br />
                4. Trong trường hợp có bất kỳ điều khoản nào của Hợp đồng này bị xem là vô hiệu hay không thể thực hiện được theo quy định của pháp luật, điều khoản đó sẽ được hủy bỏ và những điều khoản còn lại vẫn tiếp tục có hiệu lực và, nếu cần thiết, Hợp đồng sẽ được sửa đổi bởi Các Bên để phản ánh tinh thần pháp luật của Hợp đồng này trong phạm vi cao nhất có thể.<br />
                5. Các Bên xác nhận rằng việc giao kết Hợp đồng này là hoàn toàn tự nguyện, không giả tạo, không bị ép buộc, lừa dối, đe dọa, nhầm lẫn. Đại diện các Bên đã đọc lại, hiểu rõ, nhất trí và cùng ký tên dưới đây.<br />
                6. Hợp đồng được lập thành 2 (hai) bản có giá trị pháp lý như nhau, bên A giữ 1 (một) bản, bên B giữ 1 (một) bản để cùng theo dõi và đôn đốc thực hiện.
              </p>
            </div>

            {/* AI Phụ lục if generated */}
            {aiTerms && (
              <div className="mt-6 pt-4 border-t border-dashed border-slate-300 page-break-before">
                <p className="font-bold uppercase text-[13px] text-blue-800 mb-2">PHỤ LỤC: KHỐI LƯỢNG CÔNG VIỆC CHI TIẾT (Tự động hóa bởi Gemini AI)</p>
                <div className="p-4 bg-slate-50 border border-slate-205 rounded-xl text-[12px] whitespace-pre-line leading-relaxed text-slate-800 font-sans italic">
                  {aiTerms}
                </div>
              </div>
            )}

            {/* Signatures and approvals */}
            <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-2 text-center text-[13px] gap-4" style={{ pageBreakInside: 'prevent' }}>
              <div>
                <p className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN B</p>
                <p className="font-bold uppercase mb-16">GIÁM ĐỐC</p>
                <p className="font-bold mt-8">{companyB.representative || '..............................................'}</p>
              </div>
              <div>
                <p className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN A</p>
                <p className="font-bold uppercase mb-16">GIÁM ĐỐC</p>
                <p className="font-bold mt-8">{companyA.representative || 'ĐINH QUỐC DŨNG'}</p>
              </div>
            </div>
          </div>
        );


      case 'quotation':
        return (
          <div className="text-black font-sans leading-relaxed text-sm antialiased" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
            {/* Header branding logo and info */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-5 mb-6">
              <div className="space-y-1">
                <p className="font-black text-slate-800 text-lg tracking-tight">QUỐC DŨNG HOME</p>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Digital Media & Home Services</p>
              </div>
              <div className="text-right text-[11px] text-slate-600 space-y-0.5">
                <p className="font-bold">{companyA.name}</p>
                <p>Địa chỉ: {companyA.address}</p>
                <p>Tax: {companyA.taxCode} | Phone: {companyA.phone}</p>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center mb-8">
              <h1 className="text-xl font-bold uppercase mb-1">BẢNG BÁO GIÁ DỊCH VỤ DIGITAL MEDIA</h1>
              <p className="text-xs text-slate-400 font-mono">Mã số báo giá: {contractNo || 'QD-BG/2026-01'}</p>
              <p className="text-xs text-slate-500 italic mt-1">Hồ Chí Minh, {contractDate || 'ngày 23 tháng 05 năm 2026'}</p>
            </div>

            {/* Introduction paragraph */}
            <div className="mb-6 space-y-2 text-[13px]">
              <p><span className="font-bold">Kính gửi đối tác:</span> <span className="font-bold">{companyB.name || 'Quý Khách Hàng / Đối tác chiến lược'}</span></p>
              {companyB.representative && <p>Đồng kính gửi Ông/Bà: <span className="font-bold">{companyB.representative}</span> - Chức vụ: {companyB.position}</p>}
              <p className="leading-relaxed text-slate-700 font-sans">
                Lời đầu tiên, <span className="font-bold">QUỐC DŨNG HOME</span> xin gửi lời chúc sức khỏe và thành công tốt đẹp tới Quý Khách hàng. 
                Chúng tôi rất vinh hạnh được gửi tới quý khách bảng báo giá chi tiết cho các giải pháp quảng bá, thiết kế và tối ưu thương hiệu của quý khách hàng:
              </p>
            </div>

            {/* Service Prices table */}
            <table className="w-full border-collapse border border-black text-[12px] my-5 leading-normal">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black px-2 py-2 text-center font-bold w-12">STT</th>
                  <th className="border border-black px-2 py-2 text-left font-bold">Danh mục giải pháp / Hạng mục</th>
                  <th className="border border-black px-2 py-2 text-center font-bold w-16">SL</th>
                  <th className="border border-black px-2 py-2 text-center font-bold w-16">ĐVT</th>
                  <th className="border border-black px-2 py-2 text-right font-bold w-32">Đơn giá (VNĐ)</th>
                  <th className="border border-black px-2 py-2 text-right font-bold w-32">Thành tiền (VNĐ)</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s, index) => (
                  <tr key={s.id} className="border border-black">
                    <td className="border border-black px-2 py-1.5 text-center">{index + 1}</td>
                    <td className="border border-black px-2 py-1.5">
                      <p className="font-bold">{s.serviceName || 'Hạng mục dịch vụ'}</p>
                      {s.note && <p className="text-[10px] text-slate-500 italic mt-0.5">{s.note}</p>}
                    </td>
                    <td className="border border-black px-2 py-1.5 text-center">{s.quantity}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{s.unit || 'Gói'}</td>
                    <td className="border border-black px-2 py-1.5 text-right">{s.unitPrice.toLocaleString('vi-VN')}</td>
                    <td className="border border-black px-2 py-1.5 text-right">{(s.unitPrice * s.quantity).toLocaleString('vi-VN')}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold">Cộng tiền dịch vụ:</td>
                  <td className="border border-black px-3 py-1.5 text-right font-bold">{subTotal.toLocaleString('vi-VN')} đ</td>
                </tr>
                <tr>
                  <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold">Thuế giá trị gia tăng VAT (8%):</td>
                  <td className="border border-black px-3 py-1.5 text-right font-bold">{includeVAT ? `${vatAmount.toLocaleString('vi-VN')} đ` : 'Chưa tính VAT (Giá gốc chưa bao gồm VAT)'}</td>
                </tr>
                <tr className="bg-slate-50/50">
                  <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold text-[13px]">Tổng thanh toán báo giá:</td>
                  <td className="border border-black px-3 py-1.5 text-right font-bold text-[13px]">{grandTotal.toLocaleString('vi-VN')} đ</td>
                </tr>
              </tbody>
            </table>

            <p className="text-[13px] font-sans italic mb-6">
              <span className="font-bold text-slate-800">Bằng chữ: </span> {numberToVietnameseWords(grandTotal)}
            </p>

            {/* Commercial terms footer */}
            <div className="space-y-1 p-3.5 bg-slate-50 border border-slate-200 rounded-xl mb-6 text-xs text-slate-600 font-sans">
              <p className="font-bold text-slate-700 mb-1">GHI CHÚ & THỎA THUẬN KỲ HẠN THƯƠNG MẠI:</p>
              <p>- Báo giá trên chưa bao gồm 8% thuế giá trị gia tăng VAT (Nếu bên B không yêu cầu xuất hóa đơn đỏ tì không thu).</p>
              <p>- Thời gian báo giá có hiệu lực trong vòng 30 ngày kể từ ngày ban hành lập biểu này.</p>
              <p>- Phương thức nghiệm thu & bàn giao chỉ số, dữ liệu dựa trên báo cáo phân tích thực tế từ Facebook Ads, Google Ads hoặc sản phẩm bàn giao thiết kế đồ họa.</p>
            </div>

            {/* Signature section */}
            <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between text-center text-[13px]" style={{ pageBreakInside: 'prevent' }}>
              <div className="w-1/2">
                <p className="font-bold text-slate-400 capitalize mb-16">Quý Khách xác nhận đồng ý</p>
                <p className="font-bold mt-8">(Ký, ghi rõ họ tên & đóng dấu đại diện)</p>
              </div>
              <div className="w-1/2">
                <p className="font-bold uppercase text-emerald-700 mb-1">BỘ PHẬN THẨM ĐỊNH BÁO GIÁ</p>
                <p className="text-xs text-slate-500 mb-16">CÔNG TY TNHH TM&DV QUỐC DŨNG HOME (Giám Đốc Đinh Quốc Dũng)</p>
                <p className="font-bold mt-8 uppercase text-emerald-700">{companyA.representative}</p>
              </div>
            </div>
          </div>
        );

      case 'acceptance':
        return (
          <div className="text-black font-sans leading-relaxed text-sm antialiased" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
            {/* National Motto */}
            <div className="text-center mb-6">
              <p className="font-bold text-base uppercase tracking-wider mb-1">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-bold text-sm tracking-wide mb-1">Độc lập - Tự do - Hạnh phúc</p>
              <p className="text-sm font-medium">------***------</p>
            </div>

            {/* Document Title */}
            <div className="text-center mb-8">
              <h1 className="text-xl font-bold uppercase mb-2">BIÊN BẢN NGHIỆM THU & BÀN GIAO DỊCH VỤ</h1>
              <p className="font-bold italic text-slate-800 text-xs">Phụ lục liên kết Hợp đồng số: {contractNo || 'QD-NT/2026-01'}</p>
              <p className="text-xs text-slate-500 italic mt-1">Lập biểu ngày {contractDate || 'ngày 23 tháng 05 năm 2026'}</p>
            </div>

            <div className="space-y-4 mb-6 text-[13px]">
              <p className="italic font-sans">Dựa trên cơ sở thỏa thuận Hợp đồng dịch vụ song phương đã ký.</p>
              <p className="font-sans">Hôm nay, hai bên tiến hành họp nghiệm thu chất lượng bàn giao hạng mục công việc gồm có:</p>
            </div>

            {/* Representatives summaries */}
            <div className="space-y-3 mb-6 pr-2 text-[13px]">
              <p><span className="font-semibold text-emerald-800">ĐẠI DIỆN BÊN A (Bên nghiệm thu): </span> {companyA.name}</p>
              <p className="pl-4 border-l border-slate-200">Đại diện diện bởi Ông: <span className="font-semibold">{companyA.representative}</span> - Chức vụ: {companyA.position}</p>
              
              <p><span className="font-semibold text-blue-800">ĐẠI DIỆN BÊN B (Bên bàn giao): </span> {companyB.name || '..................................................................................................'}</p>
              <p className="pl-4 border-l border-blue-200">Đại diện diện bởi: <span className="font-semibold">{companyB.representative || '........................................................'}</span> - Chức vụ: {companyB.position || '........................................................'}</p>
            </div>

            <p className="mb-4 text-[13px] font-sans font-semibold">Hai bên cùng tiến hành đối chiếu, đánh giá và xác nhận chất lượng dịch vụ bàn giao như sau:</p>

            {/* Done items tables */}
            <table className="w-full border-collapse border border-black text-[12px] my-4 leading-normal">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black px-2 py-2 text-center font-bold w-12">STT</th>
                  <th className="border border-black px-2 py-2 text-left font-bold">Hạng mục triển khai</th>
                  <th className="border border-black px-2 py-2 text-center font-bold w-20">Số lượng</th>
                  <th className="border border-black px-2 py-2 text-center font-bold w-20">Đơn vị</th>
                  <th className="border border-black px-2 py-2 text-center font-bold w-36">Tình trạng đối soát</th>
                  <th className="border border-black px-2 py-2 text-right font-bold w-32">Đối soát tiền dư</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s, index) => (
                  <tr key={s.id} className="border border-black">
                    <td className="border border-black px-2 py-1.5 text-center">{index + 1}</td>
                    <td className="border border-black px-2 py-1.5 font-sans font-semibold mb-0.5">{s.serviceName || 'Dịch vụ'}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{s.quantity}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{s.unit || 'Gói'}</td>
                    <td className="border border-black px-2 py-1.5 text-center text-emerald-700 font-bold font-sans">Hoàn thành 100% tài liệu</td>
                    <td className="border border-black px-2 py-1.5 text-right">{(s.unitPrice * s.quantity).toLocaleString('vi-VN')} đ</td>
                  </tr>
                ))}
                <tr className="bg-slate-50/50">
                  <td colSpan={5} className="border border-black px-3 py-1.5 text-right font-bold">Giá trị đã nghiệm thu (Sau thuế VAT):</td>
                  <td className="border border-black px-3 py-1.5 text-right font-bold">{grandTotal.toLocaleString('vi-VN')} đ</td>
                </tr>
              </tbody>
            </table>

            <div className="space-y-2 mb-6 text-[13px] font-sans">
              <p className="font-bold">XÁC NHẬN CHUNG:</p>
              <p>- Bên B đồng ý nghiệm thu toàn bộ khối lượng công việc, sản phẩm số hóa mà Bên A đã bàn giao và cam kết không có bất kì tranh chấp phát sinh nào.</p>
              <p>- Hai bên đồng ý chuyển sang thủ tục tất toán thanh lý hợp đồng và Bên B cam kết thanh toán đủ số dư tồn đọng.</p>
            </div>

            {/* Signature fields */}
            <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-2 text-center text-[13px] gap-4" style={{ pageBreakInside: 'prevent' }}>
              <div>
                <p className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN B (KHÁCH HÀNG)</p>
                <p className="text-xs text-slate-500 mb-16">(Ký nhận bảo chứng hoàn thành)</p>
                <p className="font-bold mt-8">{companyB.representative || '..............................................'}</p>
              </div>
              <div>
                <p className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN A (QUỐC DŨNG HOME)</p>
                <p className="text-xs text-slate-500 mb-16">(Ký bàn giao chứng nhận hoàn tất)</p>
                <p className="font-bold mt-8">{companyA.representative}</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div id="document-preview-panel" className="space-y-6 animate-fade-in">
      
      {/* Document Template Selection Bar & Print Actions */}
      <div className="bg-white rounded-2xl border border-slate-205 p-5 shadow-sm flex flex-col xl:flex-row justify-between items-center gap-4">
        
        {/* Templates Tabs */}
        <div className="flex bg-[#F8FAFC] p-1.5 rounded-2xl gap-1 grow w-full xl:w-auto border border-slate-150">
          <button
            id="tab-contract"
            type="button"
            onClick={() => setActiveTemplate('contract')}
            className={`flex-1 xl:flex-initial flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTemplate === 'contract' ? 'bg-white text-blue-600 shadow-sm border border-slate-150/50' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <FileText className="w-3.5 h-3.5" />
            Hợp đồng dịch vụ
          </button>
          
          <button
            id="tab-quotation"
            type="button"
            onClick={() => setActiveTemplate('quotation')}
            className={`flex-1 xl:flex-initial flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTemplate === 'quotation' ? 'bg-white text-blue-600 shadow-sm border border-slate-150/50' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <FileText className="w-3.5 h-3.5" />
            Bảng báo giá
          </button>
          
          <button
            id="tab-acceptance"
            type="button"
            onClick={() => setActiveTemplate('acceptance')}
            className={`flex-1 xl:flex-initial flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTemplate === 'acceptance' ? 'bg-white text-blue-600 shadow-sm border border-slate-150/50' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <FileText className="w-3.5 h-3.5" />
            Biên bản nghiệm thu
          </button>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap gap-2 w-full xl:w-auto justify-end">
          <button
            id="btn-copy-html-rich"
            type="button"
            onClick={handleCopyToClipboard}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-[0.98]"
            title="Sao chép toàn bộ định dạng để dán trực tiếp vào phần mềm Microsoft Word mà không cần lưu"
          >
            {copySuccess ? <Check className="w-3.5 h-3.5 text-blue-600 animate-bounce" /> : <Copy className="w-3.5 h-3.5" />}
            {copySuccess ? 'Đã copy định dạng!' : 'Sao chép định dạng'}
          </button>

          <button
            id="btn-export-word-doc"
            type="button"
            onClick={handleExportWord}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-xs font-bold cursor-pointer shadow-lg shadow-blue-500/15 transition-all active:scale-[0.98]"
          >
            <FileDown className="w-3.5 h-3.5" />
            Tải file Word (.doc)
          </button>

          <button
            id="btn-print-pdf-dispatch"
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold cursor-pointer shadow-lg shadow-green-500/25 transition-all active:scale-[0.98]"
          >
            <Printer className="w-3.5 h-3.5" />
            Xuất PDF / In nhanh
          </button>
        </div>
      </div>

      {/* Realistic Paper Layout Viewport */}
      <div className="w-full overflow-x-auto p-2 bg-slate-100 rounded-xl border border-slate-200/50 justify-center flex">
        {/* Style scoped for printing on A4 */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            body * {
              visibility: hidden;
            }
            #print-paper-content, #print-paper-content * {
              visibility: visible;
            }
            #print-paper-content {
              position: absolute;
              left: 4mm;
              top: 4mm;
              width: 202mm;
              padding: 0mm !important;
              box-shadow: none !important;
              border: none !important;
              background-color: #fff !important;
            }
            body {
              background: #fff;
              color: #000;
              margin: 0;
            }
            @page {
              size: A4;
              margin: 15mm 10mm 15mm 10mm;
            }
          }
        ` }} />

        {/* Paper Container targeting Standard A4 Width 210mm */}
        <div
          id="print-paper-content"
          ref={printContainerRef}
          className="bg-white min-h-[297mm] w-full max-w-[210mm] p-10 md:p-14 shadow-md rounded-lg sm:p-6 border border-slate-200 select-text outline-none relative hover:shadow-lg transition-all"
        >
          {renderActiveTemplate()}
        </div>
      </div>

    </div>
  );
}
