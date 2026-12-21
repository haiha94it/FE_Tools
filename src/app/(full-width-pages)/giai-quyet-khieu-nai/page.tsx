import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Giải quyết khiếu nại",
  description:
    "Quy trình tiếp nhận và giải quyết khiếu nại của khách hàng tại Công Cụ Nghề.",
  path: "/giai-quyet-khieu-nai",
});

export default function ComplaintPolicyPage() {
  return (
    <LegalPageLayout
      title="Quy trình tiếp nhận và giải quyết khiếu nại"
      currentPath="/giai-quyet-khieu-nai"
    >
      {({ siteName, entityName }) => (
        <>
          <p>
            <strong>{entityName}</strong> (đơn vị vận hành{" "}
            <strong>{siteName}</strong>) tiếp nhận mọi phản ánh, yêu cầu hỗ trợ kỹ
            thuật và khiếu nại liên quan đến chất lượng phần mềm, quá trình thanh
            toán và kích hoạt bản quyền theo quy trình minh bạch dưới đây.
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Kênh tiếp nhận khiếu nại
            </h2>
            <p>
              Khách hàng có thể gửi thông tin khiếu nại qua hotline, email hoặc
              kênh hỗ trợ chính thức được công bố ở phần chân trang và mục thông
              tin liên hệ bên dưới. Khi gửi yêu cầu, vui lòng cung cấp số điện
              thoại đăng ký, mã đơn hàng (nếu có) và mô tả ngắn gọn vấn đề gặp
              phải.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Quy trình và thời hạn xử lý
            </h2>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                <strong>Bước 1 — Tiếp nhận:</strong> Bộ phận hỗ trợ xác nhận đã
                nhận yêu cầu trong vòng 24 giờ làm việc kể từ lúc khách hàng liên
                hệ.
              </li>
              <li>
                <strong>Bước 2 — Kiểm tra và xác minh:</strong> Bộ phận kỹ thuật
                và kế toán đối soát lịch sử giao dịch, tình trạng bản quyền và lỗi
                phát sinh trên thiết bị.
              </li>
              <li>
                <strong>Bước 3 — Phản hồi và khắc phục:</strong> Đưa ra phương án
                xử lý cụ thể (hỗ trợ cài đặt lại, gia hạn bù thời gian gián đoạn
                hoặc hoàn tiền theo chính sách) trong vòng 3 ngày làm việc.
              </li>
              <li>
                <strong>Bước 4 — Đóng hồ sơ:</strong> Thông báo kết quả cuối cùng
                cho khách hàng và lưu lịch sử hỗ trợ.
              </li>
            </ol>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Giải quyết tranh chấp
            </h2>
            <p>
              Mọi vướng mắc phát sinh sẽ được ưu tiên trao đổi và giải quyết trên
              tinh thần thiện chí, tôn trọng quyền lợi hợp pháp của cả hai bên.
              Trường hợp không đạt được thỏa thuận, mỗi bên có quyền đề nghị cơ
              quan nhà nước hoặc Tòa án có thẩm quyền tại Việt Nam giải quyết theo
              quy định pháp luật.
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
