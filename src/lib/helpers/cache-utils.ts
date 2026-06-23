/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================
// 1. SIMPLE CACHE UTILITY
// ============================================

const cache = new Map<string, { data: any; expires: number }>();

export function generateCacheKey(
  prefix: string,
  params: Record<string, any>,
): string {
  const sortedKeys = Object.keys(params).sort();
  const keyParts = sortedKeys
    .filter((key) => params[key] !== undefined && params[key] !== null)
    .map((key) => `${key}:${params[key]}`);
  return `${prefix}:${keyParts.join(":")}`;
}

export async function withCache<T>(
  cacheKey: string,
  ttlSeconds: number,
  queryFn: () => Promise<T>,
): Promise<T> {
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    console.log("✅ Cache hit:", cacheKey);
    return cached.data as T;
  }

  console.log("❌ Cache miss:", cacheKey);
  const result = await queryFn();

  cache.set(cacheKey, {
    data: result,
    expires: Date.now() + ttlSeconds * 1000,
  });

  return result;
}

// Invalidate all cache entries for a specific restaurant
export function invalidateRestaurantCache(restaurantId: string) {
  const keysToDelete: string[] = [];

  for (const [key] of cache.entries()) {
    if (key.includes(`restaurantId:${restaurantId}`)) {
      keysToDelete.push(key);
    }
  }

  keysToDelete.forEach((key) => cache.delete(key));
  console.log(
    `🗑️ Invalidated ${keysToDelete.length} cache entries for restaurant ${restaurantId}`,
  );
}
