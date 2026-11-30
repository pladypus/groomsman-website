"use client";
import Image from "next/image";
import { useParams } from "next/navigation";
import type { FC } from "react";
import { FlipCard } from "./flip-card";

// Shows `back` face up until tapped, then flips to the groomsman's card
const YugiohCard: FC<{ back: string }> = ({ back }) => {
  const params = useParams();
  const imageId = params.imageId;

  return (
    <FlipCard back={back} width={WIDTH} height={HEIGHT}>
      <Image
        src={`/${imageId}.jpeg`}
        alt="yugioh card"
        width={WIDTH}
        height={HEIGHT}
        sizes="(min-width: 640px) 28rem, 100vw"
        className="size-full"
        preload
      />
    </FlipCard>
  );
};

export default YugiohCard;

// The card's design size; it scales to fit
const WIDTH = 300;
const HEIGHT = 438;
