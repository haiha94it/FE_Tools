"use client";

import {
  formatCurrencyVnd,
  formatDurationVi,
} from "@/services/storefront.service";
import type { StorefrontPlan } from "@/types/storefront";
import { useMemo } from "react";

export interface PricingGridProps {
  plans: StorefrontPlan[];
  productName: string;
  onSelectPlan: (plan: StorefrontPlan) => void;
  ctaLabel?: string;
  emptyMessage?: string;
  className?: string;
}

interface PlanPricingMetrics {
  savingsPercent: number | null;
  monthlyPriceVnd: number | null;
}

/** Kiểm tra gói có kỳ hạn hữu hạn và giá hợp lệ để tính mốc so sánh. */
function isValidFiniteTermPlan(plan: StorefrontPlan): boolean {
  return (
    typeof plan.duration_days === "number" &&
    Number.isFinite(plan.duration_days) &&
    plan.duration_days > 0 &&
    plan.duration_days < 36500 &&
    typeof plan.price_vnd === "number" &&
    Number.isFinite(plan.price_vnd) &&
    plan.price_vnd > 0
  );
}

/** Tìm gói ngắn hạn nhất hợp lệ (thường là gói 30 ngày) làm mốc so sánh tiết kiệm. */
function findBaselinePlan(plans: StorefrontPlan[]): StorefrontPlan | null {
  let baseline: StorefrontPlan | null = null;
  for (const plan of plans) {
    if (!isValidFiniteTermPlan(plan)) continue;
    if (
      !baseline ||
      plan.duration_days < baseline.duration_days ||
      (plan.duration_days === baseline.duration_days &&
        plan.price_vnd < baseline.price_vnd)
    ) {
      baseline = plan;
    }
  }
  return baseline;
}

/** Tính % tiết kiệm và đơn giá / tháng an toàn (chặn tuyệt đối NaN, Infinity, số âm). */
function computePlanMetrics(
  plan: StorefrontPlan,
  baseline: StorefrontPlan | null,
): PlanPricingMetrics {
  if (
    !baseline ||
    !isValidFiniteTermPlan(plan) ||
    !isValidFiniteTermPlan(baseline)
  ) {
    return { savingsPercent: null, monthlyPriceVnd: null };
  }
  if (plan.id === baseline.id || plan.duration_days <= baseline.duration_days) {
    return { savingsPercent: null, monthlyPriceVnd: null };
  }

  const baselineDailyRate = baseline.price_vnd / baseline.duration_days;
  const planDailyRate = plan.price_vnd / plan.duration_days;
  if (
    !Number.isFinite(baselineDailyRate) ||
    !Number.isFinite(planDailyRate) ||
    baselineDailyRate <= 0
  ) {
    return { savingsPercent: null, monthlyPriceVnd: null };
  }

  const rawSavings =
    ((baselineDailyRate - planDailyRate) / baselineDailyRate) * 100;
  const savingsPercent = Math.round(rawSavings);
  if (
    !Number.isFinite(savingsPercent) ||
    savingsPercent <= 0 ||
    savingsPercent >= 100
  ) {
    return { savingsPercent: null, monthlyPriceVnd: null };
  }

  const rawMonthly = plan.price_vnd / (plan.duration_days / 30);
  const monthlyPriceVnd =
    Number.isFinite(rawMonthly) && rawMonthly > 0
      ? Math.round(rawMonthly)
      : null;

  return { savingsPercent, monthlyPriceVnd };
}

/** Lưới bảng giá dùng chung cho StorefrontHome và trang chi tiết sản phẩm. */
export default function PricingGrid({
  plans,
  productName,
  onSelectPlan,
  ctaLabel = "Mua gói này",
  emptyMessage = "Bảng giá đang được cập nhật.",
  className = "",
}: PricingGridProps) {
  const baselinePlan = useMemo(() => findBaselinePlan(plans), [plans]);
  const hasRecommended = useMemo(
    () => plans.some((plan) => Boolean(plan.is_recommended)),
    [plans],
  );

  if (!plans || plans.length === 0) {
    return (
      <div
        className={`rounded-2xl border border-emerald-200 bg-white px-6 py-10 text-center text-sm text-slate-600 ${className}`.trim()}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 items-stretch gap-5 md:grid-cols-3 ${className}`.trim()}
    >
      {plans.map((plan) => {
        const isRecommended = Boolean(plan.is_recommended);
        const metrics = computePlanMetrics(plan, baselinePlan);
        const deviceCount = plan.device_limit || 1;
        const durationLabel = formatDurationVi(plan.duration_days);

        return (
          <div
            key={plan.id}
            className={`flex h-full flex-col rounded-2xl bg-white p-6 transition-colors ${
              isRecommended
                ? "border-2 border-[#059669] shadow-sm ring-1 ring-[#059669]/15"
                : "border border-emerald-200/80 hover:border-[#10b981]"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
              {isRecommended && (
                <span className="inline-flex shrink-0 items-center rounded-full bg-[#059669] px-2.5 py-0.5 text-xs font-semibold text-white">
                  ★ Khuyên dùng
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-slate-600">
              Thời hạn {durationLabel} · {deviceCount} thiết bị
            </p>

            <div className="mt-5 border-y border-slate-100 py-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-[#059669]">
                  {formatCurrencyVnd(plan.price_vnd)}
                </span>
                {metrics.savingsPercent !== null && (
                  <span className="inline-flex items-center rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-bold text-[#047857]">
                    Tiết kiệm {metrics.savingsPercent}%
                  </span>
                )}
              </div>
              {metrics.monthlyPriceVnd !== null && (
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  Tương đương{" "}
                  <span className="font-semibold text-slate-700">
                    {formatCurrencyVnd(metrics.monthlyPriceVnd)} / tháng
                  </span>
                </p>
              )}
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              {plan.description?.trim() ||
                `Sử dụng đầy đủ tính năng của ${productName} trong ${durationLabel} trên ${deviceCount} thiết bị.`}
            </p>

            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={() => onSelectPlan(plan)}
                className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isRecommended || !hasRecommended
                    ? "bg-[#059669] text-white hover:bg-[#047857]"
                    : "border border-[#059669] bg-white text-[#059669] hover:bg-[#ecfdf5]"
                }`}
              >
                {ctaLabel}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
