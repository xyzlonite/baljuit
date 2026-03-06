import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

// During `next build`, DATABASE_URL may not be set in CI environments.
// Use a placeholder URL to allow module initialization without throwing.
// Actual queries will use the runtime DATABASE_URL from the environment.
// `||` handles empty string (from unset CI secrets) as well as undefined
const connectionString =
  process.env.DATABASE_URL || 'postgresql://build:placeholder@localhost:5432/db'

const sql = neon(connectionString)
export const db = drizzle(sql, { schema })
export type DB = typeof db
