import type { Metadata } from "next";
import { CartView } from "@/components/storefront/cart-view";

export const metadata: Metadata = {
  title: "Koszyk",
  description: "Twoje wybrane części z magazynu w Kruszwicy. Sprawdź dostępność i przejdź do zamówienia.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartView />;
}
