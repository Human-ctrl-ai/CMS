import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = createClient({
  url: redisUrl,
});

redis.on('error', (err) => console.error('Redis Core Client Error:', err));

// Establish TCP connection if client is disconnected
if (!redis.isOpen) {
  redis.connect();
}