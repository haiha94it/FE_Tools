"use client";

import {
  createPublicOrder,
  fetchPublicOrderStatus,
  formatCurrencyVnd,
  formatDurationVi,
} from "@/services/storefront.service";
import type {
  PublicOrderCreateResponse,
  StorefrontPlan,
  StorefrontProduct,
} from "@/types/storefront";
import axios from "axios";
import { useEffect, useRef, useState } from "react";

interface CheckoutModalProps {
  open: boolean;
  product: StorefrontProduct | null;
  initialPlanId?: number | null;
  onClose: () => void;
}

function getQrDataSrc(raw: string): string {
  if (!raw) return "";
  if (raw.startsWith("data:image/")) return raw;
  return `data:image/png;base64,${raw}`;
}

/** Hộp thoại mua bản quyền qua chuyển khoản VietQR + tự động kiểm tra trạng thái mỗi 5 giây. */
export default function CheckoutModal({
  open,
  product,
  initialPlanId,
  onClose,
}: CheckoutModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [order, setOrder] = useState<PublicOrderCreateResponse | null>(null);
  const [orderStatus, setOrderStatus] = useState<string>("PENDING");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [prevResetDeps, setPrevResetDeps] = useState({
    open,
    product,
    initialPlanId,
  });
  if (
    prevResetDeps.open !== open ||
    prevResetDeps.product !== product ||
    prevResetDeps.initialPlanId !== initialPlanId
  ) {
    setPrevResetDeps({ open, product, initialPlanId });
    if (open && product) {
      const plans = product.plans ?? [];
      const target =
        plans.find((p) => p.id === initialPlanId)?.id ?? plans[0]?.id ?? null;
      setSelectedPlanId(target);
      setOrder(null);
      setOrderStatus("PENDING");
      setErrorMsg(null);
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!open || !order?.order_code || orderStatus === "COMPLETED" || orderStatus === "CANCELLED") {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await fetchPublicOrderStatus(order.order_code);
        if (res?.status) {
          setOrderStatus(res.status);
          if (res.status === "COMPLETED" || res.status === "CANCELLED") {
            if (pollTimerRef.current) {
              clearInterval(pollTimerRef.current);
              pollTimerRef.current = null;
            }
          }
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời trong lúc polling
      }
    };

    pollTimerRef.current = setInterval(() => {
      void checkStatus();
    }, 5000);

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [open, order?.order_code, orderStatus]);

  if (!open || !product) return null;

  const plans: StorefrontPlan[] = product.plans ?? [];
  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0] ?? null;

  const handleCopy = async (value: string, key: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Fallback bỏ qua
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedPlan) {
      setErrorMsg("Sản phẩm hiện chưa có gói bản quyền khả dụng.");
      return;
    }

    const cleanPhone = phoneNumber.replace(/\s+/g, "").trim();
    if (!/^[0-9+]{9,15}$/.test(cleanPhone)) {
      setErrorMsg("Vui lòng nhập đúng số điện thoại (9 đến 15 chữ số).");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPublicOrder({
        product_slug: product.slug,
        plan_id: selectedPlan.id,
        phone_number: cleanPhone,
        full_name: fullName.trim() || undefined,
      });
      setOrder(created);
      setOrderStatus(created.status || "PENDING");
    } catch (err: unknown) {
      let msg = "Không thể tạo đơn thanh toán lúc này. Vui lòng thử lại sau.";
      if (axios.isAxiosError(err)) {
        const body = err.response?.data as { message?: string; detail?: string } | undefined;
        msg = body?.message || body?.detail || err.message || msg;
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="checkout-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Mua bản quyền {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Chuyển khoản qua VietQR và kích hoạt theo số điện thoại của bạn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            Đóng
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!order ? (
            <form onSubmit={handleCreateOrder} className="space-y-5">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Chọn gói bản quyền
                </p>
                {plans.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Bảng giá cho phần mềm này đang được cập nhật.
                  </p>
                ) : (
                  <div className="mt-2.5 grid gap-2.5">
                    {plans.map((plan) => {
                      const active = selectedPlan?.id === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                            active
                              ? "border-[#059669] bg-[#ecfdf5]"
                              : "border-slate-200 bg-white hover:border-emerald-300"
                          }`}
                        >
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {plan.name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-600">
                              Thời hạn {formatDurationVi(plan.duration_days)} ·{" "}
                              {plan.device_limit || 1} thiết bị
                            </div>
                          </div>
                          <div className="text-base font-extrabold text-[#059669]">
                            {formatCurrencyVnd(plan.price_vnd)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-3.5">
                <label className="block">
                  <span className="text-sm font-semibold text-slate-900">
                    Số điện thoại kích hoạt *
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Ví dụ: 0912345678"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20"
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Bản quyền sẽ được gắn trực tiếp vào số điện thoại này khi bạn
                    mở phần mềm.
                  </span>
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-900">
                    Họ và tên (không bắt buộc)
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn A"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20"
                  />
                </label>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedPlan}
                  className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Đang tạo mã VietQR..." : "Tạo mã thanh toán VietQR"}
                </button>
              </div>
            </form>
          ) : orderStatus === "COMPLETED" ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto inline-flex rounded-full bg-[#ecfdf5] px-4 py-1.5 text-xs font-bold text-[#059669]">
                Thanh toán thành công
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                Bản quyền đã được kích hoạt
              </h3>
              <p className="text-sm leading-6 text-slate-600">
                Đơn hàng <strong>{order.order_code}</strong> với số tiền{" "}
                <strong>{formatCurrencyVnd(order.amount_vnd)}</strong> đã được
                xác nhận. Hãy mở phần mềm <strong>{product.name}</strong> và đăng
                nhập bằng số điện thoại <strong>{phoneNumber}</strong> để sử dụng.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-[#059669] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857]"
                >
                  Hoàn tất
                </button>
              </div>
            </div>
          ) : orderStatus === "CANCELLED" ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto inline-flex rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold text-red-700">
                Đơn hàng đã hủy
              </div>
              <p className="text-sm text-slate-600">
                Đơn hàng <strong>{order.order_code}</strong> đã bị hủy hoặc hết
                hạn. Bạn có thể tạo đơn mới nếu cần tiếp tục.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrder(null);
                  setOrderStatus("PENDING");
                }}
                className="rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857]"
              >
                Tạo đơn mới
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-emerald-200 bg-[#f0fdf4] p-4 text-center">
                {order.qr_image_base64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getQrDataSrc(order.qr_image_base64)}
                    alt="Mã thanh toán VietQR"
                    className="mx-auto h-56 w-56 rounded-lg border border-emerald-100 bg-white object-contain p-2"
                  />
                ) : (
                  <p className="py-8 text-sm text-slate-600">
                    Vui lòng chuyển khoản theo thông tin bên dưới.
                  </p>
                )}
                <p className="mt-3 text-xs font-medium text-slate-600">
                  Mở ứng dụng ngân hàng trên điện thoại để quét mã VietQR. Hệ
                  thống tự động kiểm tra trạng thái mỗi 5 giây.
                </p>
              </div>

              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-sm">
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-slate-600">Số tiền cần chuyển</dt>
                  <dd className="font-extrabold text-[#059669]">
                    {formatCurrencyVnd(order.amount_vnd)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-slate-600">Nội dung chuyển khoản</dt>
                  <dd className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {order.order_code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(order.order_code, "code")}
                      className="rounded-md border border-emerald-200 bg-[#ecfdf5] px-2 py-0.5 text-xs font-semibold text-[#059669] hover:bg-emerald-100"
                    >
                      {copiedField === "code" ? "Đã chép" : "Sao chép"}
                    </button>
                  </dd>
                </div>

                {order.bank_info?.bank_name && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <dt className="text-slate-600">Ngân hàng</dt>
                    <dd className="font-semibold text-slate-900">
                      {order.bank_info.bank_name}
                    </dd>
                  </div>
                )}

                {order.bank_info?.bank_account_number && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <dt className="text-slate-600">Số tài khoản</dt>
                    <dd className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">
                        {order.bank_info.bank_account_number}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            order.bank_info?.bank_account_number || "",
                            "stk",
                          )
                        }
                        className="rounded-md border border-emerald-200 bg-[#ecfdf5] px-2 py-0.5 text-xs font-semibold text-[#059669] hover:bg-emerald-100"
                      >
                        {copiedField === "stk" ? "Đã chép" : "Sao chép"}
                      </button>
                    </dd>
                  </div>
                )}

                {order.bank_info?.bank_account_name && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <dt className="text-slate-600">Chủ tài khoản</dt>
                    <dd className="font-semibold text-slate-900">
                      {order.bank_info.bank_account_name}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <span>Trạng thái: Đang chờ xác nhận chuyển khoản...</span>
                <button
                  type="button"
                  onClick={() => {
                    setOrder(null);
                    setOrderStatus("PENDING");
                  }}
                  className="font-semibold underline"
                >
                  Đổi gói
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
