import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/ui";
import { ProductWizard } from "@/components/dashboard/products/product-wizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nowy produkt",
  description: "Kreator produktu z analizą AI: zdjęcia, OEM, wycena, opis i publikacja.",
};

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Kreator AI"
        title="Nowy produkt"
        description="Trzy kroki: zdjęcia i dane, analiza Product AI, zatwierdzenie i publikacja. Każdą zgodność OEM potwierdza pracownik."
        actions={
          <Link href="/panel/produkty" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5 px-3.5 text-[12px]" })}>
            <ArrowLeft className="size-3.5" />
            Wróć do listy
          </Link>
        }
      />
      <ProductWizard />
    </div>
  );
}
