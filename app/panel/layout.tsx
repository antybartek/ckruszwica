import type { Metadata } from "next";
import { DashboardChrome, type DashboardCounts } from "@/components/dashboard/chrome";
import { availableCount, getDb } from "@/lib/db";
import { aiMode } from "@/lib/ai/deepseek";

export const metadata: Metadata = {
  title: { default: "Panel operacyjny", template: "%s · Panel Części Kruszwica" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const db = getDb();
  const newOrders = db.orders.filter((order) => order.status === "new" || order.status === "paid").length;
  const reserved = db.products.reduce(
    (sum, product) =>
      sum +
      product.units.filter(
        (unit) => unit.status === "reserved" && unit.reservedUntil && new Date(unit.reservedUntil).getTime() > Date.now(),
      ).length,
    0,
  );
  const review = db.products.filter((product) => product.status === "review").length;
  const failedSync = db.syncEvents.filter((event) => event.status === "failed").length;
  const activeProducts = db.products.filter((product) => product.status !== "archived");
  // Utrzymujemy obliczenie dostępności, żeby layout odzwierciedlał realny stan magazynu.
  const availableTotal = activeProducts.reduce((sum, product) => sum + availableCount(product), 0);

  const counts: DashboardCounts = {
    products: activeProducts.length,
    orders: newOrders,
    warehouse: reserved,
    agents: review + failedSync,
    aiMode: aiMode(),
  };

  return (
    <DashboardChrome counts={counts}>
      <div data-inventory-total={availableTotal}>{children}</div>
    </DashboardChrome>
  );
}
