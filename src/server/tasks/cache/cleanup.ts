import { defineTask } from "nitro/task";
import { clearExpiredCache } from "@/server/utils/cache";

export default defineTask({
  meta: {
    name: "cache:cleanup",
    description: "Clean up expired cached images",
  },
  async run({ payload }) {
    const maxAgeMinutes =
      payload?.maxAgeMinutes ||
      Number(process.env.IPX_CACHE_MAX_AGE_MINUTES) ||
      1440; // 24 hours default

    console.log(
      `[cache:cleanup] Starting cleanup with max age: ${maxAgeMinutes} minutes`,
    );

    const result = await clearExpiredCache(maxAgeMinutes);

    console.log(
      `[cache:cleanup] Cleared ${result.cleared} expired items, ${result.remaining} remaining`,
    );

    return {
      success: true,
      cleared: result.cleared,
      remaining: result.remaining,
      maxAgeMinutes,
    };
  },
});
