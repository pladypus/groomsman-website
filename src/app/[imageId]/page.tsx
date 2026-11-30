import YugiohCard from "~/components/yugioh-card";

const GroomsmenPage = () => {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-2 py-5 text-center sm:gap-4 sm:px-4 sm:py-10">
      <h1 className="text-balance text-2xl font-bold sm:text-4xl">
        Bitch you knew this was coming
      </h1>
      <p className="sm:text-lg">Will you be my...</p>
      {/*
        As wide as the screen allows, capped at 28rem, and shrunk so the
        whole card fits with the text on short screens (300 / 438 is the
        card's aspect ratio). Never smaller than 14rem.
      */}
      <div className="w-[min(100%,28rem,max(14rem,calc((100dvh-var(--text-space))*300/438)))] rounded-lg bg-slate-500 p-1.5 shadow-lg [--text-space:13rem] sm:rounded-xl sm:p-6 sm:[--text-space:16rem]">
        <YugiohCard />
      </div>
      <p className="sm:text-lg">Scratch off above to reveal your fate</p>
    </main>
  );
};

export default GroomsmenPage;

export const generateStaticParams = async () => {
  return [
    { imageId: "best-man-of-the-eternal-jar" },
    { imageId: "groomsman-of-the-silver-chain" },
    { imageId: "the-legendary-milf-hunter-groomsman" },
    { imageId: "groomsman-of-the-curfew-decree" },
    { imageId: "ultimate-purple-groomsman" },
    { imageId: "groomsman-of-the-crimson-tide" },
    { imageId: "blue-eyes-white-groomsman" },
  ];
};
