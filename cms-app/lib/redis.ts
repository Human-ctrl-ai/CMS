import { Redis } from '@upstash/redis';

// 1. Read Upstash REST credentials from .env.local
const redisUrl = process.env.UPSTASH_REDIS_REST_URL!;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN!;

// 2. Instantiate and export the reusable Redis client
export const redis = new Redis({
  url: redisUrl,
  token: redisToken,
});