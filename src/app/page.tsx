import Link from "next/link";

const GROOMSMEN = [
  { name: "John", href: "/best-man-of-the-eternal-jar" },
  { name: "Nick K", href: "/groomsman-of-the-silver-chain" },
  { name: "Kevin", href: "/the-legendary-milf-hunter-groomsman" },
  { name: "David", href: "/groomsman-of-the-curfew-decree" },
  { name: "Nick M", href: "/ultimate-purple-groomsman" },
  { name: "Zach", href: "/groomsman-of-the-crimson-tide" },
  { name: "Shane", href: "/blue-eyes-white-groomsman" },
];

const GroomsmanHand = () => {
  return (
    <div className="text-center">
      <h1 className="text-3xl">See My Hand</h1>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 mx-6">
        {GROOMSMEN.map(({ name, href }) => (
          <li key={href}>
            <Link
              className="block rounded-lg bg-white dark:bg-gray-700 p-6 shadow-gray transform border border-transparent transition-transform duration-300 ease-out hover:scale-[1.02] hover:border-gray-300 hover:shadow-md text-center"
              href={href}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GroomsmanHand;
