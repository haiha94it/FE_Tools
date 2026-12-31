import LegalPageLayout from "@/components/public/LegalPageLayout";
import { createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPublicMetadata({
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP của Công Cụ Nghề.",
  path: "/bao-mat",
});

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Chính sách bảo mật và bảo vệ dữ liệu cá nhân"
      currentPath="/bao-mat"
    >
      {({ siteName, entityName }) => (
        <>
          <p>
            <strong>{entityName}</strong> (đơn vị vận hành{" "}
            <strong>{siteName}</strong>) tôn trọng quyền riêng tư của khách hàng
            và cam kết xử lý dữ liệu cá nhân minh bạch, đúng mục đích theo Nghị
            định số 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.
          </p>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              1. Loại dữ liệu cá nhân chúng tôi thu thập
            </h2>
            <p>
              Khi bạn tải, trải nghiệm thực tế, nâng cấp phần mềm hoặc liên hệ hỗ
              trợ kỹ thuật, hệ thống có thể thu thập các thông tin sau:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Thông tin định danh và liên hệ: họ và tên, số điện thoại, địa chỉ
                email (nếu bạn cung cấp).
              </li>
              <li>
                Thông tin thiết bị kích hoạt phần mềm: mã nhận dạng thiết bị, tên
                máy, hệ điều hành và thời điểm đồng bộ gói sử dụng.
              </li>
              <li>
                Thông tin đơn hàng và thanh toán: mã đơn hàng, gói sử dụng, số
                tiền thanh toán, thời điểm xác nhận giao dịch.
              </li>
              <li>
                Nhật ký quản trị và vận hành hệ thống: địa chỉ IP, thời điểm thao
                tác của tài khoản quản trị nhằm phục vụ kiểm tra an toàn và xử lý
                sự cố.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              2. Mục đích xử lý dữ liệu
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Cấp quyền trải nghiệm theo chính sách hiển thị trong từng phần
                mềm, kích hoạt, gia hạn và xác thực gói sử dụng trên đúng thiết bị
                của khách hàng.
              </li>
              <li>
                Đối soát giao dịch chuyển khoản ngân hàng và xử lý yêu cầu hỗ trợ
                kỹ thuật, bảo hành hoặc khiếu nại.
              </li>
              <li>
                Ngăn chặn hành vi lạm dụng trải nghiệm, chia sẻ tài khoản trái
                phép và đảm bảo an toàn hệ thống.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              3. Thời gian lưu trữ và phạm vi chia sẻ dữ liệu
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Dữ liệu khách hàng và lịch sử đơn hàng được lưu trữ trong suốt
                thời gian tài khoản còn sử dụng dịch vụ và theo thời hạn lưu trữ
                chứng từ kế toán, pháp lý do pháp luật quy định.
              </li>
              <li>
                Chúng tôi không bán, cho thuê hoặc chia sẻ dữ liệu cá nhân của
                khách hàng cho bên thứ ba phục vụ mục đích quảng cáo.
              </li>
              <li>
                Dữ liệu chỉ được cung cấp cho cơ quan nhà nước có thẩm quyền khi
                có yêu cầu hợp pháp bằng văn bản.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              4. Biện pháp bảo vệ dữ liệu và quản lý tài khoản
            </h2>
            <p>
              Hệ thống áp dụng các biện pháp kiểm soát truy cập phân quyền, giới
              hạn tần suất yêu cầu và nhật ký kiểm soát thao tác quản trị để giảm
              thiểu rủi ro truy cập trái phép. Đối với các tài khoản nội bộ được
              cấp quyền quản trị, thông tin tài khoản được quản lý chặt chẽ theo
              quy trình vận hành nội bộ nhằm hỗ trợ khôi phục và cấp lại quyền
              truy cập khi cần thiết. Khách hàng có trách nhiệm tự bảo mật thiết
              bị và số điện thoại đăng ký của mình.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">
              5. Quyền của chủ thể dữ liệu theo Nghị định 13/2023/NĐ-CP
            </h2>
            <p>Khách hàng có đầy đủ các quyền sau đối với dữ liệu cá nhân của mình:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Quyền được biết về hoạt động xử lý dữ liệu cá nhân.</li>
              <li>Quyền đồng ý hoặc rút lại sự đồng ý xử lý dữ liệu.</li>
              <li>
                Quyền truy cập để xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu cá
                nhân không chính xác.
              </li>
              <li>
                Quyền yêu cầu xóa dữ liệu, hạn chế xử lý dữ liệu hoặc phản đối xử
                lý dữ liệu theo quy định pháp luật.
              </li>
              <li>
                Quyền khiếu nại, tố cáo, khởi kiện và yêu cầu bồi thường thiệt hại
                theo quy định pháp luật nếu xảy ra vi phạm.
              </li>
            </ul>
            <p className="mt-2">
              Để thực hiện các quyền trên, vui lòng gửi yêu cầu qua kênh liên hệ
              được công bố ở cuối trang. Chúng tôi sẽ tiếp nhận và phản hồi trong
              thời hạn không quá 72 giờ làm việc.
            </p>
          </section>
        </>
      )}
    </LegalPageLayout>
  );
}
