export default {
  devIndicators: false,
  logging: { serverFunctions: false },
  serverExternalPackages: ["mongodb", "sharp"],
  experimental: { serverActions: { bodySizeLimit: "16mb" } },
};
