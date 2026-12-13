import {
  DataTypes,
  Model,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from 'sequelize'
import { sequelize } from '../db/sequelize.js'

export const USER_ROLES = ['admin', 'user'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const SCREEN_NAMES = ['A', 'B', 'C', 'D'] as const
export type ScreenName = (typeof SCREEN_NAMES)[number]

export const SEAT_PRICES: Record<ScreenName, number> = {
  A: 150,
  B: 250,
  C: 500,
  D: 1000,
}

export const SEATS_PER_ROW = 10

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<string>
  declare name: string
  declare email: string
  declare phone: string | null
  declare password: string
  declare role: CreationOptional<UserRole>
  declare tokenVersion: CreationOptional<number>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM(...USER_ROLES),
      allowNull: false,
      defaultValue: 'user',
    },
    tokenVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'Cinema_App_user' }
)

export class Screen extends Model<
  InferAttributes<Screen>,
  InferCreationAttributes<Screen>
> {
  declare id: CreationOptional<number>
  declare name: ScreenName
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  declare seats?: NonAttribute<Seat[]>
  declare movies?: NonAttribute<Movie[]>
}

Screen.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: {
      type: DataTypes.ENUM(...SCREEN_NAMES),
      allowNull: false,
      unique: true,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'Cinema_App_screen' }
)

export class Seat extends Model<InferAttributes<Seat>, InferCreationAttributes<Seat>> {
  declare id: CreationOptional<number>
  declare screenId: ForeignKey<Screen['id']>
  declare row: ScreenName
  declare number: number
  declare price: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  declare screen?: NonAttribute<Screen>
}

Seat.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    screenId: { type: DataTypes.INTEGER, allowNull: false },
    row: { type: DataTypes.ENUM(...SCREEN_NAMES), allowNull: false },
    number: { type: DataTypes.INTEGER, allowNull: false },
    price: { type: DataTypes.INTEGER, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'Cinema_App_seat',
    indexes: [{ unique: true, fields: ['screenId', 'row', 'number'] }],
  }
)

export class Movie extends Model<
  InferAttributes<Movie>,
  InferCreationAttributes<Movie>
> {
  declare id: CreationOptional<number>
  declare screenId: ForeignKey<Screen['id']>
  declare title: string
  declare description: string
  declare image: string
  declare duration: number
  declare showTime: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  declare screen?: NonAttribute<Screen>
}

Movie.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    screenId: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    image: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    showTime: { type: DataTypes.STRING, allowNull: false, defaultValue: '' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'Cinema_App_movie' }
)

export class Booking extends Model<
  InferAttributes<Booking>,
  InferCreationAttributes<Booking>
> {
  declare id: CreationOptional<number>
  declare movieId: ForeignKey<Movie['id']>
  declare seatId: ForeignKey<Seat['id']>
  declare amount: number
  declare createdAt: CreationOptional<Date>

  declare movie?: NonAttribute<Movie>
  declare seat?: NonAttribute<Seat>
}

Booking.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    movieId: { type: DataTypes.INTEGER, allowNull: false },
    seatId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    createdAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'Cinema_App_booking',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['movieId', 'seatId'] }],
  }
)

Screen.hasMany(Seat, { foreignKey: 'screenId', as: 'seats', onDelete: 'CASCADE' })
Seat.belongsTo(Screen, { foreignKey: 'screenId', as: 'screen' })

Screen.hasMany(Movie, { foreignKey: 'screenId', as: 'movies', onDelete: 'CASCADE' })
Movie.belongsTo(Screen, { foreignKey: 'screenId', as: 'screen' })

Movie.hasMany(Booking, { foreignKey: 'movieId', as: 'bookings', onDelete: 'CASCADE' })
Booking.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie' })

Seat.hasMany(Booking, { foreignKey: 'seatId', as: 'bookings', onDelete: 'CASCADE' })
Booking.belongsTo(Seat, { foreignKey: 'seatId', as: 'seat' })

export const models = { User, Screen, Seat, Movie, Booking }

export default models
