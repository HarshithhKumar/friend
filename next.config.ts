import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: "standalone",
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }, { key: "X-Content-Type-Options", value: "nosniff" }] }];
  },
  // Keep the standalone bundle rooted at this project even when a lockfile
  // exists in a parent folder (for example C:\Users\<name>\package-lock.json).
  outputFileTracingRoot: path.resolve(__dirname),
};

export default nextConfig;
