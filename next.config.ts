import type { NextConfig } from "next";

const revision = process.env.SOURCE_REVISION;

const nextConfig: NextConfig = {
  output: revision ? "standalone" : undefined,
  async headers() {
    return revision
      ? [{ source: "/:path*", headers: [{ key: "X-Vitrina-Revision", value: revision }] }]
      : [];
  },
};

export default nextConfig;
