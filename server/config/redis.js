import Redis from 'ioredis';
import { env } from './env.js';

export const redisConnection = env.REDIS_URL
  ? new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
    })
  : null;

if (redisConnection) {
  redisConnection.on('connect', () => {
    console.log('Redis connected');
  });

  redisConnection.on('error', (error) => {
    console.error('Redis error:', error.message);
  });
}
