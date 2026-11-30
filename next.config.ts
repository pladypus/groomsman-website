import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Let a phone on the home network load `next dev` by the machine's LAN IP.
  // Without this the dev server blocks the page's dev resources and the page
  // never hydrates, so e.g. the scratch card ignores touches.
  allowedDevOrigins: ["10.4.1.*"],
};

export default nextConfig;
