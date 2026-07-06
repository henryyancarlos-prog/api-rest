import {PrismaPg} from '@prisma/adapter-pg'
import {PrismaClient} from '@prisma/client'
import pg from 'pg'

const pool = new pg.Pool({
connectionString: process.env.DATABASE_URL
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({adapter: adapter})

//console.log('Modelos disponibles en prisma:', Object.keys(prisma).filter(k => !k.startsWith('_') && !k.startsWith('$')))

export default prisma