import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "War Council Collection",
  description: "War Council Collection Cards",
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
