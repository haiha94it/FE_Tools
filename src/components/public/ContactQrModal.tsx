"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

const CONTACT_QR_IMAGE_SRC = "/images/contact-zalo-qr.jpg";
const CONTACT_QR_DOWNLOAD_FILENAME = "Zalo_LienHe_CongCuNghe.png";

type TriggerVariant =
  | "header-nav"
  | "header-outline"
  | "primary"
  | "outline"
  | "footer-link";

interface ContactQrTriggerProps {
  label?: string;
  variant?: TriggerVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<TriggerVariant, string> = {
  "header-nav":
    "cursor-pointer text-sm font-medium text-slate-600 transition-colors hover:text-[#059669] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2 rounded-md px-1 py-0.5",
  "header-outline":
    "cursor-pointer inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-[#f0fdf4] px-3.5 py-2 text-sm font-semibold text-[#059669] transition-colors hover:border-[#10b981] hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2",
  primary:
    "cursor-pointer inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2",
  outline:
    "cursor-pointer inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#059669] bg-white px-5 text-sm font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2",
  "footer-link":
    "cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#059669] transition-colors hover:bg-[#ecfdf5]",
};

export interface ExportWhiteQrPngOptions {
  src: string;
  fileName: string;
  footerTitle?: string;
  footerSubtitle?: string;
}

/**
 * Vẽ ảnh mã QR lên canvas nền trắng đặc (#FFFFFF) giữ nguyên tỷ lệ gốc + viền trắng chuẩn (quiet zone)
 * và xuất thành tệp PNG sắc nét để quét trực tiếp trong ứng dụng Ngân hàng / Zalo.
 */
export async function exportQrImageAsWhitePng({
  src,
  fileName,
  footerTitle = "",
  footerSubtitle = "",
}: ExportWhiteQrPngOptions): Promise<void> {
  const cleanSrc = String(src || "").trim();
  if (!cleanSrc) {
    throw new Error("Thiếu dữ liệu ảnh mã QR.");
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Không thể nạp ảnh mã QR."));
    el.src = cleanSrc;
  });

  const natW = Math.max(1, img.naturalWidth || 520);
  const natH = Math.max(1, img.naturalHeight || 520);
  const maxDim = Math.max(natW, natH);
  const targetMax = Math.max(720, Math.min(1040, maxDim));
  const dstW = Math.max(1, Math.round(natW * (targetMax / maxDim)));
  const dstH = Math.max(1, Math.round(natH * (targetMax / maxDim)));
  const quietZone = 64;
  const cleanTitle = footerTitle.trim();
  const cleanSub = footerSubtitle.trim();
  const footerHeight =
    cleanTitle && cleanSub ? 96 : cleanTitle || cleanSub ? 60 : 0;

  const canvas = document.createElement("canvas");
  canvas.width = dstW + quietZone * 2;
  canvas.height = dstH + quietZone * 2 + footerHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ xuất ảnh PNG.");
  }

  // Nền trắng đặc tuyệt đối (0 trong suốt)
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Vẽ mã QR sắc nét giữ nguyên tỷ lệ và đủ quiet zone 4 phía
  ctx.drawImage(img, quietZone, quietZone, dstW, dstH);

  // Chú thích gọn sạch phía dưới chân ảnh (nếu có)
  if (cleanTitle || cleanSub) {
    ctx.textAlign = "center";
    let baselineY = quietZone + dstH + 40;
    if (cleanTitle) {
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(cleanTitle, canvas.width / 2, baselineY);
      baselineY += 36;
    }
    if (cleanSub) {
      ctx.fillStyle = "#334155";
      ctx.font = "24px system-ui, -apple-system, sans-serif";
      ctx.fillText(cleanSub, canvas.width / 2, baselineY);
    }
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png", 1.0),
  );
  if (!blob) {
    throw new Error("Không thể tạo tệp PNG mã QR.");
  }

  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName.endsWith(".png") ? fileName : `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

async function exportContactQrAsWhitePng(): Promise<void> {
  await exportQrImageAsWhitePng({
    src: CONTACT_QR_IMAGE_SRC,
    fileName: CONTACT_QR_DOWNLOAD_FILENAME,
    footerTitle: "Hỗ trợ kỹ thuật — Công Cụ Nghề",
    footerSubtitle: "Quét mã bằng ứng dụng Zalo",
  });
}

/**
 * Nút mở Modal Liên hệ & Hỗ trợ qua Mã QR Zalo gốc (đồng bộ từ GGmaps),
 * kèm chức năng tải ảnh PNG nền trắng chuẩn cho khách dùng điện thoại.
 */
export default function ContactQrTrigger({
  label = "Liên hệ",
  variant = "header-outline",
  className = "",
}: ContactQrTriggerProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string>("");
  const [isError, setIsError] = useState(false);

  const closeModal = useCallback(() => {
    setOpen(false);
    setFeedback("");
    setIsError(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeModal]);

  const handleDownloadQr = async () => {
    if (saving) return;
    setSaving(true);
    setFeedback("");
    setIsError(false);
    try {
      await exportContactQrAsWhitePng();
      setFeedback(
        "Đã tải ảnh mã QR nền trắng chuẩn. Bạn hãy mở ứng dụng Zalo và chọn quét ảnh từ thư viện.",
      );
    } catch (err) {
      setIsError(true);
      setFeedback(
        err instanceof Error
          ? err.message
          : "Không thể tải ảnh mã QR lúc này. Vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  const modalNode =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-qr-modal-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}
          >
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl">
              <div className="flex items-center justify-between bg-[#059669] px-5 py-4 text-white">
                <div>
                  <h2
                    id="contact-qr-modal-title"
                    className="text-base font-bold leading-snug"
                  >
                    Liên hệ &amp; Hỗ trợ qua Zalo
                  </h2>
                  <p className="mt-0.5 text-xs text-emerald-100">
                    Quét mã QR để nhắn tin trực tiếp với đội ngũ hỗ trợ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Đóng hộp thoại liên hệ"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/15 text-base font-bold text-white transition-colors hover:bg-white/25"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-col items-center px-6 py-6 text-center">
                <p className="text-sm leading-6 text-slate-600">
                  Mở ứng dụng <strong>Zalo</strong> trên điện thoại và quét mã
                  QR dưới đây, hoặc bấm tải ảnh về máy để chọn quét trực tiếp từ
                  thư viện ảnh.
                </p>

                <div className="mt-5 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={CONTACT_QR_IMAGE_SRC}
                    alt="Mã QR Zalo liên hệ hỗ trợ Công Cụ Nghề"
                    width={240}
                    height={240}
                    className="h-60 w-60 bg-white object-contain"
                  />
                </div>

                <div className="mt-5 flex w-full flex-col gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDownloadQr}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] disabled:opacity-60"
                  >
                    <span>{saving ? "Đang tạo ảnh PNG..." : "Tải ảnh QR về máy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    Đóng
                  </button>
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`mt-3.5 w-full rounded-xl border px-3.5 py-2.5 text-xs leading-5 font-medium ${
                      isError
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-emerald-200 bg-[#ecfdf5] text-[#065f46]"
                    }`}
                  >
                    {feedback}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
      >
        {label}
      </button>
      {modalNode}
    </>
  );
}
