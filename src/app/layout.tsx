import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Booster Pack: Wedding Edition",
  description:
    "Scratch off your card to reveal your place in the wedding party",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
