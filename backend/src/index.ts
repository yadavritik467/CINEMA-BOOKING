import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { dbConnection, dbDisconnect } from './db/db.js'
import { connectRedis, disconnectRedis } from './db/redis.js'
import { errorHandler } from './middleware/error.js'
import { apiRateLimit, authRateLimit } from './middleware/rateLimit.js'
import authRoutes from './routes/auth.js'
import bookingRoutes from './routes/bookings.js'
import movieRoutes from './routes/movies.js'
import screenRoutes from './routes/screens.js'
import logger from './utils/logger.js'
import { sendResponse } from './utils/sendResponse.js'
import { PORT } from './config/environment.js'

const app = express()

const port = Number(PORT) || 4500
app.use(
  cors({
    origin: ['http://localhost:5174', 'http://127.0.0.1:5174'],
    credentials: true,
  })
)

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))
app.use(cookieParser())

app.use('/api', apiRateLimit)
app.use('/api/v1/login', authRateLimit)

app.get('/', (_req, res) => {
  return sendResponse(res, 'API is running', 200, {
    service: 'cinema-booking',
  })
})

app.use('/api/v1', authRoutes)
app.use('/api/v1/screens', screenRoutes)
app.use('/api/v1/movies', movieRoutes)
app.use('/api/v1/bookings', bookingRoutes)
app.use(errorHandler)

const start = async () => {
  try {
    await dbConnection()
  } catch {
    logger.error('Database unavailable after retries, exiting')
    process.exit(1)
  }

  try {
    await connectRedis()
  } catch (error) {
    logger.error(
      `Redis unavailable: ${error instanceof Error ? error.message : error}`
    )
  }

  const server = app.listen(port, () => {
    logger.info(`server is running on  ${port}`)
  })

  const shutdown = (signal: string) => {
    logger.info(`${signal} received, shutting down`)

    server.close(async (error) => {
      if (error) {
        logger.error(`HTTP server close failed: ${error.message}`)
        process.exit(1)
      }

      try {
        await dbDisconnect()
        await disconnectRedis()
        logger.info('Database and Redis disconnected')
        process.exit(0)
      } catch (disconnectError) {
        logger.error(
          `Disconnect failed: ${
            disconnectError instanceof Error
              ? disconnectError.message
              : disconnectError
          }`
        )
        process.exit(1)
      }
    })

    setTimeout(() => {
      logger.error('Forced shutdown after timeout')
      process.exit(1)
    }, 10_000).unref()
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

start()
