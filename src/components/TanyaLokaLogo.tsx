import React from "react";

interface TanyaLokaLogoProps {
  className?: string;
  tone?: "gold-on-dark" | "maroon-on-light";
}

/**
 * Identitas visual original Tanya Loka — memadukan siluet gelembung dialog,
 * mahkota Siger 3 puncak bergaya geometris, dan motif belah ketupat kain Tapis.
 */
export function TanyaLokaLogo({
  className = "w-7 h-7",
  tone = "gold-on-dark",
}: TanyaLokaLogoProps) {
  const primary = tone === "gold-on-dark" ? "#D4AF37" : "#5A161D";
  const accent = tone === "gold-on-dark" ? "#F7F4EC" : "#D4AF37";
  const inner = tone === "gold-on-dark" ? "#2B0C10" : "#F7F4EC";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Gelembung dialog dengan dasar mahkota */}
      <path
        d="M6 15.5C6 10.8056 9.80558 7 14.5 7H25.5C30.1944 7 34 10.8056 34 15.5V22.5C34 27.1944 30.1944 31 25.5 31H17L10.5 35.5V31H14.5C9.80558 31 6 27.1944 6 22.5V15.5Z"
        fill={primary}
      />
      {/* Puncak Siger minimalis di bagian atas */}
      <path
        d="M12.5 11.5L15.5 5.5L20 9L24.5 5.5L27.5 11.5"
        stroke={accent}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Motif belah ketupat Tapis di tengah dialog */}
      <path
        d="M20 13.5L25.5 19L20 24.5L14.5 19L20 13.5Z"
        fill={inner}
        stroke={accent}
        strokeWidth="1.5"
      />
      <circle cx="20" cy="19" r="1.8" fill={accent} />
    </svg>
  );
}
