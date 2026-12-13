import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Poster } from "@/components/platform/posters";
import { POSTERS } from "@/lib/platform/marketing";

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTERS.map((poster) => ({ slug: poster.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const poster = POSTERS.find((item) => item.id === slug);
  return {
    title: poster?.title ?? "Grafika",
    robots: { index: false, follow: false },
  };
}

export default async function PosterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const poster = POSTERS.find((item) => item.id === slug);
  if (!poster) notFound();

  return (
    <div className="grid min-h-screen place-items-center bg-[#EAEDF6] p-6">
      <div id="poster" data-poster={poster.id} className="pf-theme" style={{ width: poster.width, height: poster.height }}>
        <Poster id={poster.id} />
      </div>
    </div>
  );
}
