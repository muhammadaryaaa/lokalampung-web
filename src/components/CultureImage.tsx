"use client";

import { useState } from "react";

interface CultureImageProps {
  src: string;
  alt: string;
  imageType?: "dokumentasi" | "ilustrasi-ai";
  className?: string;
  priority?: boolean;
  showBadge?: boolean;
}

export function CultureImage({
  src,
  alt,
  imageType = "dokumentasi",
  className = "w-full h-full object-cover",
  priority = false,
  showBadge = true,
}: CultureImageProps) {
  const [failed, setFailed] = useState(false);
  const isPortraitSubject =
    src.includes("sigeh-penguten") ||
    src.includes("tari-melinting") ||
    src.includes("radin-inten");
  const posClass = isPortraitSubject && !className.includes("object-") ? "object-[50%_18%]" : "";

  return (
    <div className="relative w-full h-full overflow-hidden bg-tapisDeep">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(true)}
          className={`${className} ${posClass}`.trim()}
        />
      ) : (
        <div className="w-full h-full tapis-surface flex flex-col items-center justify-center p-4 text-center text-tapisGoldSoft">
          <span className="font-serif text-xl">{alt}</span>
          <span className="text-xs text-white/70 mt-1">Visual Budaya Lampung</span>
        </div>
      )}
      {showBadge && imageType === "ilustrasi-ai" && (
        <span
          className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-tapisDeep/85 text-tapisGoldSoft border border-tapisGold/30 text-[10px] font-semibold tracking-wide backdrop-blur-sm"
          title="Ilustrasi visual pendukung, bukan foto dokumentasi lapangan"
        >
          Ilustrasi Budaya
        </span>
      )}
    </div>
  );
}
