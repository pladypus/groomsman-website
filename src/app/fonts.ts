import { Anton, Barlow_Condensed } from "next/font/google";

// Shared by the shelf and the card pages so both read as one booster set.
export const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

export const barlow = Barlow_Condensed({
  weight: ["500", "700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow",
});

export const fontVariables = `${anton.variable} ${barlow.variable}`;
