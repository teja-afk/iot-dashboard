import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.*.*.*", "*.local", "localhost"],
};

export default nextConfig;
