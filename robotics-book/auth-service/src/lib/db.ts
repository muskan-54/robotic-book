import pg from 'pg';

const { Pool } = pg;

let pool: any | null = null;

export function initializeDatabase(): any {
  if (pool) {
    return pool;
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  pool = new Pool({
    connectionString: databaseUrl,
    max: 20, // Maximum number of clients in the pool
    idleTimeoutMillis: 30000, // How long a client is allowed to remain idle
    connectionTimeoutMillis: 2000, // How long to wait before timing out when connecting
  });

  pool.on('error', (err: any) => {
    console.error('Unexpected error on idle client', err);
  });

  pool.on('connect', () => {
    console.log('Database pool connection established');
  });

  return pool;
}

export function getPool(): any {
  if (!pool) {
    return initializeDatabase();
  }
  return pool;
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database pool closed');
  }
}

export async function query(
  text: string,
  params?: (string | number | boolean | null)[]
): Promise<any> {
  const pool = getPool();
  return pool.query(text, params);
}

export async function getClient(): Promise<any> {
  const pool = getPool();
  return pool.connect();
}

// Health check
export async function healthCheck(): Promise<boolean> {
  try {
    const result = await query('SELECT 1');
    return result.rowCount === 1;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}
