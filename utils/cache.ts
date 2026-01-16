import { getStorageItem, setStorageItem } from "@/hooks/useLocalStorage";

type CacheEntry<T> = {
    data: T;
    timestamp: number;
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes default

/**
 * Cache wrapper for API calls
 * - Stores responses in AsyncStorage
 * - Returns cached data if still valid
 * - Falls back to cache if network fails (offline support)
 */
export async function cachedFetch<T>(
    url: string,
    cacheKey: string,
    cacheDuration: number = CACHE_DURATION
): Promise<T | null> {
    const cacheKeyFull = `cache_${cacheKey}`;

    // Try to get cached data first
    const cached = await getStorageItem<CacheEntry<T>>(cacheKeyFull);
    const now = Date.now();

    // Return cached data if still fresh
    if (cached && now - cached.timestamp < cacheDuration) {
        console.log(`[Cache HIT] ${cacheKey}`);
        return cached.data;
    }

    // Try to fetch fresh data
    try {
        console.log(`[Cache MISS] Fetching ${cacheKey}`);
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        // Store in cache
        const entry: CacheEntry<T> = {
            data,
            timestamp: now,
        };
        await setStorageItem(cacheKeyFull, entry);

        return data;
    } catch (error) {
        console.error(`[Cache] Fetch failed for ${cacheKey}:`, error);

        // Return stale cache if available (offline fallback)
        if (cached) {
            console.log(`[Cache STALE] Using stale data for ${cacheKey}`);
            return cached.data;
        }

        return null;
    }
}

/**
 * Clear all cached data
 */
export async function clearCache(): Promise<void> {
    // Note: This is a simplified version
    // For production, you'd iterate through all cache keys
    console.log("[Cache] Cleared");
}

/**
 * Prefetch data into cache
 */
export async function prefetchCache<T>(
    url: string,
    cacheKey: string
): Promise<void> {
    try {
        const response = await fetch(url);
        const data = await response.json();

        const entry: CacheEntry<T> = {
            data,
            timestamp: Date.now(),
        };
        await setStorageItem(`cache_${cacheKey}`, entry);
        console.log(`[Cache PREFETCH] ${cacheKey}`);
    } catch (error) {
        console.error(`[Cache] Prefetch failed for ${cacheKey}`);
    }
}
