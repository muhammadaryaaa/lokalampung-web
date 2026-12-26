"use client";

import type { WorldDialogEntry } from "@/data/world3d-dialogs";

export interface BubbleProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  dist: number;
  showGreeting: boolean;
}

interface SpeechBubblesProps {
  entries: WorldDialogEntry[];
  activeIds: Set<string>;
  nearId: string | null;
  questIds: Set<string>;
  hidden: boolean;
  registerNode: (id: string, el: HTMLButtonElement | null) => void;
  onSelect: (id: string) => void;
}

/**
 * Floating 3D-projected speech bubbles anchored above interactable objects.
 * Position/opacity are updated imperatively via refs inside the Three.js loop
 * so mobile stays smooth without per-frame React re-renders.
 */
export function SpeechBubbles({
  entries,
  nearId,
  questIds,
  hidden,
  registerNode,
  onSelect,
}: SpeechBubblesProps) {
  if (hidden) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10" aria-label="Balon percakapan objek dunia">
      {entries.map((entry) => {
        const isNear = nearId === entry.id;
        const hasQuest = questIds.has(entry.id);
        return (
          <button
            key={entry.id}
            ref={(el) => registerNode(entry.id, el)}
            type="button"
            onClick={() => onSelect(entry.id)}
            style={{ opacity: 0, pointerEvents: "none", transform: "translate3d(-9999px,-9999px,0)" }}
            className={`absolute top-0 left-0 will-change-transform rounded-2xl border px-3 py-1.5 text-left shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF37] ${
              isNear
                ? "bg-[#5A161D] text-[#F7F4EC] border-[#D4AF37]"
                : "bg-[#F7F4EC] text-[#2B0C10] border-[#5A161D]/45 hover:border-[#D4AF37]"
            } max-w-[190px] sm:max-w-[230px]`}
          >
            <div className="flex items-center gap-1.5">
              {hasQuest && (
                <span
                  aria-label="Misi atau temuan baru"
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-extrabold text-[#2B0C10] leading-none"
                >
                  !
                </span>
              )}
              <span className="truncate text-[11px] sm:text-xs font-bold leading-tight">
                {entry.speakerName}
              </span>
            </div>
            <span
              data-role="greeting"
              className={`block mt-0.5 text-[10px] sm:text-[11px] leading-snug ${
                isNear ? "text-[#F7F4EC]/95" : "text-[#2B0C10]/80"
              }`}
            >
              {isNear ? entry.greetingBubble : entry.bubbleShort}
            </span>
          </button>
        );
      })}
    </div>
  );
}
