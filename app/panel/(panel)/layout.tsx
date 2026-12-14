import type { Metadata } from "next";
import { DashboardChrome, type DashboardCounts } from "@/components/dashboard/chrome";
import { DemoDataBanner } from "@/components/dashboard/demo-banner";
import { aiMode } from "@/lib/ai/deepseek";
import { requirePanelSession } from "@/lib/auth-server";
import { catalogStats } from "@/lib/shoper/catalog";
import { fetchOrdersDigest } from "@/lib/shoper/orders";

export const metadata: Metadata = {
  title: { default: "Panel operacyjny", template: "%s · Panel Części Kruszwica" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requirePanelSession();
  const stats = catalogStats();
  let queue = 0;
  try {
    const digest = await fetchOrdersDigest();
    queue = digest.byStatus
      .filter((entry) => ["1", "2"].includes(entry.statusId))
      .reduce((sum, entry) => sum + entry.count, 0);
  } catch {
    queue = 0;
  }

  const counts: DashboardCounts = {
    products: stats.active,
    orders: queue,
    warehouse: stats.inStock,
    agents: 0,
    aiMode: aiMode(),
  };

  return (
    <DashboardChrome counts={counts} profile={{ name: profile.name, role: profile.role, company: profile.company }}>
      <div data-inventory-total={stats.inStock}>
        <DemoDataBanner />
        {children}
      </div>
    </DashboardChrome>
  );
}
