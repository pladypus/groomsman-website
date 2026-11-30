// Everyone with a pack. `href` is their card page, named after the card
// image, public/<slug>.jpeg.
export const GROOMSMEN = [
  { name: "John", href: "/best-man-of-the-eternal-jar" },
  { name: "Nick K", href: "/groomsman-of-the-silver-chain" },
  { name: "Kevin", href: "/the-legendary-milf-hunter-groomsman" },
  { name: "David", href: "/groomsman-of-the-curfew-decree" },
  { name: "Nick M", href: "/ultimate-purple-groomsman" },
  { name: "Zach", href: "/groomsman-of-the-crimson-tide" },
  { name: "Shane", href: "/blue-eyes-white-groomsman" },
];

export const findGroomsman = (slug: string) =>
  GROOMSMEN.find(({ href }) => href === `/${slug}`);
