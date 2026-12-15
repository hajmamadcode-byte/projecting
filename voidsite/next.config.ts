import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // فایل ZIP سورس‌کد هنگام ساخت در تابع دانلود قرار می‌گیرد
  outputFileTracingIncludes: {
    "/api/dev/download": ["./private/**"],
  },
};

export default nextConfig;
