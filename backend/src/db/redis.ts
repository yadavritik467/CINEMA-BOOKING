import { createClient } from 'redis'
import { REDIS_URL } from '../config/environment.js'
import logger from '../utils/logger.js'

export const redis = createClient({ url: REDIS_URL })

redis.on('error', (error) => {
  logger.error(`Redis error: ${error instanceof Error ? error.message : error}`)
})

export const connectRedis = async () => {
  if (!redis.isOpen) {
    await redis.connect()
    logger.info('🚀 Redis connected successfully')
  }
}

export const disconnectRedis = async () => {
  if (redis.isOpen) {
    await redis.quit()
    logger.info('Redis disconnected')
  }
}
