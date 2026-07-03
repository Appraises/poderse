import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  images: {
    // Placeholders locais em SVG dispensam o otimizador; reativar quando o
    // portal passar a usar fotografias reais.
    unoptimized: true,
  },
};

export default withPayload(nextConfig);
