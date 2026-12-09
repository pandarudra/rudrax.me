import type { NextConfig } from "next";

// Static showcase sites live in public/<name>/ and are served at /<name>.
const showcase = ["noir-n-nest", "mellow", "the-olive-room", "aurelle-clinic", "maison-elan"];

const nextConfig: NextConfig = {
  async rewrites() {
    return showcase.map((name) => ({ source: `/${name}`, destination: `/${name}/index.html` }));
  },
};

export default nextConfig;
