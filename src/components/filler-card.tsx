import type { FC } from "react";
import type { Filler } from "./filler-cards";

const KIND_LABEL = { spell: "Spell Card", trap: "Trap Card" } as const;

// A common card drawn in HTML so it can use the site's fonts. It fills its
// container's width; everything inside is sized in `cqi` so it scales with it.
export const FillerCard: FC<{ card: Filler }> = ({ card }) => {
  const isMonster = card.kind === "normal" || card.kind === "effect";

  return (
    <div className="filler-card" data-kind={card.kind}>
      <div className="filler-card-name">
        <span>{card.name}</span>
      </div>
      <div className="filler-card-sub">
        {isMonster ? (
          <span className="filler-card-level" aria-hidden="true">
            {"★".repeat(card.level ?? 0)}
          </span>
        ) : (
          <span>[{KIND_LABEL[card.kind as "spell" | "trap"]}]</span>
        )}
      </div>
      <div className="filler-card-art" aria-hidden="true">
        <span>{card.art}</span>
      </div>
      <div className="filler-card-text">
        {isMonster && <p className="filler-card-type">[{card.type}]</p>}
        <p>{card.text}</p>
        {isMonster && (
          <p className="filler-card-stats">
            ATK/{card.atk} DEF/{card.def}
          </p>
        )}
      </div>
    </div>
  );
};
