"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { forgetPull, isReturningFrom } from "~/components/last-pull";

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
  // Coming back from this pack's card: the card flies back over the pack,
  // then drops into it
  const [returning, setReturning] = useState(
    () => isReturningFrom(href.slice(1)) && !prefersReducedMotion(),
  );
  const openingRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (returning) forgetPull();
  }, [returning]);

  // Bring the pack on screen, with room above it for the card to land,
  // before the view transition takes its picture of the shelf
  useLayoutEffect(() => {
    const link = linkRef.current;
    if (!returning || !link) return;
    // The browser's back button swaps pages without a view transition, so
    // there's no flight to wait for: the card just drops in
    link.toggleAttribute("data-no-flight", !document.activeViewTransition);
    const { top, bottom } = link.getBoundingClientRect();
    if (top - link.offsetHeight * 0.8 < 0 || bottom > window.innerHeight) {
      link.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [returning]);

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
    setReturning(false);
    setOpening(true);
    timerRef.current = window.setTimeout(
      () => router.push(href),
      OPEN_DURATION,
    );
  };

  return (
    <Link
      ref={linkRef}
      href={href}
      className="pack-link"
      aria-label={label}
      aria-busy={opening || undefined}
      data-opening={opening || undefined}
      data-returning={returning || undefined}
      style={style}
      onClick={handleClick}
    >
      {/* The card inside. It morphs into the card on the next page, and
          back again on the way home. */}
      <ViewTransition
        name={`card-${href.slice(1)}`}
        share={returning ? "card-return" : "morph"}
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
