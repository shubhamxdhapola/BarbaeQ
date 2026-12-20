import { Service } from '../models/Service.js';
import { Shop } from '../models/Shop.js';
import { ShopStatus } from '../utils/constants.js';
import mongoose from 'mongoose';
import { CACHE_KEYS, getCache, setCache, getCacheVersion, bumpCacheVersion } from '../utils/cache.js';

export const addService = async (shopId, ownerId, data) => {
  const shop = await Shop.findOne({ _id: shopId, ownerId });
  if (!shop) {
    const error = new Error('Shop not found or unauthorized');
    error.statusCode = 404;
    throw error;
  }

  if (shop.status !== ShopStatus.APPROVED) {
    const error = new Error('Your shop must be approved by an admin before you can add services');
    error.statusCode = 400;
    throw error;
  }

  if (shop.isActive === false) {
    const error = new Error('Your shop has been deactivated by Admin. Operations are disabled.');
    error.statusCode = 403;
    throw error;
  }

  const service = await Service.create({
    ...data,
    shopId
  });

  await bumpCacheVersion(CACHE_KEYS.shopServicesVer(shopId.toString()));

  return service;
};

export const getShopServices = async (shopId, options = {}) => {
  if (!mongoose.Types.ObjectId.isValid(shopId)) {
    const error = new Error('Invalid shop ID');
    error.statusCode = 400;
    throw error;
  }

  const page = options.page ? parseInt(options.page, 10) : null;
  const limit = options.limit !== undefined ? (options.limit === 'all' ? null : parseInt(options.limit, 10) || 10) : (options.page ? 10 : null);
  const activeFlag = Boolean(options.activeOnly);

  const ver = await getCacheVersion(CACHE_KEYS.shopServicesVer(shopId));
  const cacheKey = `cache:shop:${shopId}:services:v${ver}:active=${activeFlag}:page=${page || 'all'}:limit=${limit ?? 'all'}`;
  const cached = await getCache(cacheKey);
  if (cached) return cached;

  const query = { shopId };
  if (options.activeOnly) {
    query.isActive = true;
  }

  if (page && limit) {
    const skip = (page - 1) * limit;
    const [services, total] = await Promise.all([
      Service.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Service.countDocuments(query)
    ]);

    const result = {
      services,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
    await setCache(cacheKey, result, 300);
    return result;
  }

  const services = await Service.find(query).sort({ createdAt: -1 });
  const result = {
    services,
    pagination: {
      total: services.length,
      page: 1,
      limit: services.length,
      totalPages: 1
    }
  };
  await setCache(cacheKey, result, 300);
  return result;
};

export const updateService = async (serviceId, ownerId, data) => {
  const service = await Service.findById(serviceId).populate('shopId');
  if (!service) {
    const error = new Error('Service not found');
    error.statusCode = 404;
    throw error;
  }

  if (service.shopId.ownerId.toString() !== ownerId.toString()) {
    const error = new Error('Unauthorized to update this service');
    error.statusCode = 403;
    throw error;
  }

  if (service.shopId.isActive === false) {
    const error = new Error('Your shop has been deactivated by Admin. Operations are disabled.');
    error.statusCode = 403;
    throw error;
  }

  Object.assign(service, data);
  await service.save();

  await bumpCacheVersion(CACHE_KEYS.shopServicesVer(service.shopId._id.toString()));

  return service;
};

export const deleteService = async (serviceId, ownerId) => {
  const service = await Service.findById(serviceId).populate('shopId');
  if (!service) {
    const error = new Error('Service not found');
    error.statusCode = 404;
    throw error;
  }

  if (service.shopId.ownerId.toString() !== ownerId.toString()) {
    const error = new Error('Unauthorized to delete this service');
    error.statusCode = 403;
    throw error;
  }

  if (service.shopId.isActive === false) {
    const error = new Error('Your shop has been deactivated by Admin. Operations are disabled.');
    error.statusCode = 403;
    throw error;
  }

  await Service.deleteOne({ _id: serviceId });
  await bumpCacheVersion(CACHE_KEYS.shopServicesVer(service.shopId._id.toString()));
  return { message: 'Service deleted successfully' };
};
