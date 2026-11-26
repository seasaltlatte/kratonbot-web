"use client";

import Image from "next/image";
import { useState } from "react";
import { IkonGaleri } from "@/components/Icons";
import type { GalleryItem } from "@/lib/gallery";

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

type Hasil = { jenis: "berwarna"; dataUrl: string } | { jenis: "sudah-berwarna" };

/**
 * Pewarnaan otomatis foto arsip hitam-putih, berjalan di browser (bukan model AI).
 * 1. Normalisasi terang-gelap foto, 2. deteksi tekstur (gradien Sobel),
 * 3. warna per zona (langit, pepohonan, atap, tanah, dinding) berdasarkan posisi, terang, dan tekstur,
 * 4. warna itu dipasang di atas terang-gelap foto asli, jadi detail dan ketajaman foto tetap utuh.
 */
async function warnaiFotoArsip(imageUrl: string): Promise<Hasil> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const maxW = 1280;
        const scale = Math.min(1, maxW / img.naturalWidth);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D tidak tersedia");
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h);
        const src = data.data;
        const total = w * h;

        // 1. Terang-gelap dan saturasi awal; rentang kontras dari persentil 2%–98%.
        const lumArr = new Float32Array(total);
        const hist = new Uint32Array(256);
        let totalSat = 0;
        for (let i = 0; i < total; i++) {
          const r = src[i * 4];
          const g = src[i * 4 + 1];
          const b = src[i * 4 + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          lumArr[i] = lum;
          hist[Math.min(255, Math.max(0, Math.round(lum)))]++;
          const maxC = Math.max(r, g, b);
          totalSat += maxC > 0 ? (maxC - Math.min(r, g, b)) / maxC : 0;
        }
        if (totalSat / total > 0.22) {
          resolve({ jenis: "sudah-berwarna" });
          return;
        }

        let lowCut = 0;
        let highCut = 255;
        let acc = 0;
        for (let i = 0; i < 256; i++) {
          acc += hist[i];
          if (acc >= total * 0.02) {
            lowCut = i;
            break;
          }
        }
        acc = 0;
        for (let i = 255; i >= 0; i--) {
          acc += hist[i];
          if (acc >= total * 0.02) {
            highCut = i;
            break;
          }
        }
        const range = Math.max(40, highCut - lowCut);
        const normLum = new Float32Array(total);
        for (let i = 0; i < total; i++) normLum[i] = Math.max(0, Math.min(1, (lumArr[i] - lowCut) / range));

        // 2. Gradien Sobel untuk mengenali tekstur dedaunan.
        const gradMag = new Float32Array(total);
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const at = (dx: number, dy: number) => normLum[(y + dy) * w + (x + dx)];
            const gx = -at(-1, -1) - 2 * at(-1, 0) - at(-1, 1) + at(1, -1) + 2 * at(1, 0) + at(1, 1);
            const gy = -at(-1, -1) - 2 * at(0, -1) - at(1, -1) + at(-1, 1) + 2 * at(0, 1) + at(1, 1);
            gradMag[y * w + x] = Math.min(1, Math.sqrt(gx * gx + gy * gy));
          }
        }

        // 3–4. Warna per zona, lalu dipasang di atas terang-gelap foto asli.
        for (let y = 0; y < h; y++) {
          const ny = y / h;
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const l = normLum[i];
            const gEdge = gradMag[i];

            const skyW = smoothstep(0.62, 0.08, ny) * smoothstep(0.62, 0.85, l) * (1 - smoothstep(0.12, 0.38, gEdge));
            const foliageW =
              smoothstep(0.08, 0.35, gEdge) * smoothstep(0.08, 0.28, l) * (1 - smoothstep(0.52, 0.78, l)) * smoothstep(0.85, 0.2, ny);
            const roofW =
              smoothstep(0.15, 0.38, ny) *
              (1 - smoothstep(0.58, 0.78, ny)) *
              smoothstep(0.12, 0.26, l) *
              (1 - smoothstep(0.48, 0.68, l)) *
              (1 - foliageW * 0.6);
            const groundW = smoothstep(0.58, 0.88, ny) * (1 - smoothstep(0.75, 0.95, l));

            // Dinding kapur, tiang, dan bayangan hangat.
            let r: number, g: number, b: number;
            if (l < 0.35) {
              const t = l / 0.35;
              r = lerp(46, 118, t);
              g = lerp(38, 98, t);
              b = lerp(34, 82, t);
            } else if (l < 0.72) {
              const t = (l - 0.35) / 0.37;
              r = lerp(118, 218, t);
              g = lerp(98, 202, t);
              b = lerp(82, 174, t);
            } else {
              const t = (l - 0.72) / 0.28;
              r = lerp(218, 248, t);
              g = lerp(202, 241, t);
              b = lerp(174, 224, t);
            }
            const mix = (tr: number, tg: number, tb: number, wgt: number) => {
              r = lerp(r, tr, wgt);
              g = lerp(g, tg, wgt);
              b = lerp(b, tb, wgt);
            };
            mix(lerp(112, 184, l), lerp(68, 118, l), lerp(48, 82, l), roofW * 0.65); // atap terakota, kayu jati
            mix(lerp(58, 126, l), lerp(86, 148, l), lerp(54, 92, l), foliageW * 0.75); // pepohonan
            mix(lerp(142, 218, l), lerp(120, 196, l), lerp(94, 162, l), groundW * 0.55); // halaman, tanah
            mix(lerp(158, 228, ny), lerp(196, 236, ny), lerp(226, 244, ny), skyW * 0.85); // langit siang

            // Pertahankan terang-gelap asli: geser warna supaya kecerahannya sama dengan foto.
            const target = 12 + l * 238;
            const shift = target - (0.299 * r + 0.587 * g + 0.114 * b);
            src[i * 4] = clamp(r + shift);
            src[i * 4 + 1] = clamp(g + shift);
            src[i * 4 + 2] = clamp(b + shift);
            src[i * 4 + 3] = 255;
          }
        }

        ctx.putImageData(data, 0, 0);
        resolve({ jenis: "berwarna", dataUrl: canvas.toDataURL("image/jpeg", 0.92) });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error("Gagal memuat foto arsip"));
    img.src = imageUrl;
  });
}

const hariIni = () =>
  new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date()).replace(/\//g, "-");

export function PewarnaanFoto({ item }: { item: GalleryItem }) {
  const [status, setStatus] = useState<"idle" | "loading" | "loaded" | "sudah-berwarna" | "error">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [tanggal, setTanggal] = useState("");

  async function warnai() {
    setStatus("loading");
    try {
      const hasil = await warnaiFotoArsip(item.archive.src);
      if (hasil.jenis === "sudah-berwarna") {
        setStatus("sudah-berwarna");
        return;
      }
      setUrl(hasil.dataUrl);
      setTanggal(hariIni());
      setStatus("loaded");
    } catch {
      setStatus("error");
    }
  }

  return (
    <figure>
      <div className="border border-emas/30 bg-permukaan/80 p-2">
        <div className="relative aspect-[4/3] overflow-hidden bg-malam">
          {url && status === "loaded" && (
            <Image
              src={url}
              alt={`Hasil pewarnaan otomatis: ${item.title}`}
              fill
              unoptimized
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-contain"
            />
          )}

          {status === "loading" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-malam/85 px-6 text-center backdrop-blur-sm">
              <span className="size-11 animate-spin rounded-full border-2 border-emas/25 border-t-emas" aria-hidden="true" />
              <p className="mt-4 font-semibold text-emas-terang">Mewarnai foto arsip…</p>
            </div>
          )}

          {(status === "idle" || status === "error" || status === "sudah-berwarna") && (
            <div className="flex min-h-full flex-col items-center justify-center bg-malam/75 px-5 pt-12 pb-6 text-center terang:bg-[#f4eee4]/90">
              <span className="flex size-12 items-center justify-center rounded-full border border-dashed border-emas/70 text-emas terang:border-[#8a6036] terang:text-[#8a6036]">
                <IkonGaleri className="size-5" />
              </span>
              {status === "sudah-berwarna" ? (
                <p className="mt-3 max-w-xs text-sm text-abu terang:text-[#6f6254]">
                  Foto arsip ini sudah berwarna, jadi tidak perlu diwarnai.
                </p>
              ) : (
                <>
                  <p className="mt-3 font-semibold text-emas-terang terang:text-[#2a1d14]">Warnai foto lama</p>
                  <p className="mt-1 max-w-xs text-sm text-abu terang:text-[#6f6254]">
                    Ubah foto hitam-putih di sebelah kiri menjadi berwarna.
                  </p>
                  {status === "error" && <p className="mt-2 text-sm text-galat">Gagal mewarnai foto. Coba lagi.</p>}
                  <button
                    type="button"
                    onClick={() => void warnai()}
                    className="tombol-emas mt-4 cursor-pointer !min-h-0 !px-4 !py-2 text-xs sm:text-sm"
                  >
                    Warnai foto
                  </button>
                </>
              )}
            </div>
          )}

          <span className="absolute top-2 left-2 z-10 bg-emas px-2.5 py-1 text-xs font-semibold tracking-[0.12em] text-malam uppercase">
            Hasil pewarnaan
          </span>
        </div>
      </div>

      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-abu-gelap">
        <span>
          {status === "loaded"
            ? `Diwarnai otomatis oleh program pewarnaan Surantara di browser, ${tanggal}. Warnanya perkiraan, bukan warna asli yang tercatat.`
            : "Pewarnaan mengikuti terang-gelap foto arsip di sebelah kiri."}
        </span>
        {status === "loaded" && url && (
          <a href={url} download={`${item.id}-berwarna.jpg`} className="text-emas underline underline-offset-2 hover:text-perkamen">
            Unduh gambar
          </a>
        )}
      </figcaption>
    </figure>
  );
}
