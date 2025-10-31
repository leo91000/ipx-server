import { defineHandler } from "nitro/h3";
import { createIPX, ipxFSStorage, ipxHttpStorage } from "ipx";
import getEtag from "etag";
import {
  getCacheKey,
  getCachedImage,
  getCachedMetadata,
  setCachedImage,
} from "@/server/utils/cache";

const allowedDomains = process.env.IPX_ALLOWED_DOMAINS
  ? process.env.IPX_ALLOWED_DOMAINS.split(",").map((d) => d.trim())
  : undefined;

const ipx = createIPX({
  storage: ipxFSStorage({ dir: process.env.IPX_FS_DIR || "./storage" }),
  httpStorage: ipxHttpStorage({
    domains: allowedDomains,
    allowAllDomains: !allowedDomains,
  }),
});

const MODIFIER_SEP = /[&,]/g;
const MODIFIER_VAL_SEP = /[:=_]/;

export default defineHandler(async (event) => {
  // Parse URL: /ipx/modifiers/image/path
  const pathname = event.url.pathname;
  const pathSegments = pathname.split("/").filter(Boolean);

  // Remove 'ipx' prefix if present
  if (pathSegments[0] === "ipx") {
    pathSegments.shift();
  }

  const [modifiersString = "", ...idSegments] = pathSegments;
  const id = decodeURIComponent(idSegments.join("/"));

  if (!modifiersString) {
    throw new Error(`Modifiers are missing: ${id}`);
  }

  if (!id || id === "/") {
    throw new Error(`Resource id is missing: ${pathname}`);
  }

  // Parse modifiers
  const modifiers: Record<string, string> = {};
  if (modifiersString !== "_") {
    for (const p of modifiersString.split(MODIFIER_SEP)) {
      const [key, ...values] = p.split(MODIFIER_VAL_SEP);
      if (key) {
        modifiers[key] = values.map((v) => decodeURIComponent(v)).join("_");
      }
    }
  }

  // Check cache first
  const cacheKey = getCacheKey(id, modifiers);
  const cached = await getCachedImage(cacheKey);
  if (cached) {
    // Get cached metadata
    const meta = await getCachedMetadata(cacheKey);

    // Set headers
    event.res.headers.set("content-security-policy", "default-src 'none'");
    event.res.headers.set("x-ipx-cache", "HIT");

    // Set cache headers for browser caching
    const maxAge = Number(process.env.IPX_BROWSER_CACHE_MAX_AGE) || 31536000; // 1 year default
    event.res.headers.set(
      "cache-control",
      `max-age=${maxAge}, public, immutable`,
    );

    const etag = getEtag(cached);
    event.res.headers.set("etag", etag);

    const ifNoneMatch = event.req.headers.get("if-none-match");
    if (ifNoneMatch === etag) {
      event.res.status = 304;
      return;
    }

    const mimeType = meta?.format
      ? `image/${meta.format}`
      : "application/octet-stream";
    event.res.headers.set("content-type", mimeType);

    return cached;
  }

  // Cache miss - process image
  const img = ipx(id, modifiers);
  const sourceMeta = await img.getSourceMeta();

  // Set security headers
  event.res.headers.set("content-security-policy", "default-src 'none'");
  event.res.headers.set("x-ipx-cache", "MISS");

  // Handle caching with Last-Modified
  if (sourceMeta.mtime) {
    const mtime = new Date(sourceMeta.mtime);
    event.res.headers.set("last-modified", mtime.toUTCString());

    const ifModifiedSince = event.req.headers.get("if-modified-since");
    if (ifModifiedSince && new Date(ifModifiedSince) >= mtime) {
      event.res.status = 304;
      return;
    }
  }

  // Process the image
  const { data, format } = await img.process();

  // Cache the processed image
  await setCachedImage(cacheKey, data as Buffer, format);

  // Set cache headers for browser caching
  const maxAge = Number(process.env.IPX_BROWSER_CACHE_MAX_AGE) || 31536000; // 1 year default
  event.res.headers.set(
    "cache-control",
    `max-age=${maxAge}, public, immutable`,
  );

  // Set ETag
  const etag = getEtag(data);
  event.res.headers.set("etag", etag);

  // Check ETag
  const ifNoneMatch = event.req.headers.get("if-none-match");
  if (ifNoneMatch === etag) {
    event.res.status = 304;
    return;
  }

  // Set content type
  const mimeType = format ? `image/${format}` : "application/octet-stream";
  event.res.headers.set("content-type", mimeType);

  return data;
});
