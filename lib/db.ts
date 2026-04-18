import postgres from 'postgres'

const globalForPostgres = globalThis as unknown as { sql: postgres.Sql }

const sql =
  globalForPostgres.sql ??
  postgres(process.env.DATABASE_URL!, {
    ssl: 'require',
    max: 5,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPostgres.sql = sql
}

export default sql
