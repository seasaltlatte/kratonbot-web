"use client";

import Image from "next/image";
import { useState } from "react";
import { IkonGaleri } from "@/components/Icons";
import type { GalleryItem, JenisFoto } from "@/lib/gallery";

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

type Hasil = { jenis: "berwarna"; dataUrl: string } | { jenis: "sudah-berwarna" };

/**
 * Pewarnaan otomatis kontekstual untuk foto arsip hitam-putih di browser.
 * Membedakan palet warna berdasarkan jenis subjek:
 * - "potret": studio netral hangat (tanpa langit biru), rona kulit sawo matang alami,
 *   beludru gelap beskap/kebaya, kilau emas tanda kehormatan, dan batik sogan Surakarta.
 * - "aktivitas": latar pelataran militer, seragam khaki/putih, atap terakota, dan pepohonan.
 * - "arsitektur": langit pucat selektif, dedaunan tropis, dinding kapur hangat, dan atap genteng.
 */
async function warnaiFotoArsip(imageUrl: string, jenis: JenisFoto = "arsitektur"): Promise<Hasil> {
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

        // 2. Gradien Sobel untuk mengenali tekstur halus (kulit/langit) vs tajam (daun/batik/medali).
        const gradMag = new Float32Array(total);
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const at = (dx: number, dy: number) => normLum[(y + dy) * w + (x + dx)];
            const gx = -at(-1, -1) - 2 * at(-1, 0) - at(-1, 1) + at(1, -1) + 2 * at(1, 0) + at(1, 1);
            const gy = -at(-1, -1) - 2 * at(0, -1) - at(1, -1) + at(-1, 1) + 2 * at(0, 1) + at(1, 1);
            gradMag[y * w + x] = Math.min(1, Math.sqrt(gx * gx + gy * gy));
          }
        }

        // 3–4. Pewarnaan kontekstual berdasarkan jenis foto, mempertahankan detail terang-gelap asli.
        for (let y = 0; y < h; y++) {
          const ny = y / h;
          for (let x = 0; x < w; x++) {
            const nx = x / w;
            const i = y * w + x;
            const l = normLum[i];
            const gEdge = gradMag[i];

            let r: number;
            let g: number;
            let b: number;

            const mix = (tr: number, tg: number, tb: number, wgt: number) => {
              r = lerp(r, tr, wgt);
              g = lerp(g, tg, wgt);
              b = lerp(b, tb, wgt);
            };

            if (jenis === "potret") {
              // Basis studio netral hangat: hitam beludru pekat untuk beskap/kebaya, krem hangat untuk latar studio.
              if (l < 0.30) {
                const t = l / 0.30;
                r = lerp(24, 68, t);
                g = lerp(22, 62, t);
                b = lerp(23, 58, t);
              } else if (l < 0.72) {
                const t = (l - 0.30) / 0.42;
                r = lerp(68, 184, t);
                g = lerp(62, 174, t);
                b = lerp(58, 162, t);
              } else {
                const t = (l - 0.72) / 0.28;
                r = lerp(184, 242, t);
                g = lerp(174, 236, t);
                b = lerp(162, 224, t);
              }

              // Rona kulit sawo matang Jawa alami (area wajah tengah-atas & tangan)
              const faceZone =
                smoothstep(0.10, 0.20, ny) *
                (1 - smoothstep(0.36, 0.48, ny)) *
                smoothstep(0.16, 0.30, nx) *
                (1 - smoothstep(0.70, 0.84, nx));
              const handZone =
                smoothstep(0.72, 0.80, ny) *
                (1 - smoothstep(0.94, 0.99, ny)) *
                (smoothstep(0.06, 0.16, nx) * (1 - smoothstep(0.28, 0.38, nx)) +
                  smoothstep(0.62, 0.72, nx) * (1 - smoothstep(0.84, 0.94, nx)));
              const skinLum = smoothstep(0.32, 0.48, l) * (1 - smoothstep(0.78, 0.90, l));
              const skinSmooth = 1 - smoothstep(0.10, 0.28, gEdge);
              const skinW = Math.min(1, faceZone + handZone * 0.75) * skinLum * skinSmooth;
              mix(lerp(152, 232, l), lerp(104, 184, l), lerp(80, 152, l), skinW * 0.68);

              // Aksen kilau emas/kuningan pada bintang ordo kehormatan, selempang & perhiasan (area dada)
              const medalZone =
                smoothstep(0.32, 0.40, ny) *
                (1 - smoothstep(0.70, 0.78, ny)) *
                smoothstep(0.22, 0.32, nx) *
                (1 - smoothstep(0.68, 0.78, nx));
              const goldW = medalZone * smoothstep(0.14, 0.36, gEdge) * smoothstep(0.45, 0.72, l);
              mix(lerp(186, 232, l), lerp(152, 198, l), lerp(86, 126, l), goldW * 0.62);

              // Corak Batik Sogan khas Surakarta (bagian bawah, bertekstur motif)
              const batikZone =
                smoothstep(0.60, 0.72, ny) *
                smoothstep(0.12, 0.24, nx) *
                (1 - smoothstep(0.76, 0.88, nx));
              const batikW = batikZone * smoothstep(0.06, 0.24, gEdge);
              const sogaR = l < 0.48 ? lerp(42, 92, l / 0.48) : lerp(152, 218, (l - 0.48) / 0.52);
              const sogaG = l < 0.48 ? lerp(28, 60, l / 0.48) : lerp(124, 190, (l - 0.48) / 0.52);
              const sogaB = l < 0.48 ? lerp(18, 38, l / 0.48) : lerp(84, 144, (l - 0.48) / 0.52);
              mix(sogaR, sogaG, sogaB, batikW * 0.72);
            } else if (jenis === "aktivitas") {
              // Foto aktivitas luar ruang & barak militer (misal Legiun Mangkunegaran)
              if (l < 0.35) {
                const t = l / 0.35;
                r = lerp(40, 110, t);
                g = lerp(35, 96, t);
                b = lerp(30, 82, t);
              } else if (l < 0.75) {
                const t = (l - 0.35) / 0.40;
                r = lerp(110, 214, t);
                g = lerp(96, 200, t);
                b = lerp(82, 178, t);
              } else {
                const t = (l - 0.75) / 0.25;
                r = lerp(214, 246, t);
                g = lerp(200, 240, t);
                b = lerp(178, 226, t);
              }

              // Langit hanya di strip atas yang sangat terang dan rata
              const skyW = smoothstep(0.24, 0.04, ny) * smoothstep(0.76, 0.92, l) * (1 - smoothstep(0.05, 0.14, gEdge));
              // Pepohonan (daun gelap bertekstur di bagian atas)
              const foliageW =
                smoothstep(0.10, 0.32, gEdge) * smoothstep(0.06, 0.22, l) * (1 - smoothstep(0.42, 0.62, l)) * (1 - smoothstep(0.45, 0.62, ny));
              // Atap genteng terakota barak
              const roofW =
                smoothstep(0.08, 0.20, ny) *
                (1 - smoothstep(0.36, 0.48, ny)) *
                smoothstep(0.20, 0.40, l) *
                (1 - smoothstep(0.65, 0.80, l)) *
                (1 - foliageW * 0.7);
              // Tanah pelataran berpasir
              const groundW = smoothstep(0.56, 0.84, ny) * (1 - smoothstep(0.82, 0.96, l));

              mix(lerp(120, 174, l), lerp(78, 118, l), lerp(56, 86, l), roofW * 0.52);
              mix(lerp(56, 112, l), lerp(82, 134, l), lerp(48, 82, l), foliageW * 0.70);
              mix(lerp(154, 210, l), lerp(138, 192, l), lerp(114, 162, l), groundW * 0.42);
              mix(lerp(176, 214, ny), lerp(202, 226, ny), lerp(222, 238, ny), skyW * 0.50);
            } else {
              // Mode "arsitektur": bangunan, gerbang, dan lanskap luar ruang
              if (l < 0.35) {
                const t = l / 0.35;
                r = lerp(42, 114, t);
                g = lerp(36, 96, t);
                b = lerp(32, 82, t);
              } else if (l < 0.72) {
                const t = (l - 0.35) / 0.37;
                r = lerp(114, 216, t);
                g = lerp(96, 204, t);
                b = lerp(82, 182, t);
              } else {
                const t = (l - 0.72) / 0.28;
                r = lerp(216, 246, t);
                g = lerp(204, 240, t);
                b = lerp(182, 226, t);
              }

              // Langit selektif: hanya bagian atas yang benar-benar polos & terang agar tembok kapur putih tidak membiru
              const skyW = smoothstep(0.42, 0.06, ny) * smoothstep(0.74, 0.90, l) * (1 - smoothstep(0.06, 0.16, gEdge));
              const foliageW =
                smoothstep(0.08, 0.32, gEdge) * smoothstep(0.08, 0.26, l) * (1 - smoothstep(0.50, 0.72, l)) * smoothstep(0.85, 0.18, ny);
              const roofW =
                smoothstep(0.16, 0.36, ny) *
                (1 - smoothstep(0.56, 0.76, ny)) *
                smoothstep(0.14, 0.28, l) *
                (1 - smoothstep(0.48, 0.68, l)) *
                (1 - foliageW * 0.65);
              const groundW = smoothstep(0.60, 0.88, ny) * (1 - smoothstep(0.78, 0.95, l));

              mix(lerp(116, 178, l), lerp(74, 118, l), lerp(52, 82, l), roofW * 0.58); // atap terakota, kayu jati
              mix(lerp(56, 118, l), lerp(84, 140, l), lerp(50, 86, l), foliageW * 0.72); // pepohonan tropis
              mix(lerp(150, 212, l), lerp(132, 192, l), lerp(108, 162, l), groundW * 0.45); // halaman, tanah
              mix(lerp(172, 216, ny), lerp(200, 228, ny), lerp(222, 240, ny), skyW * 0.58); // langit alami pucat
            }

            // Reduksi saturasi halus di bayangan pekat & sorotan putih murni agar tampak fotografis alami
            const origLum = lumArr[i];
            const target = lerp(origLum, 10 + l * 238, 0.45);
            const satRollOff = smoothstep(0.04, 0.22, l) * (1 - smoothstep(0.82, 0.98, l) * 0.62);
            const curLum = 0.299 * r + 0.587 * g + 0.114 * b;
            const rFinal = lerp(curLum, r, satRollOff);
            const gFinal = lerp(curLum, g, satRollOff);
            const bFinal = lerp(curLum, b, satRollOff);
            const shift = target - (0.299 * rFinal + 0.587 * gFinal + 0.114 * bFinal);

            src[i * 4] = clamp(rFinal + shift);
            src[i * 4 + 1] = clamp(gFinal + shift);
            src[i * 4 + 2] = clamp(bFinal + shift);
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
      const hasil = await warnaiFotoArsip(item.archive.src, item.jenis ?? "arsitektur");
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
