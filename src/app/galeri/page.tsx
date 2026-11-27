import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { PewarnaanFoto } from "@/components/PewarnaanFoto";
import { Reveal } from "@/components/Reveal";
import { SectionTitle } from "@/components/SectionTitle";
import { GALERI_PEWARNAAN, type GalleryItem } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Galeri pewarnaan foto arsip | Surantara",
};

const SITE = {
  kasunanan: { name: "Keraton Kasunanan", dot: "bg-kasunanan" },
  mangkunegaran: { name: "Pura Mangkunegaran", dot: "bg-pareanom" },
};

// Bingkai gambar yang sama untuk arsip dan ilustrasi supaya keduanya mudah dibandingkan.
function Frame({ label, tone, children }: { label: string; tone: "arsip" | "ai"; children: ReactNode }) {
  return (
    <div className="border border-emas/30 bg-permukaan/80 p-2">
      {/* Tanpa overflow-hidden: kalau isi placeholder lebih tinggi dari 4:3 (di HP), bingkainya ikut memanjang. */}
      <div className="relative aspect-[4/3] bg-malam">
        {children}
        <span
          className={`absolute top-2 left-2 px-2.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase ${
            tone === "ai" ? "bg-emas text-malam" : "bg-malam/85 text-perkamen"
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

function GalleryEntry({ item, index }: { item: GalleryItem; index: number }) {
  const a = item.archive;
  return (
    <article id={item.id} className="relative scroll-mt-24 border border-emas/35 bg-permukaan/95 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.65)]">
      <span className="absolute -top-px -left-px size-4 border-t-2 border-l-2 border-emas" aria-hidden="true" />
      <span className="absolute -right-px -bottom-px size-4 border-r-2 border-b-2 border-emas" aria-hidden="true" />

      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-emas/25 bg-malam/40 px-5 py-4 sm:px-7">
        <div className="flex items-baseline gap-4">
          <span className="font-display text-3xl leading-none text-emas tabular-nums">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <p className="inline-flex items-center gap-2 text-sm text-abu">
              <span className={`size-2.5 rounded-full ${SITE[item.site].dot}`} aria-hidden="true" />
              {SITE[item.site].name}
            </p>
            <h2 className="mt-1 font-display text-lg leading-snug font-normal tracking-[0.1em] text-perkamen uppercase sm:text-xl">
              {item.title}
            </h2>
          </div>
        </div>
      </header>

      <div className="p-5 sm:p-7">
        <div className="grid gap-6 md:grid-cols-2">
          <figure>
            <Frame label={`Arsip · ${a.year}`} tone="arsip">
              <Image src={a.src} alt={a.caption} fill unoptimized sizes="(min-width: 768px) 45vw, 100vw" className="object-contain" />
            </Frame>
            <figcaption className="mt-2 text-xs leading-relaxed text-abu-gelap">
              {a.caption} Foto: {a.author}
              {a.institution ? `, ${a.institution}` : ""}.{" "}
              {a.licenseUrl ? (
                <a href={a.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-emas">
                  {a.license}
                </a>
              ) : (
                a.license
              )}
              ,{" "}
              <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-emas">
                {a.sourceUrl.includes("universiteitleiden.nl") ? "Koleksi Digital Leiden" : "Wikimedia Commons"}
              </a>
              .
            </figcaption>
          </figure>

          <PewarnaanFoto item={item} />
        </div>
      </div>
    </article>
  );
}

export default function GaleriPage() {
  return (
    <div className="batik overflow-hidden bg-malam-2 px-4 py-24 sm:px-8">
      <Reveal>
        <SectionTitle panel
          as="h1"
          script="Dari hitam-putih ke berwarna"
          title="Galeri Pewarnaan Foto Arsip"
          intro="Foto lama Keraton Kasunanan dan Pura Mangkunegaran bisa kamu warnai di sini, untuk membayangkan suasananya dulu. Warnanya perkiraan; foto aslinya tetap ada di sebelah kiri."
        />
      </Reveal>

      <div className="mx-auto mt-14 max-w-5xl">
        <nav aria-label="Daftar foto" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GALERI_PEWARNAAN.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="flex flex-col gap-2 border border-garis bg-permukaan/80 p-4 transition-colors hover:border-emas"
            >
              <span className="font-display text-xl text-emas tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-sm leading-snug text-perkamen">{item.title}</span>
            </a>
          ))}
        </nav>

        <div className="mt-14 space-y-14">
          {GALERI_PEWARNAAN.map((item, i) => (
            <Reveal key={item.id}>
              <GalleryEntry item={item} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
