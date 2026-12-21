import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Điều khoản sử dụng",
  description:
    "Điều khoản sử dụng phần mềm và dịch vụ bản quyền trên nền tảng Công Cụ Nghề.",
  path: "/dieu-khoan",
});

export default function TermsPage() {
  return (
    <LegalPageLayout title="Điều khoản sử dụng" currentPath="/dieu-khoan">
      {({ siteName, entityName }) => (
        <>
          <p>
            Chào mừng bạn đến với <strong>{siteName}</strong> do{" "}
            <strong>{entityName}</strong> vận hành. Khi tải về, cài đặt, dùng thử
            hoặc mua bản quyền phần mềm trên hệ thống, bạn xác nhận đã đọc, hiểu
            và đồng ý tuân thủ các điều khoản dưới đây.
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Phạm vi cung cấp sản phẩm và dịch vụ
            </h2>
            <p>
              Hệ thống cung cấp bộ cài đặt phần mềm bản quyền cho máy tính Windows
              và điện thoại Android, kèm theo chế độ dùng thử miễn phí và các gói
              bản quyền theo kỳ hạn hoặc trọn đời được công bố rõ ràng trên trang
              chủ và trang chi tiết từng sản phẩm.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Quyền sử dụng bản quyền phần mềm
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Bản quyền được cấp cho cá nhân hoặc đơn vị đăng ký theo đúng số
                điện thoại và giới hạn thiết bị của gói đã mua.
              </li>
              <li>
                Người dùng không được sao chép, dịch ngược, bẻ khóa, chỉnh sửa tệp
                cài đặt hoặc phân phối lại phần mềm trái phép cho bên thứ ba.
              </li>
              <li>
                Trường hợp phát hiện hành vi chia sẻ trái phép vượt quá phạm vi
                thiết bị của gói bản quyền, hệ thống có quyền tạm khóa thiết bị vi
                phạm để bảo vệ tài khoản chính chủ.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Tính chất tham khảo của dữ liệu và kết quả
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Dữ liệu tra cứu, tổng hợp hoặc tính toán từ phần mềm chỉ mang tính
                hỗ trợ công việc và tham khảo.
              </li>
              <li>
                Người dùng tự chịu trách nhiệm đối chiếu với hồ sơ thực tế, quy
                định pháp luật hiện hành và cơ quan chuyên môn trước khi đưa ra
                quyết định giao dịch, pháp lý hoặc kinh doanh.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              4. Trách nhiệm tuân thủ pháp luật của người dùng
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Chỉ sử dụng phần mềm vào mục đích hợp pháp, tôn trọng quyền riêng
                tư và điều khoản dịch vụ của các nền tảng liên quan.
              </li>
              <li>
                Không sử dụng phần mềm để quấy rối, phát tán thư rác, xâm phạm dữ
                liệu trái phép hoặc thực hiện hành vi vi phạm pháp luật Việt Nam.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              5. Thay đổi, cập nhật và tạm ngưng dịch vụ
            </h2>
            <p>
              Chúng tôi có quyền nâng cấp phiên bản, điều chỉnh tính năng, cập
              nhật bảng giá hoặc thay đổi điều khoản sử dụng để phù hợp với quy
              định pháp luật và thực tế vận hành. Các thay đổi về giá không làm
              ảnh hưởng đến thời hạn của các gói bản quyền đã được kích hoạt trước
              thời điểm điều chỉnh.
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
