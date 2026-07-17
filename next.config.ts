import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma + bcrypt need Node.js runtime on Netlify functions
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
