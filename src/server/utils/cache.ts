import { createStorage } from "unstorage";
import fsDriver from "unstorage/drivers/fs";
import { createHash } from "node:crypto";

const cacheDir = process.env.IPX_CACHE_DIR || ".cache/ipx";

export interface CacheMetadata {
  format?: string;
  size: number;
  timestamp: number;
}

export const storage = createStorage<CacheMetadata | Buffer>({
  driver: fsDriver({ base: cacheDir }),
});

// Cache stats
let stats = {
  hits: 0,
  misses: 0,
  size: 0,
  totalRequests: 0,
};

export function getCacheStats() {
  return { ...stats };
}

export function incrementCacheHit() {
  stats.hits++;
  stats.totalRequests++;
}

export function incrementCacheMiss() {
  stats.misses++;
  stats.totalRequests++;
}

export function getCacheKey(id: string, modifiers: Record<string, string>) {
  const hash = createHash("sha256");
  hash.update(JSON.stringify({ id, modifiers }));
  return `img/${hash.digest("hex")}`;
}

export async function getCachedMetadata(
  key: string,
): Promise<CacheMetadata | null> {
  const data = await storage.getItem(`${key}.meta`);
  // Type guard: check if it's CacheMetadata
  if (
    data &&
    typeof data === "object" &&
    !Buffer.isBuffer(data) &&
    "timestamp" in data
  ) {
    return data as CacheMetadata;
  }
  return null;
}

export async function getCachedImage(key: string) {
  const data = await storage.getItemRaw(key);
  if (data) {
    incrementCacheHit();
    return data;
  }
  incrementCacheMiss();
  return null;
}

export async function setCachedImage(
  key: string,
  data: Buffer,
  format?: string,
) {
  await storage.setItemRaw(key, data);
  // Store metadata separately
  await storage.setItem(`${key}.meta`, {
    format,
    size: data.length,
    timestamp: Date.now(),
  });
  stats.size += data.length;
}

export async function clearExpiredCache(maxAgeMinutes: number) {
  const keys = await storage.getKeys("img/");
  const now = Date.now();
  const maxAge = maxAgeMinutes * 60 * 1000;
  let cleared = 0;

  for (const key of keys) {
    if (key.endsWith(".meta")) continue;

    const meta = await getCachedMetadata(key);
    if (meta) {
      const age = now - meta.timestamp;
      if (age > maxAge) {
        await storage.removeItem(key);
        await storage.removeItem(`${key}.meta`);
        stats.size -= meta.size;
        cleared++;
      }
    }
  }

  return { cleared, remaining: keys.length - cleared * 2 };
}
