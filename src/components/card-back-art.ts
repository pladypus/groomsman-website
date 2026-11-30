// The card back that rises out of a ripped pack (see .pack-cardback in
// globals.css), drawn at the card's 300 x 438 design size for the back of the
// flip card, so the card pulled from the pack is the one flipped. It is shown
// as an image, where web fonts can't load, so it has no text.

const INK = "#140f33";
const GOLD = "#ffd23f";
const CX = 150;
const CY = 219;

// Alternating light rays fanning out from the centre, like the shelf's
// sunburst
const RAYS = Array.from({ length: 22 }, (_, i) => {
  const from = (i * 2 * Math.PI) / 22;
  const to = from + Math.PI / 22;
  const r = 420;
  const point = (a: number) =>
    `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
  return `<polygon points="${CX},${CY} ${point(from)} ${point(to)}"/>`;
}).join("");

// A four-point sparkle centred on (x, y)
const sparkle = (x: number, y: number, r: number) => {
  const k = r * 0.27;
  return `M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z`;
};

// The bit of the left ring that crosses over the right one, so they interlock
const OVERLAP = "M141.7 196.6A30 30 0 0 1 157.1 209.5";

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="438" viewBox="0 0 300 438">
  <defs>
    <linearGradient id="back" x1="0" y1="0" x2="0.45" y2="1">
      <stop offset="0" stop-color="#3b2bd6"/>
      <stop offset="1" stop-color="#1b0f45"/>
    </linearGradient>
    <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="5" cy="5" r="1.2" fill="#fff" fill-opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="300" height="438" fill="url(#back)"/>
  <g fill="#fff" fill-opacity="0.1">${RAYS}</g>
  <rect width="300" height="438" fill="url(#dots)"/>
  <rect x="9" y="9" width="282" height="420" rx="12" fill="none" stroke="${GOLD}" stroke-width="14"/>
  <rect x="17" y="17" width="266" height="404" rx="7" fill="none" stroke="${INK}" stroke-width="4"/>
  <circle cx="${CX}" cy="${CY}" r="80" fill="${GOLD}" stroke="${INK}" stroke-width="6"/>
  <circle cx="${CX}" cy="${CY}" r="68" fill="none" stroke="${INK}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 5"/>
  <g fill="none" stroke="${INK}" stroke-width="9">
    <circle cx="132" cy="225" r="30"/>
    <circle cx="168" cy="225" r="30"/>
  </g>
  <path d="${OVERLAP}" fill="none" stroke="${GOLD}" stroke-width="15"/>
  <path d="${OVERLAP}" fill="none" stroke="${INK}" stroke-width="9"/>
  <path d="${sparkle(64, 78, 12)}" fill="#fff"/>
  <path d="${sparkle(238, 116, 8)}" fill="#fff"/>
  <path d="${sparkle(232, 352, 13)}" fill="#fff"/>
  <path d="${sparkle(72, 330, 7)}" fill="#fff"/>
</svg>`;

export const CARD_BACK_OVERLAY = `data:image/svg+xml,${encodeURIComponent(SVG)}`;
