import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load local environment variables if available
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini client utility safely
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required to generate AI content");
    }
    ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// REST API for intelligent contract details completion
app.post("/api/gemini/generate-terms", async (req, res) => {
  try {
    const { companyB, services } = req.body;

    if (!services || !Array.isArray(services) || services.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: "Vui lòng nhập danh sách dịch vụ trước khi tạo điều khoản tự động." 
      });
    }

    const gemini = getGeminiClient();
    
    // Construct prompt summarizing the inputs
    const clientName = companyB?.name || "Khách hàng Bên B";
    const servicesSummary = services.map((s, index) => 
      `- STT ${index + 1}: ${s.serviceName} (Số lượng: ${s.quantity} ${s.unit}, Đơn giá: ${s.unitPrice.toLocaleString('vi-VN')} VNĐ)`
    ).join("\n");

    const systemInstruction = 
      "Bạn là Chuyên gia tư vấn pháp lý và Đối tác chiến lược thiết kế Hợp đồng tại CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ QUỐC DŨNG HOME (đơn vị chuyên cung cấp giải pháp Digital Media, quảng cáo số, thiết kế nội dung quảng bá thương hiệu).\n" +
      "Hãy soạn thảo điều khoản chi tiết: 'PHỤ LỤC: MÔ TẢ CHI TIẾT CÔNG VIỆC, TIẾN ĐỘ, SẢN PHẨM BÀN GIAO & KPI CAM KẾT' cho bên liên quan.\n" +
      "Viết bằng tiếng Việt trang trọng, sắc bén, hợp chuẩn văn bản pháp quy Việt Nam.";

    const prompt = `Soạn thảo phụ lục công việc chi tiết giữa bên A (Quốc Dũng Home) và bên B (${clientName}).\n\n` +
      `Danh sách dịch vụ đã ký kết:\n${servicesSummary}\n\n` +
      `Yêu cầu đầu ra:\n` +
      `1. Chia rõ rệt theo từng dịch vụ mà Bên B đã chọn ở trên.\n` +
      `2. Với mỗi dịch vụ, hãy viết chi tiết 3-4 mục rõ ràng bao gồm:\n` +
      `   - Nội dung triển khai cụ thể (Ví dụ: Viết nội dung, tối ưu SEO, setup chiến dịch, báo cáo định kỳ).\n` +
      `   - Chỉ số cam kết / KPI bàn giao dự kiến.\n` +
      `   - Thời gian và phương thức nghiệm thu sản phẩm bàn giao định kỳ.\n` +
      `3. Thêm một số lưu ý kỹ thuật (Bên B chịu trách nhiệm cung cấp hình ảnh sản phẩm/thông tin gốc, Bên A cam kết bảo mật số liệu quảng cáo của Bên B).\n\n` +
      `Lưu ý: Viết trực tiếp nội dung điều khoản, không thêm lời chào mở đầu hay kết luận dông dài xã giao của AI. Hãy định dạng rõ ràng sử dụng ký tự Markdown như số thứ tự (1, 2, 3), các gạch đầu dòng (-) và chữ in đậm để hiển thị tối ưu trên trang A4.`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const aiText = response.text;
    res.json({ success: true, text: aiText });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ 
      success: false, 
      error: error?.message || "Đã xảy ra lỗi bảo mật hoặc kết nối khi thực hiện yêu cầu AI." 
    });
  }
});

// Setup dev server with Vite in non-production, static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware loaded integration.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static built assets.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
