import type { NextConfig } from "next";

const cabeceras = [
  { key: "X-Frame-Options", value: "DENY" }, // nadie puede incrustar la app en otra página
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Las pruebas de punta a punta compilan en otra carpeta para no pisar tu servidor de desarrollo
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  // better-sqlite3 es un módulo nativo: no debe empaquetarse
  serverExternalPackages: ["better-sqlite3"],
  async headers() {
    return [{ source: "/:path*", headers: cabeceras }];
  },
};

export default nextConfig;