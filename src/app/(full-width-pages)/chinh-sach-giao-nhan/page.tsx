import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Chính sách giao nhận",
  description:
    "Quy trình tải bộ cài đặt và kích hoạt bản quyền phần mềm trực tuyến.",
  path: "/chinh-sach-giao-nhan",
});

export default function DeliveryPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách giao nhận và cung ứng phần mềm"
      currentPath="/chinh-sach-giao-nhan"
    >
      {({ siteName }) => (
        <>
          <p>
            Các sản phẩm do <strong>{siteName}</strong> cung cấp là phần mềm và
            quyền sử dụng phần mềm điện tử. Việc giao nhận được thực hiện hoàn
            toàn trực tuyến, không phát sinh chi phí vận chuyển vật lý.
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Hình thức giao bộ cài đặt
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Khách hàng tải bộ cài đặt trực tiếp từ trang chủ hoặc trang chi
                tiết sản phẩm trên website bất cứ lúc nào.
              </li>
              <li>
                Phiên bản mới nhất luôn được cập nhật công khai kèm thông tin
                phiên bản, dung lượng, thiết bị hỗ trợ và ngày cập nhật.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Hình thức kích hoạt bản quyền
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Sau khi đơn hàng thanh toán thành công, quyền sử dụng bản quyền
                được gắn trực tiếp vào số điện thoại khách hàng đã đăng ký.
              </li>
              <li>
                Khách hàng chỉ cần mở phần mềm trên máy tính Windows hoặc điện
                thoại Android và đăng nhập bằng số điện thoại đã mua để sử dụng
                ngay.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Thời gian hoàn tất giao nhận
            </h2>
            <p>
              Việc tải bộ cài đặt diễn ra tức thì. Việc kích hoạt bản quyền hoàn
              tất ngay sau khi hệ thống xác nhận giao dịch thanh toán (thông
              thường trong vòng 1 đến 15 phút trong giờ hỗ trợ và chậm nhất không
              quá 24 giờ đối với trường hợp cần đối soát thủ công).
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
