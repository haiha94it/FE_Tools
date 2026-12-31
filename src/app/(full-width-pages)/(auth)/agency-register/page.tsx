import { GuestGuard } from "@/components/auth/GuestGuard";
import SignUpForm from "@/components/auth/SignUpForm";
import { ADMIN_ROBOTS, createPublicMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  ...createPublicMetadata({
    title: "Đăng ký Đại lý",
    description: "Đăng ký trở thành Đại lý phân phối gói dịch vụ — Công Cụ Nghề",
    path: "/agency-register",
  }),
  robots: ADMIN_ROBOTS,
};

export default function AgencyRegisterPage() {
  if (process.env.NEXT_PUBLIC_AGENCY_CHANNEL_ENABLED !== "true") {
    notFound();
  }
  return (
    <GuestGuard>
      <SignUpForm />
    </GuestGuard>
  );
}
