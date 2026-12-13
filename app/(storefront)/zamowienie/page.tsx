import type { Metadata } from "next";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export const metadata: Metadata = {
  title: "Zamówienie — dane, dostawa i płatność",
  description: "Dokończ zamówienie części z magazynu w Kruszwicy: dane, dostawa, płatność i podsumowanie.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
