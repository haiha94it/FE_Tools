/** Dữ liệu giới thiệu đời thường & hướng dẫn sử dụng kèm ảnh chụp thực tế cho từng sản phẩm trên Storefront. */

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
  displayName: string;
  everydayTagline: string;
  highlights: readonly [string, string, string];
  heading: string;
  subtitle: string;
  windowLabel?: string;
  steps: ProductGuideStep[];
}

export const PRODUCT_GUIDES: Record<string, ProductGuideConfig> = {
  ggmaps: {
    slug: "ggmaps",
    frame: "desktop",
    displayName: "GGmaps",
    everydayTagline:
      "Tìm nhanh cửa hàng, quán xá, công ty kèm địa chỉ và số điện thoại rồi xuất gọn ra bảng Excel.",
    highlights: [
      "Nhập nhiều từ khóa một lúc để tìm danh sách cửa hàng, địa chỉ và số điện thoại nhanh chóng.",
      "Lọc kết quả trực tiếp trên bảng và bấm Xuất Excel gọn gàng để dùng ngay cho công việc.",
      "Tự lưu lịch sử các đợt tìm kiếm trước đó, mở xem lại hoặc xuất lại tệp bất cứ lúc nào.",
    ],
    heading: "Ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên máy tính Windows — bấm vào từng ảnh để phóng to xem rõ từng bước thao tác.",
    windowLabel: "GGmaps",
    steps: [
      {
        step: 1,
        title: "Nhập từ khóa cần tìm kiếm",
        caption:
          "Nhập danh sách từ khóa theo từng dòng, chọn tốc độ tìm phù hợp rồi bấm Bắt Đầu Tìm Kiếm.",
        image: "/images/guides/ggmaps/step-1.webp?v=2",
        alt: "Màn hình nhập từ khóa tìm kiếm địa điểm trên phần mềm GGmaps",
      },
      {
        step: 2,
        title: "Xem danh sách kết quả & xuất Excel",
        caption:
          "Bảng kết quả hiển thị đầy đủ tên địa điểm, số điện thoại, điểm đánh giá và số lượt đánh giá kèm nút lọc nhanh và Xuất Excel.",
        image: "/images/guides/ggmaps/step-2.webp?v=2",
        alt: "Bảng kết quả danh sách địa điểm mẫu trên phần mềm GGmaps",
      },
      {
        step: 3,
        title: "Xem lại lịch sử các đợt tìm kiếm",
        caption:
          "Mở lại toàn bộ các đợt tìm kiếm trước đó, xem chi tiết từng địa điểm và bấm Xuất lại Excel bất cứ lúc nào.",
        image: "/images/guides/ggmaps/step-3.webp?v=2",
        alt: "Màn hình lịch sử các đợt tìm kiếm trên phần mềm GGmaps",
      },
      {
        step: 4,
        title: "Bảo mật thiết bị & hỗ trợ qua Zalo",
        caption:
          "Bật tắt khóa chia sẻ thiết bị để bảo vệ tài khoản và kết nối nhanh với bộ phận hỗ trợ qua Zalo khi cần hướng dẫn.",
        image: "/images/guides/ggmaps/step-4.webp?v=2",
        alt: "Màn hình bảo mật thiết bị và hỗ trợ qua Zalo trên phần mềm GGmaps",
      },
    ],
  },
  "quy-hoach": {
    slug: "quy-hoach",
    frame: "mobile",
    displayName: "Quy Hoạch",
    everydayTagline:
      "Xem bản đồ quy hoạch Đà Nẵng ngay trên điện thoại, chạm vào từng thửa đất để kiểm tra nhanh ngoài thực địa.",
    highlights: [
      "Phủ lớp bản đồ quy hoạch trực tiếp lên ảnh vệ tinh, dễ đối chiếu đường xá và vị trí thực tế.",
      "Chạm vào thửa đất để xem số tờ, số thửa, diện tích, loại đất, địa chỉ cũ và phường mới sau sáp nhập.",
      "Tìm nhanh theo số tờ, số thửa, tên phường hoặc nhập tọa độ Sổ đỏ (VN-2000) để định vị chính xác.",
    ],
    heading: "Ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên điện thoại Android — bấm vào từng ảnh để phóng to xem chi tiết.",
    steps: [
      {
        step: 1,
        title: "Xem bản đồ quy hoạch trên nền vệ tinh",
        caption:
          "Xem bản đồ quy hoạch Đà Nẵng phủ trực tiếp lên ảnh vệ tinh, kèm thanh tìm kiếm và các nút tiện ích gọn gàng bên phải.",
        image: "/images/guides/quy-hoach/step-1.webp?v=2",
        alt: "Màn hình bản đồ quy hoạch Đà Nẵng trên ứng dụng Quy Hoạch",
      },
      {
        step: 2,
        title: "Chạm xem chi tiết từng thửa đất",
        caption:
          "Chạm vào thửa đất để xem số tờ, số thửa, diện tích, loại đất, địa chỉ cũ và mới sau sáp nhập, tọa độ Sổ đỏ (VN-2000), kích thước cạnh và xuất Phiếu A4.",
        image: "/images/guides/quy-hoach/step-2.webp?v=2",
        alt: "Thẻ thông tin chi tiết thửa đất trên ứng dụng Quy Hoạch",
      },
      {
        step: 3,
        title: "Tìm kiếm theo số tờ, số thửa & phường xã",
        caption:
          "Nhập số tờ, số thửa hoặc tên phường để lọc nhanh danh sách phù hợp, hiển thị song song địa chỉ cũ và tên phường mới sau sáp nhập.",
        image: "/images/guides/quy-hoach/step-3.webp?v=2",
        alt: "Kết quả tìm kiếm theo tên phường Hòa Minh trên ứng dụng Quy Hoạch",
      },
      {
        step: 4,
        title: "Tra cứu theo tọa độ Sổ đỏ (VN-2000)",
        caption:
          "Nhập cặp tọa độ từ Sổ đỏ, dán nhiều đỉnh góc ranh hoặc liên kết Google Maps để định vị và kiểm tra quy hoạch nhanh chóng.",
        image: "/images/guides/quy-hoach/step-4.webp?v=2",
        alt: "Hộp thoại tra cứu tọa độ Sổ đỏ trên ứng dụng Quy Hoạch",
      },
    ],
  },
  "copy-app": {
    slug: "copy-app",
    frame: "mobile",
    displayName: "Copy App",
    everydayTagline:
      "Tạo nhiều bản sao ứng dụng trên cùng một điện thoại để dùng song song nhiều tài khoản gọn gàng, tách biệt.",
    highlights: [
      "Nhân bản nhanh các ứng dụng sẵn có trên máy để đăng nhập nhiều tài khoản mà không phải thoát ra vào lại.",
      "Đặt tên gợi nhớ, gắn nhãn màu Công việc, Cá nhân, Bán hàng, Quan trọng để phân biệt dễ dàng.",
      "Tích hợp Không gian riêng, Ẩn biểu tượng, Khóa ứng dụng và dọn bộ nhớ đệm ngay trên điện thoại.",
    ],
    heading: "Ảnh hướng dẫn sử dụng thực tế",
    subtitle:
      "Giao diện thật trên điện thoại Android — bấm vào từng ảnh để phóng to xem chi tiết.",
    steps: [
      {
        step: 1,
        title: "Quản lý các bản sao ứng dụng gọn gàng",
        caption:
          "Màn hình chính sắp xếp các bản sao tách biệt kèm lọc nhãn (Công việc, Cá nhân, Bán hàng, Quan trọng), Dọn đệm, Không gian ẩn và Ngụy trang.",
        image: "/images/guides/clone-app/step-1.webp?v=2",
        alt: "Màn hình chính quản lý các bản sao ứng dụng trên Copy App",
      },
      {
        step: 2,
        title: "Chọn ứng dụng cần nhân bản",
        caption:
          "Tìm nhanh và chọn bất kỳ ứng dụng nào đã cài trên điện thoại rồi bấm Nhân bản để tạo bản sao độc lập.",
        image: "/images/guides/clone-app/step-2.webp?v=2",
        alt: "Màn hình Chọn ứng dụng cần nhân bản trên Copy App",
      },
      {
        step: 3,
        title: "Thiết lập số lượng & đặt tên bản sao",
        caption:
          "Hộp thoại Thiết lập bản nhân bản cho phép tạo cùng lúc từ 1 đến 5 bản sao, đặt tên hiển thị gợi nhớ và chọn nhãn màu phân loại công việc.",
        image: "/images/guides/clone-app/step-3.webp?v=2",
        alt: "Hộp thoại Thiết lập bản nhân bản tạo nhiều bản sao trên Copy App",
      },
      {
        step: 4,
        title: "Quản lý thông báo riêng cho từng bản sao",
        caption:
          "Chọn chế độ thông báo Bình thường, Tắt hoặc Ẩn nội dung cho từng bản sao độc lập, kèm nút Bật tất cả hoặc Tắt tất cả nhanh chóng.",
        image: "/images/guides/clone-app/step-4.webp?v=2",
        alt: "Màn hình Quản lý thông báo riêng cho từng bản sao trên Copy App",
      },
    ],
  },
};

const PRODUCT_GUIDE_ALIASES: Record<string, string> = {
  "clone-app": "copy-app",
  clone_app: "copy-app",
  copy_app: "copy-app",
};

/** Lấy cấu hình hướng dẫn ảnh theo slug sản phẩm (hỗ trợ bí danh clone-app -> copy-app). */
export function getProductGuide(slug?: string | null): ProductGuideConfig | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  const canonicalSlug = PRODUCT_GUIDE_ALIASES[normalized] ?? normalized;
  return PRODUCT_GUIDES[canonicalSlug] ?? null;
}
