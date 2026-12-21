import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Chính sách thanh toán",
  description:
    "Quy trình thanh toán bản quyền phần mềm qua chuyển khoản ngân hàng VietQR.",
  path: "/chinh-sach-thanh-toan",
});

export default function PaymentPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách thanh toán"
      currentPath="/chinh-sach-thanh-toan"
    >
      {({ siteName }) => (
        <>
          <p>
            Toàn bộ giao dịch mua bản quyền phần mềm trên{" "}
            <strong>{siteName}</strong> được niêm yết công khai bằng đồng Việt
            Nam (VNĐ) và thực hiện thông qua chuyển khoản ngân hàng chuẩn VietQR.
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Hình thức thanh toán được chấp nhận
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Chuyển khoản nhanh 24/7 bằng cách quét mã VietQR hiển thị trực
                tiếp khi tạo đơn hàng trên website hoặc trong phần mềm.
              </li>
              <li>
                Chuyển khoản thủ công theo đúng số tài khoản ngân hàng, số tiền và
                nội dung chuyển khoản (mã đơn hàng) hiển thị trên màn hình thanh
                toán.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Lưu ý quan trọng khi chuyển khoản
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Vui lòng nhập chính xác nội dung chuyển khoản là mã đơn hàng để hệ
                thống và bộ phận vận hành đối soát nhanh chóng.
              </li>
              <li>
                Kiểm tra kỹ tên chủ tài khoản nhận tiền và số tiền trước khi xác
                nhận trên ứng dụng ngân hàng.
              </li>
              <li>
                Website không yêu cầu khách hàng cung cấp mật khẩu ngân hàng, mã
                OTP hay thông tin thẻ thanh toán quốc tế.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Thời gian xác nhận giao dịch
            </h2>
            <p>
              Sau khi nhận được tiền chuyển khoản đúng mã đơn hàng, đơn hàng được
              xác nhận và kích hoạt bản quyền vào số điện thoại đăng ký ngay sau
              khi đối soát (thông thường từ 1 đến 15 phút trong giờ làm việc).
              Trường hợp chuyển khoản sai nội dung hoặc ngoài giờ làm việc, khách
              hàng vui lòng gửi ảnh biên lai qua kênh hỗ trợ để được xử lý kịp
              thời.
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
