import { loadEnv } from 'vite'
import { api, destroyDatabase, mailHealthyStatus, unlockDatabase } from './helpers'
import waitOn from 'wait-on'
import pg from 'pg'

async function setupDatabase() {
  const TEST_DB_NAME = 'candelar_test'
  const env = loadEnv('', process.cwd(), '')

  const client = new pg.Client({
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: 'postgres',
  })

  await client.connect()

  const { rows } = await client.query<{ exists: boolean }>(
    `SELECT 1 as exists FROM pg_database WHERE datname = $1`,
    [TEST_DB_NAME],
  )

  if (rows.length === 0) {
    await client.query(`CREATE DATABASE "${TEST_DB_NAME}"`)
  }

  await client.end()
}

async function waitForAllServices() {
  await waitOn({
    resources: [api('/v1/status', true), mailHealthyStatus()],
    timeout: 60_000,
    interval: 500,
    validateStatus: status => status === 200 || status === 401,
  })
}

export async function setup() {
  await setupDatabase()
  await waitForAllServices()
}

export async function teardown() {
  try {
    await unlockDatabase()
  } finally {
    await destroyDatabase()
  }
}
