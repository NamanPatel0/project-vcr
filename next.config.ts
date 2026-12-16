import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // The parent user directory also contains a lockfile; pin the workspace
    // root to this project so Turbopack does not infer the user home folder.
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
