import type { Metadata } from "next";
import { AdminClub } from "@/components/loyalty/AdminClub";

export const metadata: Metadata = {
  title: "Panel Sei Tu Club (demo)",
  robots: { index: false, follow: false },
};

export default function AdminClubPage() {
  return <AdminClub />;
}
