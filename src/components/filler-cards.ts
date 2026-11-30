// The commons dealt ahead of each groomsman's card. Every pack gets four,
// picked from this pool by the card page's slug so a pack always holds the
// same ones.

export type FillerKind = "normal" | "effect" | "spell" | "trap";

export interface Filler {
  name: string;
  kind: FillerKind;
  art: string;
  // Monsters only
  level?: number;
  type?: string;
  atk?: number;
  def?: number;
  text: string;
}

export const FILLERS: Filler[] = [
  {
    name: "Open Bar Goblin",
    kind: "effect",
    art: "🍻",
    level: 4,
    type: "Fiend / Effect",
    atk: 1800,
    def: 200,
    text: "Once per reception: summon two more drinks. Cannot be removed from the dance floor before last call.",
  },
  {
    name: "Uncle With A Microphone",
    kind: "effect",
    art: "🎤",
    level: 3,
    type: "Warrior / Effect",
    atk: 1500,
    def: 1500,
    text: "When an unplanned toast begins, both players lose 10 minutes. This effect cannot be negated.",
  },
  {
    name: "Cursed Seating Chart",
    kind: "trap",
    art: "🪑",
    text: "Activate when two exes are seated at the same table. Neither may leave until dessert is served.",
  },
  {
    name: "Bouquet Toss Frenzy",
    kind: "spell",
    art: "💐",
    text: "Every single player on the field fights for one bouquet. The winner is next. Probably.",
  },
  {
    name: "Dad-Joke Dragon",
    kind: "effect",
    art: "🐉",
    level: 7,
    type: "Dragon / Effect",
    atk: 2500,
    def: 2000,
    text: "Each time this card attacks, it tells the one about the wedding cake that went to the gym. Nobody laughs.",
  },
  {
    name: "Plus-One of Unknown Origin",
    kind: "normal",
    art: "🕵️",
    level: 2,
    type: "Mystery",
    atk: 1000,
    def: 1000,
    text: "Nobody knows who invited this card. It has already eaten three plates of the salmon.",
  },
  {
    name: "DJ of Endless Slides",
    kind: "effect",
    art: "🎧",
    level: 4,
    type: "Machine / Effect",
    atk: 1600,
    def: 1200,
    text: "All monsters on the field must slide to the left. Then to the right. Then criss-cross.",
  },
  {
    name: "Rented Tuxedo Knight",
    kind: "normal",
    art: "🤵",
    level: 4,
    type: "Warrior",
    atk: 1200,
    def: 1600,
    text: "Its trousers are two inches too short. Its spirit is unbroken.",
  },
];

export const FILLERS_PER_PACK = 4;

// Steps through the pool from a start and stride taken from the slug. The
// stride is odd and the pool holds eight, so no card comes up twice.
export const pickFillers = (slug: string): Filler[] => {
  const hash = [...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const stride = 2 * (hash % 4) + 1;
  return Array.from(
    { length: FILLERS_PER_PACK },
    (_, i) => FILLERS[(hash + i * stride) % FILLERS.length],
  );
};
