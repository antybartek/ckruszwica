import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/ui";
import { AiProductCreator } from "@/components/dashboard/products/ai-product-creator";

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
        description="WGRAJ ZDJĘCIA CZĘŚCI — OpenAI usunie tło, odczyta numer OEM, opisze stan i kolor, a formularz wypełni się danymi gotowymi do publikacji na stronie i na Allegro."
        actions={
          <Link href="/panel/produkty" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5 px-3.5 text-[12px]" })}>
            <ArrowLeft className="size-3.5" />
            Wróć do listy
          </Link>
        }
      />
      <AiProductCreator />
    </div>
  );
}
