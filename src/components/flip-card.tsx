"use client";
import { type FC, type ReactNode, useState } from "react";

/**
 * A card that shows its `back` until tapped, then flips over once to show
 * `children`. It fills its container's width at the `width` / `height`
 * aspect ratio.
 */
export const FlipCard: FC<{
  back: string;
  width: number;
  height: number;
  onFlip?: () => void;
  children: ReactNode;
}> = ({ back, width, height, onFlip, children }) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className="flip-card"
      data-flipped={flipped || undefined}
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-label={flipped ? undefined : "Flip your card over"}
      // Once it's face up there's nothing left to press, and a disabled
      // button leaves touches to the page for panning and zooming
      disabled={flipped}
      onClick={() => {
        setFlipped(true);
        onFlip?.();
      }}
    >
      <span className="flip-card-inner">
        <span className="flip-card-face flip-card-back">
          {/* biome-ignore lint/performance/noImgElement: an inline SVG data URL, which next/image can't optimise */}
          <img src={back} alt="" className="size-full" />
        </span>
        <span className="flip-card-face flip-card-front" aria-hidden={!flipped}>
          {children}
        </span>
      </span>
    </button>
  );
};
