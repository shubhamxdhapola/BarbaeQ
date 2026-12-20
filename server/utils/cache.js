import { redisConnection } from '../config/redis.js';

const isReady = () => redisConnection && redisConnection.status === 'ready';

export const getCache = async (key) => {
  if (!isReady()) return null;
  try {
    const data = await redisConnection.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.warn(`Redis GET failed for "${key}":`, error.message);
    return null;
  }
};

export const setCache = async (key, data, ttl = 120) => {
  if (!isReady()) return;
  try {
    await redisConnection.set(key, JSON.stringify(data), 'EX', ttl);
  } catch (error) {
    console.warn(`Redis SET failed for "${key}":`, error.message);
  }
};

export const deleteCache = async (keys) => {
  if (!isReady()) return;
  const list = (Array.isArray(keys) ? keys : [keys]).filter(Boolean);
  if (list.length === 0) return;
  try {
    await redisConnection.del(...list);
  } catch (error) {
    console.warn('Redis DEL failed:', error.message);
  }
};

/**
 * Reads a monotonically increasing version token for a cache namespace so all
 * filtered/paginated cache entries under that namespace can be invalidated in O(1).
 */
export const getCacheVersion = async (versionKey) => {
  if (!isReady()) return '1';
  try {
    const v = await redisConnection.get(versionKey);
    return v || '1';
  } catch (error) {
    console.warn(`Redis version GET failed for "${versionKey}":`, error.message);
    return '1';
  }
};

export const bumpCacheVersion = async (versionKeys) => {
  if (!isReady()) return;
  const list = (Array.isArray(versionKeys) ? versionKeys : [versionKeys]).filter(Boolean);
  if (list.length === 0) return;
  try {
    await Promise.all(list.map((key) => redisConnection.incr(key)));
  } catch (error) {
    console.warn('Redis version INCR failed:', error.message);
  }
};

export const CACHE_KEYS = {
  approvedShopsVer: 'cache:shops:approved:ver',
  shopDetail: (shopId) => `cache:shop:${shopId}`,
  shopServicesVer: (shopId) => `cache:shop:${shopId}:services:ver`,
  shopBarbersVer: (shopId) => `cache:shop:${shopId}:barbers:ver`,
  shopReviewsVer: (shopId) => `cache:shop:${shopId}:reviews:ver`,
  barberReviewsVer: 'cache:barber:reviews:ver',
  shopAppointmentsVer: (shopId) => `cache:shop:${shopId}:appointments:ver`,
};

export const invalidateShopCaches = async (shopId, { includeBarbers = false, includeServices = false } = {}) => {
  const id = shopId?.toString();
  await Promise.all([
    bumpCacheVersion([
      CACHE_KEYS.approvedShopsVer,
      includeBarbers && id ? CACHE_KEYS.shopBarbersVer(id) : null,
      includeServices && id ? CACHE_KEYS.shopServicesVer(id) : null,
    ]),
    id ? deleteCache(CACHE_KEYS.shopDetail(id)) : Promise.resolve(),
  ]);
};
