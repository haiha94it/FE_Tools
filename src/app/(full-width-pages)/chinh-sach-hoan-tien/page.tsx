import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Chính sách hoàn tiền",
  description:
    "Điều kiện và quy trình hoàn tiền khi mua bản quyền phần mềm tại Công Cụ Nghề.",
  path: "/chinh-sach-hoan-tien",
});

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách đổi trả và hoàn tiền"
      currentPath="/chinh-sach-hoan-tien"
    >
      {({ siteName }) => (
        <>
          <p>
            Mỗi phần mềm trên <strong>{siteName}</strong> đều cung cấp thời gian
            dùng thử miễn phí <strong>5 ngày</strong> (ứng dụng Windows) hoặc{" "}
            <strong>30 ngày</strong> (ứng dụng Android) để khách hàng kiểm tra độ
            tương thích và hiệu quả thực tế trên thiết bị của mình trước khi thanh
            toán. Nhằm đảm bảo quyền lợi minh bạch, chúng tôi áp dụng chính sách
            hoàn tiền rõ ràng như sau:
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Các trường hợp được hoàn tiền 100%
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Khách hàng chuyển khoản nhầm hai lần cho cùng một đơn hàng hoặc
                chuyển thừa số tiền so với giá niêm yết (hoàn trả phần tiền chuyển
                trùng hoặc chuyển thừa).
              </li>
              <li>
                Phần mềm phát sinh lỗi kỹ thuật nghiêm trọng từ phía hệ thống khiến
                khách hàng không thể sử dụng đúng tính năng cốt lõi và bộ phận kỹ
                thuật không thể khắc phục trong vòng 48 giờ làm việc kể từ khi
                tiếp nhận thông báo.
              </li>
              <li>
                Đơn hàng đã thanh toán nhưng hệ thống không thể kích hoạt bản
                quyền theo đúng cam kết.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Các trường hợp không áp dụng hoàn tiền
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Bản quyền phần mềm đã được kích hoạt thành công, hoạt động bình
                thường đúng mô tả nhưng khách hàng thay đổi nhu cầu sử dụng.
              </li>
              <li>
                Thiết bị của khách hàng không đáp ứng điều kiện cài đặt cơ bản đã
                nêu rõ hoặc khách hàng vi phạm điều khoản sử dụng dẫn đến bị khóa
                tài khoản.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Thời gian và phương thức hoàn tiền
            </h2>
            <p>
              Sau khi hai bên xác nhận đủ điều kiện hoàn tiền, chúng tôi sẽ thực
              hiện chuyển khoản hoàn trả trực tiếp về đúng tài khoản ngân hàng của
              khách hàng trong vòng 3 đến 5 ngày làm việc.
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
