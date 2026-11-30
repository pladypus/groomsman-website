"use client";
import Image from "next/image";
import { useParams } from "next/navigation";
import { type FC, useSyncExternalStore } from "react";
import { ScratchCard } from "./scratch-off";

// A mouse or trackpad is the main pointer, i.e. desktop rather than touch
const FINE_POINTER_QUERY = "(pointer: fine)";

const subscribeToPointer = (onChange: () => void) => {
  const query = window.matchMedia(FINE_POINTER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const useHasFinePointer = () =>
  useSyncExternalStore(
    subscribeToPointer,
    () => window.matchMedia(FINE_POINTER_QUERY).matches,
    () => false,
  );

// `overlay` is an image URL to scratch off; without one the overlay is a flat
// `color`
const YugiohCard: FC<{ color?: string; overlay?: string }> = ({
  color,
  overlay,
}) => {
  const params = useParams();
  const imageId = params.imageId;
  // Scratching with a mouse is more of a chore than with a finger
  const finishPercent = useHasFinePointer()
    ? DESKTOP_FINISH_PERCENT
    : TOUCH_FINISH_PERCENT;

  return (
    <ScratchCard
      finishPercent={finishPercent}
      brushSize={20}
      width={WIDTH}
      height={HEIGHT}
      color={color}
      image={overlay}
    >
      <Image
        src={`/${imageId}.jpeg`}
        alt="yugioh card"
        width={WIDTH}
        height={HEIGHT}
        sizes="(min-width: 640px) 28rem, 100vw"
        className="size-full"
        preload
      />
    </ScratchCard>
  );
};

export default YugiohCard;

// Design units for the scratch overlay; the card itself scales to fit
const WIDTH = 300;
const HEIGHT = 438;

// Share of the overlay to scratch away before the card auto-reveals
const TOUCH_FINISH_PERCENT = 60;
const DESKTOP_FINISH_PERCENT = 25;
