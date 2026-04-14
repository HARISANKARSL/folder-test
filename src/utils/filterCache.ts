/**
 * Filter Cache Utility
 * Centralized management of filter data caching using sessionStorage
 * Cache is automatically cleared when browser session ends
 */

// Prefix for all filter cache keys
const FILTER_CACHE_PREFIX = 'filter_';

/**
 * Get cache key for a specific filter type and context
 * @param type - Filter type (districts, villages, castes, gotras)
 * @param contextId - Context identifier (e.g., master_id, purohit_id)
 */
export const getCacheKey = (type: string, contextId?: string): string => {
  if (contextId) {
    return `${FILTER_CACHE_PREFIX}${type}_${contextId}`;
  }
  return `${FILTER_CACHE_PREFIX}${type}`;
};

/**
 * Get data from filter cache
 * @param key - Cache key
 * @returns Cached data or null if not found
 */
export const getFromCache = <T>(key: string): T | null => {
  try {
    const cached = sessionStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Filter cache read error:', error);
    return null;
  }
};

/**
 * Store data in filter cache
 * @param key - Cache key
 * @param data - Data to cache
 */
export const setToCache = <T>(key: string, data: T): void => {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Filter cache write error:', error);
  }
};

/**
 * Remove a specific item from filter cache
 * @param key - Cache key to remove
 */
export const removeFromCache = (key: string): void => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error('Filter cache remove error:', error);
  }
};

/**
 * Clear ALL filter cache data
 * Called on user logout to remove all cached filter data
 */
export const clearAllFilterCache = (): void => {
  try {
    // Get all sessionStorage keys
    const keysToRemove: string[] = [];

    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(FILTER_CACHE_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    // Remove all filter cache keys
    keysToRemove.forEach(key => {
      sessionStorage.removeItem(key);
    });

    console.log(`Filter cache cleared: ${keysToRemove.length} items removed`);
  } catch (error) {
    console.error('Failed to clear filter cache:', error);
  }
};

/**
 * Check if filter cache exists for a given context
 * @param type - Filter type
 * @param contextId - Context identifier
 * @returns true if cache exists
 */
export const hasCacheFor = (type: string, contextId?: string): boolean => {
  const key = getCacheKey(type, contextId);
  return sessionStorage.getItem(key) !== null;
};

/**
 * Clear filter cache for a specific context (e.g., when leaving a page)
 * Removes all filter types (districts, villages, castes, gotras) for the given context
 * @param contextId - Context identifier (e.g., masterId, 'books', 'advsearch')
 */
export const clearCacheForContext = (contextId: string): void => {
  try {
    const filterTypes = ['districts', 'villages', 'castes', 'gotras'];
    filterTypes.forEach(type => {
      const key = getCacheKey(type, contextId);
      sessionStorage.removeItem(key);
    });
    console.log(`Filter cache cleared for context: ${contextId}`);
  } catch (error) {
    console.error('Failed to clear filter cache for context:', error);
  }
};

export default {
  getCacheKey,
  getFromCache,
  setToCache,
  removeFromCache,
  clearAllFilterCache,
  hasCacheFor,
  clearCacheForContext
};
