import { Anton, Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import type { CSSProperties } from "react";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

const barlow = Barlow_Condensed({
  weight: ["500", "700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow",
});

const GROOMSMEN = [
  { name: "John", href: "/best-man-of-the-eternal-jar" },
  { name: "Nick K", href: "/groomsman-of-the-silver-chain" },
  { name: "Kevin", href: "/the-legendary-milf-hunter-groomsman" },
  { name: "David", href: "/groomsman-of-the-curfew-decree" },
  { name: "Nick M", href: "/ultimate-purple-groomsman" },
  { name: "Zach", href: "/groomsman-of-the-crimson-tide" },
  { name: "Shane", href: "/blue-eyes-white-groomsman" },
];

// Foil hues are handed out in shelf order and have nothing to do with what's
// inside, so a pack's colour can't hint at the card.
const FOIL_HUES = [330, 200, 50, 275, 20, 150, 235];

// Packs are shelved alphabetically, so their order means nothing either.
const SHELF = GROOMSMEN.toSorted((a, b) => a.name.localeCompare(b.name));

// Small per-pack differences so the box looks stocked, not copy-pasted.
const BURST_TURNS = [0, 9, 4, 14, 18, 6, 11];
const TILTS = [-4, 3, -2.5, 4, -3.5, 2.5, -5];
const SPARKLES = [
  [66, 12, 30, 20],
  [28, 14, 72, 22],
  [70, 18, 22, 26],
  [34, 12, 76, 28],
  [62, 10, 18, 30],
  [24, 18, 68, 14],
  [74, 24, 36, 12],
];

// A four-point sparkle centred on (x, y).
const sparkle = (x: number, y: number, r: number) => {
  const k = r * 0.27;
  return `M ${x} ${y - r} L ${x + k} ${y - k} L ${x + r} ${y} L ${x + k} ${y + k} L ${x} ${y + r} L ${x - k} ${y + k} L ${x - r} ${y} L ${x - k} ${y - k} Z`;
};

// A 16-point starburst in a 100×100 box, behind the rings on every pack.
const BURST = Array.from({ length: 32 }, (_, i) => {
  const angle = (i * Math.PI) / 16 - Math.PI / 2;
  const radius = i % 2 === 0 ? 49 : 37;
  const x = 50 + radius * Math.cos(angle);
  const y = 50 + radius * Math.sin(angle);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}).join(" ");

const INK = "#140f33";
const GOLD = "#ffc21a";
// The bit of the left ring that crosses over the right one, so they interlock.
const OVERLAP = "M 44.4 37.6 A 17 17 0 0 1 53.93 44.25";

const Emblem = ({ index }: { index: number }) => (
  <svg
    aria-hidden="true"
    className="pack-emblem"
    viewBox="0 0 100 100"
    fill="none"
  >
    <polygon
      points={BURST}
      transform={`rotate(${BURST_TURNS[index]} 50 50)`}
      fill="#fffbea"
      stroke={INK}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="40" cy="54" r="17" stroke={INK} strokeWidth="9" />
    <circle cx="40" cy="54" r="17" stroke={GOLD} strokeWidth="4.5" />
    <circle cx="60" cy="54" r="17" stroke={INK} strokeWidth="9" />
    <circle cx="60" cy="54" r="17" stroke={GOLD} strokeWidth="4.5" />
    <path d={OVERLAP} stroke={INK} strokeWidth="9" />
    <path d={OVERLAP} stroke={GOLD} strokeWidth="4.5" />
    <path
      d={sparkle(SPARKLES[index][0], SPARKLES[index][1] + 8, 8.2)}
      fill={INK}
    />
    <path
      d={sparkle(SPARKLES[index][2], SPARKLES[index][3] + 5, 5.2)}
      fill={INK}
    />
  </svg>
);

type PackProps = { name: string; href: string; index: number };

const BoosterPack = ({ name, href, index }: PackProps) => {
  return (
    <Link
      href={href}
      className="pack-link"
      aria-label={`${name}'s pack, rip it open`}
      style={
        {
          "--h": FOIL_HUES[index],
          "--i": index,
          "--tilt": `${TILTS[index]}deg`,
        } as CSSProperties
      }
    >
      <span className="pack" aria-hidden="true">
        <span className="pack-crimp pack-crimp-top" />
        <span className="pack-brand">
          <span className="pack-set">Wedding Edition</span>
        </span>
        <Emblem index={index} />
        <span className="pack-name">{name}</span>
        <span className="pack-foot">1 card · Series I</span>
        <span className="pack-crimp pack-crimp-bottom" />
      </span>
    </Link>
  );
};

const OpenedPack = () => (
  <li className="pack-slot">
    <div className="pack-opened">
      <div className="pack pack-empty">
        <span className="pack-brand">
          <span className="pack-set">The Groom</span>
        </span>
        <p className="pack-empty-note">
          <strong>Already opened</strong>
          <span>Pulled: 1x Bride</span>
          <span>Secret rare</span>
        </p>
        <span className="pack-crimp pack-crimp-bottom" aria-hidden="true" />
      </div>
    </div>
    <span className="pack-cta pack-cta-sold" aria-hidden="true">
      Sold out
    </span>
  </li>
);

const GroomsmanHand = () => {
  return (
    <main
      className={`${anton.variable} ${barlow.variable} shelf-bg relative flex min-h-dvh flex-1 flex-col items-center overflow-hidden md:justify-center px-4 pt-8 pb-10 text-white sm:px-8 sm:pt-12 lg:py-10`}
    >
      <div className="shelf-layout">
        <header className="shelf-header">
          <p className="shelf-pill">
            <span aria-hidden="true">★</span> New set · Wedding Edition{" "}
            <span aria-hidden="true">★</span>
          </p>
          <h1 className="shelf-title">
            See <span>My</span> <span>Hand</span>
          </h1>
          <p className="shelf-sub">
            Seven sealed packs, one with your name on it.
          </p>
          <ol className="shelf-steps">
            <li>Find your name</li>
            <li>Rip it open</li>
            <li>Scratch it off</li>
          </ol>
        </header>

        <section aria-label="Booster display box" className="box">
          <div className="box-lid" aria-hidden="true">
            <span>Booster display</span>
            <span className="box-lid-code">7 sealed + 1 opened</span>
          </div>
          <ul className="box-tray">
            {SHELF.map(({ name, href }, index) => (
              <li key={href} className="pack-slot">
                <BoosterPack name={name} href={href} index={index} />
                <span className="pack-cta" aria-hidden="true">
                  Rip it open
                </span>
              </li>
            ))}
            <OpenedPack />
          </ul>
          <p className="box-front">
            <span>1 card per pack · Pull rate: 100% groomsman</span>{" "}
            <span className="box-front-tail">Not for resale</span>
          </p>
        </section>
      </div>
    </main>
  );
};

export default GroomsmanHand;
