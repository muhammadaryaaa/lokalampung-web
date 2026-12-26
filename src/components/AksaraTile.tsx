import React from "react";

interface AksaraTileProps {
  webpSrc: string;
  pngSrc: string;
  alt: string;
  className?: string;
}

export function AksaraTile({
  webpSrc,
  pngSrc,
  alt,
  className = "w-full h-full object-contain",
}: AksaraTileProps) {
  return (
    <picture className="block w-full h-full">
      <source srcSet={webpSrc} type="image/webp" />
      <img src={pngSrc} alt={alt} loading="lazy" className={className} />
    </picture>
  );
}
