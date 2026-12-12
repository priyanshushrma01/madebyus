import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: `Leads | ${site.brand.name}`,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#fdfbf7" };

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-dvh bg-paper text-ink">{children}</div>;
}
