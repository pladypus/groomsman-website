"use client";
import {
  type FC,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { FillerCard } from "./filler-card";
import type { Filler } from "./filler-cards";
import { rememberPull } from "./last-pull";

// How long a swiped card takes to fly off, matching .pack-card's transition
const FLING_MS = 320;
// Drag this share of the card's width, or flick faster than this, to swipe
const SWIPE_SHARE = 0.25;
const SWIPE_SPEED = 0.5; // px per ms
// Movement under this many px is a tap, not a drag
const TAP_SLOP = 6;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  t: number;
  dx: number;
  // Set once the pointer has moved clearly sideways or clearly up and down
  axis?: "x" | "y";
}

/**
 * Deals a pack: the `fillers` face up, one on top of the other, then `hit`
 * (the ultra rare) at the back. Swiping or tapping the top filler throws it
 * off the stack.
 */
export const PackReveal: FC<{
  imageId: string;
  fillers: Filler[];
  hit: ReactNode;
}> = ({ imageId, fillers, hit }) => {
  const [top, setTop] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [leaving, setLeaving] = useState<-1 | 1 | null>(null);
  const [revealed, setRevealed] = useState(false);
  const dragRef = useRef<Drag | null>(null);
  // A drag ends with a click; this stops that click from also swiping
  const draggedRef = useRef(false);

  // Lets the shelf put this card back in its pack when you go back
  useEffect(() => rememberPull(imageId), [imageId]);

  const total = fillers.length + 1;
  const onHit = top === fillers.length;

  const fling = (direction: -1 | 1) => {
    if (leaving) return;
    if (prefersReducedMotion()) {
      setTop((t) => t + 1);
      setDragX(0);
      return;
    }
    setLeaving(direction);
    setTimeout(() => {
      setTop((t) => t + 1);
      setLeaving(null);
      setDragX(0);
    }, FLING_MS);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (leaving || dragRef.current) return;
    draggedRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      t: performance.now(),
      dx: 0,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > TAP_SLOP) {
      drag.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      draggedRef.current = true;
      if (drag.axis === "x")
        event.currentTarget.setPointerCapture(drag.pointerId);
    }
    if (drag.axis !== "x") return;
    drag.dx = dx;
    setDragX(dx);
  };

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.axis !== "x") {
      setDragX(0);
      return;
    }
    const width = event.currentTarget.getBoundingClientRect().width;
    const speed = Math.abs(drag.dx) / (performance.now() - drag.t);
    if (
      Math.abs(drag.dx) > width * SWIPE_SHARE ||
      (speed > SWIPE_SPEED && Math.abs(drag.dx) > TAP_SLOP * 4)
    ) {
      fling(drag.dx < 0 ? -1 : 1);
    } else {
      setDragX(0);
    }
  };

  const onPointerCancel = () => {
    dragRef.current = null;
    setDragX(0);
  };

  // Where a card sits in the stack: the top one follows the finger, the
  // ones beneath peek out at alternating angles
  const cardStyle = (depth: number) => {
    if (depth === 0) {
      if (leaving) {
        return {
          transform: `translateX(${leaving * 150}%) rotate(${leaving * 28}deg)`,
          transition: `transform ${FLING_MS}ms ease-in`,
        };
      }
      return {
        transform: `translateX(${dragX}px) rotate(${dragX * 0.06}deg)`,
        transition: dragRef.current ? "none" : undefined,
      };
    }
    const tilt = depth % 2 ? -3 : 2.5;
    return {
      transform: `rotate(${tilt * Math.min(depth, 2)}deg) scale(${1 - 0.03 * Math.min(depth, 2)})`,
    };
  };

  return (
    <>
      {/* Shares its name with the card that rises out of this pack on the
          shelf, so that card grows into this stack */}
      <ViewTransition name={`card-${imageId}`} share="morph" default="none">
        {/*
          As wide as the screen allows, capped at 28rem, and shrunk so the
          whole card fits with the text on short screens (300 / 438 is the
          card's aspect ratio). Never smaller than 14rem.
        */}
        <div
          className="pull-frame w-[min(100%,28rem,max(14rem,calc((100dvh-var(--text-space))*300/438)))] [--text-space:18.5rem] sm:[--text-space:19rem]"
          data-hit={onHit || undefined}
        >
          <div className="pack-stack">
            {/* The ultra rare, at the back of the pack */}
            <div
              className="pack-card"
              style={{ zIndex: 0, ...cardStyle(total - 1 - top) }}
              inert={!onHit}
              // Tapping it flips it face up (see FlipCard)
              onClickCapture={() => setRevealed(true)}
            >
              {hit}
            </div>
            {fillers.map((card, i) => {
              if (i < top) return null;
              const depth = i - top;
              return (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: the pack's order never changes
                  key={i}
                  type="button"
                  className="pack-card pack-card-filler"
                  style={{ zIndex: total - i, ...cardStyle(depth) }}
                  inert={depth > 0}
                  aria-label={`${card.name}. Next card`}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                  onClick={() => {
                    if (draggedRef.current) {
                      draggedRef.current = false;
                      return;
                    }
                    fling(1);
                  }}
                >
                  <FillerCard card={card} />
                </button>
              );
            })}
          </div>
        </div>
      </ViewTransition>

      <p
        className="pull-cta"
        data-rare={onHit || undefined}
        data-done={revealed || undefined}
        aria-live="polite"
      >
        {onHit ? (
          <>
            <span aria-hidden="true">★</span> Ultra rare! Tap to reveal{" "}
            <span aria-hidden="true">★</span>
          </>
        ) : (
          <>
            Swipe for the next card · {top + 1}/{total}
          </>
        )}
      </p>
    </>
  );
};
