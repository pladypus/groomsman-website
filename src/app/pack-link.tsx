"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";

// How long the rip-open animation plays before the card page takes over.
const OPEN_DURATION = 820;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type PackLinkProps = {
  href: string;
  label: string;
  style: CSSProperties;
  children: ReactNode;
};

/**
 * A pack that rips open before navigating: the crimped top tears off, the
 * foil splits and a card slides up out of it. It stays a real link, so
 * modifier clicks, middle clicks and reduced motion behave as usual.
 */
export const PackLink = ({ href, label, style, children }: PackLinkProps) => {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);

  // Reset if the shelf is shown again (e.g. after going back).
  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
      openingRef.current = false;
      setOpening(false);
    },
    [],
  );

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (openingRef.current) {
      event.preventDefault();
      return;
    }
    if (prefersReducedMotion()) return;

    event.preventDefault();
    openingRef.current = true;
    setOpening(true);
    timerRef.current = window.setTimeout(
      () => router.push(href),
      OPEN_DURATION,
    );
  };

  return (
    <Link
      href={href}
      className="pack-link"
      aria-label={label}
      aria-busy={opening || undefined}
      data-opening={opening || undefined}
      style={style}
      onClick={handleClick}
    >
      {/* The card inside. It morphs into the card on the next page. */}
      <ViewTransition
        name={`card-${href.slice(1)}`}
        share="morph"
        default="none"
      >
        <span className="pack-cardback" aria-hidden="true">
          <span className="pack-cardback-mark">
            Wedding
            <br />
            Edition
          </span>
        </span>
      </ViewTransition>
      {children}
      <span className="pack-strip" aria-hidden="true" />
    </Link>
  );
};
