import Link from "next/link";
import { ViewTransition } from "react";
import { CARD_BACK_OVERLAY } from "~/components/card-back-art";
import YugiohCard from "~/components/yugioh-card";
import { fontVariables } from "../fonts";
import { findGroomsman, GROOMSMEN } from "../groomsmen";

const GroomsmenPage = async ({
  params,
}: {
  params: Promise<{ imageId: string }>;
}) => {
  const { imageId } = await params;
  const name = findGroomsman(imageId)?.name;

  return (
    <main
      className={`${fontVariables} shelf-bg relative flex min-h-dvh flex-col items-center justify-center gap-3 overflow-hidden px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-white sm:gap-4 sm:py-8`}
    >
      <nav className="w-full max-w-xl text-left">
        <Link href="/" className="pull-back">
          <span aria-hidden="true">←</span> Back to the shelf
        </Link>
      </nav>

      <header className="flex flex-col items-center gap-2">
        {name && <p className="shelf-pill pull-name">{name}&rsquo;s pull</p>}
        <h1 className="pull-title">Bitch you knew this was coming</h1>
        <p className="pull-sub">Will you be my&hellip;</p>
      </header>

      {/*
        As wide as the screen allows, capped at 28rem, and shrunk so the
        whole card fits with the text on short screens (300 / 438 is the
        card's aspect ratio). Never smaller than 14rem.
      */}
      {/* Shares its name with the card that rises out of this pack on the
          shelf, so that card grows into the scratch card */}
      <ViewTransition name={`card-${imageId}`} share="morph" default="none">
        <div className="pull-frame w-[min(100%,28rem,max(14rem,calc((100dvh-var(--text-space))*300/438)))] [--text-space:18.5rem] sm:[--text-space:19rem]">
          {/* The card back also sits behind the scratch canvas, so it shows
              before the canvas has drawn */}
          <div
            className="overflow-hidden rounded-[0.6rem] bg-cover"
            style={{ backgroundImage: `url("${CARD_BACK_OVERLAY}")` }}
          >
            <YugiohCard overlay={CARD_BACK_OVERLAY} />
          </div>
        </div>
      </ViewTransition>

      <p className="pull-cta">Scratch it off to reveal your fate</p>
    </main>
  );
};

export default GroomsmenPage;

export const generateStaticParams = async () =>
  GROOMSMEN.map(({ href }) => ({ imageId: href.slice(1) }));
