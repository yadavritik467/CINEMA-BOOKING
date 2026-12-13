import bcrypt from 'bcryptjs'
import { sequelize } from './sequelize.js'
import { User } from '../models/index.js'

const DEMO_PASSWORD = 'Password@123'
const DEMO_USER_COUNT = 10

const demoNames = [
  'Aarav Sharma',
  'Vivaan Patel',
  'Aditya Verma',
  'Ishaan Gupta',
  'Kabir Singh',
  'Ananya Nair',
  'Diya Mehta',
  'Saanvi Joshi',
  'Myra Reddy',
  'Aadhya Kapoor',
]

async function main() {
  await sequelize.authenticate()
  await sequelize.sync()

  const password = await bcrypt.hash(DEMO_PASSWORD, 10)

  await User.findOrCreate({
    where: { email: 'admin@example.com' },
    defaults: {
      name: 'Admin User',
      email: 'admin@example.com',
      phone: '9999999990',
      password,
      role: 'admin',
    },
  })

  for (let index = 0; index < DEMO_USER_COUNT; index++) {
    const number = index + 1
    const name = demoNames[index] ?? `Demo User ${number}`
    const email = `demo${number}@example.com`

    await User.findOrCreate({
      where: { email },
      defaults: {
        name,
        email,
        phone: `90000000${String(number).padStart(2, '0')}`,
        password,
        role: 'user',
      },
    })
  }

  console.log(
    `Seed completed. admin@example.com + ${DEMO_USER_COUNT} demo users created. password=${DEMO_PASSWORD}`
  )
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await sequelize.close()
  })
