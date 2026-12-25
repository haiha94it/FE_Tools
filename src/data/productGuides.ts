/** Dữ liệu hướng dẫn sử dụng kèm ảnh chụp thực tế cho từng sản phẩm trên Storefront. */

export type ProductGuideFrame = "desktop" | "mobile";

export interface ProductGuideStep {
  step: number;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

export interface ProductGuideConfig {
  slug: string;
  frame: ProductGuideFrame;
  heading: string;
  subtitle: string;
  windowLabel?: string;
  steps: ProductGuideStep[];
}

export const PRODUCT_GUIDES: Record<string, ProductGuideConfig> = {
  ggmaps: {
    slug: "ggmaps",
    frame: "desktop",
    heading: "Hình ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên máy tính Windows — bấm vào từng ảnh để phóng to xem rõ từng bước thao tác.",
    windowLabel: "GGMaps Desktop",
    steps: [
      {
        step: 1,
        title: "Nhập từ khóa & cấu hình tra cứu",
        caption:
          "Nhập danh sách từ khóa theo từng dòng, điều chỉnh độ trễ tra cứu rồi bấm Bắt Đầu Tìm Kiếm.",
        image: "/images/guides/ggmaps/step-1.webp",
        alt: "Màn hình nhập từ khóa tìm kiếm địa điểm trên GGMaps Desktop",
      },
      {
        step: 2,
        title: "Xem kết quả & xuất tệp Excel",
        caption:
          "Bảng kết quả hiển thị tên địa điểm, số điện thoại, đánh giá và số lượt review kèm nút tìm lọc nhanh và Xuất Excel.",
        image: "/images/guides/ggmaps/step-2.webp",
        alt: "Bảng kết quả 12 địa điểm mẫu trên GGMaps Desktop",
      },
      {
        step: 3,
        title: "Quản lý lịch sử các phiên khảo sát",
        caption:
          "Xem lại toàn bộ phiên khảo sát trước đó, tra cứu chi tiết từng địa điểm trong phiên và bấm Xuất lại Excel bất cứ lúc nào.",
        image: "/images/guides/ggmaps/step-3.webp",
        alt: "Màn hình lịch sử các phiên khảo sát trên GGMaps Desktop",
      },
      {
        step: 4,
        title: "Tài khoản, bảo mật & hỗ trợ",
        caption:
          "Quản lý mã giới thiệu nhận thêm ngày dùng, bật tắt khóa chia sẻ thiết bị và kết nối nhanh với bộ phận hỗ trợ qua Zalo.",
        image: "/images/guides/ggmaps/step-4.webp",
        alt: "Màn hình thông tin tài khoản, bảo mật thiết bị và hỗ trợ kỹ thuật trên GGMaps Desktop",
      },
    ],
  },
  "quy-hoach": {
    slug: "quy-hoach",
    frame: "mobile",
    heading: "Hình ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên điện thoại Android — bấm vào từng ảnh để phóng to xem chi tiết.",
    steps: [
      {
        step: 1,
        title: "Bản đồ quy hoạch & lớp phủ trực quan",
        caption:
          "Xem bản đồ quy hoạch Đà Nẵng phủ trực tiếp lên ảnh vệ tinh, kèm thanh tìm kiếm và cụm công cụ nổi gọn gàng bên phải.",
        image: "/images/guides/quy-hoach/step-1.webp",
        alt: "Màn hình bản đồ quy hoạch Đà Nẵng với lớp phủ và thanh công cụ nổi",
      },
      {
        step: 2,
        title: "Xem chi tiết thửa đất địa chính",
        caption:
          "Chạm vào thửa đất để xem tờ/thửa, diện tích, loại đất, địa chỉ cũ và mới sau sáp nhập, tọa độ VN-2000/WGS-84, kích thước cạnh và xuất Phiếu A4.",
        image: "/images/guides/quy-hoach/step-2.webp",
        alt: "Thẻ thông tin chi tiết thửa đất địa chính trên ứng dụng Quy Hoạch",
      },
      {
        step: 3,
        title: "Tìm kiếm theo tờ/thửa & phường/xã",
        caption:
          "Nhập số tờ/thửa hoặc tên phường để lọc nhanh danh sách phù hợp, hiển thị song song địa chỉ cũ và tên phường mới sau sáp nhập.",
        image: "/images/guides/quy-hoach/step-3.webp",
        alt: "Kết quả tìm kiếm thửa đất theo tên phường Hòa Minh trên ứng dụng Quy Hoạch",
      },
      {
        step: 4,
        title: "Tra cứu tọa độ Sổ đỏ VN-2000",
        caption:
          "Nhập cặp tọa độ X/Y từ Sổ đỏ, dán nhiều đỉnh góc ranh hoặc liên kết Google Maps để định vị và đối chiếu quy hoạch nhanh chóng.",
        image: "/images/guides/quy-hoach/step-4.webp",
        alt: "Hộp thoại tra cứu tọa độ Sổ đỏ VN-2000 trên ứng dụng Quy Hoạch",
      },
    ],
  },
  "clone-app": {
    slug: "clone-app",
    frame: "mobile",
    heading: "Hình ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên điện thoại Android — bấm vào từng ảnh để phóng to xem chi tiết.",
    steps: [
      {
        step: 1,
        title: "Quản lý không gian nhân bản độc lập",
        caption:
          "Màn hình chính sắp xếp các bản sao độc lập kèm bộ lọc nhãn (Work, Personal, Business, VIP), dọn bộ nhớ đệm (Trim Cache), Private Space và Disguise.",
        image: "/images/guides/clone-app/step-1.webp",
        alt: "Màn hình chính quản lý 2 bản sao Chrome độc lập trên ứng dụng Copy App",
      },
      {
        step: 2,
        title: "Chọn ứng dụng cần nhân bản",
        caption:
          "Tìm nhanh và chọn bất kỳ ứng dụng nào đã cài trên máy (Chrome, Gmail, Drive, Calendar, Contacts...) rồi bấm Clone để bắt đầu.",
        image: "/images/guides/clone-app/step-2.webp",
        alt: "Màn hình Select App chọn ứng dụng cần nhân bản trên Copy App",
      },
      {
        step: 3,
        title: "Tùy chỉnh số lượng & nhãn màu",
        caption:
          "Hộp thoại Clone Options cho phép tạo cùng lúc 1–5 bản sao, đặt tên hiển thị gợi nhớ và gắn nhãn màu phân loại công việc.",
        image: "/images/guides/clone-app/step-3.webp",
        alt: "Hộp thoại Clone Options tạo nhiều bản sao trên Copy App",
      },
      {
        step: 4,
        title: "Trung tâm Cài đặt & bản quyền",
        caption:
          "Quản lý thông báo tách biệt (Notifications), Task Manager, khóa ứng dụng (App Lock), Private Space, ngôn ngữ và trạng thái bản quyền.",
        image: "/images/guides/clone-app/step-4.webp",
        alt: "Màn hình Settings trên ứng dụng Copy App",
      },
    ],
  },
};

/** Lấy cấu hình hướng dẫn ảnh theo slug sản phẩm (không phân biệt hoa thường). */
export function getProductGuide(slug?: string | null): ProductGuideConfig | null {
  if (!slug) return null;
  return PRODUCT_GUIDES[slug.trim().toLowerCase()] ?? null;
}
