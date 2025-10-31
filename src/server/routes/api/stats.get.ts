import { defineHandler } from "nitro/h3";
import { getCacheStats, storage } from "@/server/utils/cache";

export default defineHandler(async () => {
  const stats = getCacheStats();
  const keys = await storage.getKeys("img/");

  // Count actual cached images (exclude .meta files)
  const cachedImages = keys.filter((key) => !key.endsWith(".meta")).length;

  const hitRate =
    stats.totalRequests > 0
      ? ((stats.hits / stats.totalRequests) * 100).toFixed(2)
      : "0.00";

  return {
    cache: {
      hits: stats.hits,
      misses: stats.misses,
      totalRequests: stats.totalRequests,
      hitRate: `${hitRate}%`,
      cachedImages,
      totalSize: stats.size,
      totalSizeMB: (stats.size / 1024 / 1024).toFixed(2),
    },
    config: {
      cacheDir: process.env.IPX_CACHE_DIR || ".cache/ipx",
      fsDir: process.env.IPX_FS_DIR || "./storage",
      allowedDomains: process.env.IPX_ALLOWED_DOMAINS || "all",
      maxAgeMinutes:
        Number(process.env.IPX_CACHE_MAX_AGE_MINUTES) || 1440,
    },
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };
});
