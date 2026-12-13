import { Sequelize } from 'sequelize'
import {
  DATABASE_URL,
  DB_HOST,
  DB_NAME,
  DB_PASSWORD,
  DB_PORT,
  DB_USER,
  IS_PROD,
} from '../config/environment.js'

const commonOptions = {
  dialect: 'postgres' as const,
  logging: false,
  define: {
    underscored: false,
  },
}

export const sequelize = DATABASE_URL
  ? new Sequelize(DATABASE_URL, commonOptions)
  : new Sequelize(DB_NAME || 'api_testing_web', DB_USER || 'postgres', DB_PASSWORD || 'postgres', {
      ...commonOptions,
      host: DB_HOST || 'localhost',
      port: DB_PORT,
    })

export const isProd = IS_PROD
