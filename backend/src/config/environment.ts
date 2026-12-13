import { configDotenv } from 'dotenv'

configDotenv({ path: './.env' })

export const JWT_SECRET = (process.env.JWT_SECRET as string) || 'dev_secret_change_me'
export const PORT = process.env.PORT as string
//   frontedn envrionment
export const FRONT_URL = process.env.FRONT_URL as string

//  db environment
export const DB_HOST = process.env.DB_HOST as string
export const DB_PORT = Number(process.env.DB_PORT) || 5432
export const DB_USER = process.env.DB_USER as string
export const DB_PASSWORD = process.env.DB_PASSWORD as string
export const DB_NAME = process.env.DB_NAME as string
export const DATABASE_URL = process.env.DATABASE_URL as string

// redis environment
export const REDIS_URL = (process.env.REDIS_URL as string) || 'redis://localhost:6379'

export const IS_PROD = process.env.NODE_ENV === 'PROD'
