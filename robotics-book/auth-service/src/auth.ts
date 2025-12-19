import bcrypt from 'bcryptjs';
import { query } from './lib/db-sqlite.js';
import { generateToken, generateUserId } from './lib/jwt.js';
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  name?: string;
  software_level?: string;
  robotics_experience?: string;
  learning_style?: string;
  preferred_language?: string;
  created_at: Date;
  updated_at: Date;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createUser(
  email: string,
  password: string,
  name?: string
): Promise<User> {
  // Check if user already exists
  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const userId = generateUserId();
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  const result = await query(
    `INSERT INTO users (id, email, password_hash, name, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, email, name, created_at, updated_at`,
    [userId, email, passwordHash, name || null, now, now]
  );

  return result.rows[0] as User;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as User;
}

export async function getUserById(id: string): Promise<User | null> {
  const result = await query('SELECT * FROM users WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as User;
}

export async function updateUserBackground(
  userId: string,
  software_level: string,
  robotics_experience: string,
  learning_style: string,
  preferred_language: string
): Promise<User> {
  const result = await query(
    `UPDATE users
     SET software_level = $1,
         robotics_experience = $2,
         learning_style = $3,
         preferred_language = $4,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING id, email, name, software_level, robotics_experience, learning_style, preferred_language, created_at, updated_at`,
    [software_level, robotics_experience, learning_style, preferred_language, userId]
  );

  if (result.rows.length === 0) {
    throw new Error('User not found');
  }

  return result.rows[0] as User;
}

export async function createSession(userId: string): Promise<{ token: string; expiresAt: string }> {
  const sessionId = uuidv4();
  const token = await generateToken({
    sub: userId,
    email: (await getUserById(userId))?.email || '',
    name: (await getUserById(userId))?.name,
  });

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 minutes

  await query(
    `INSERT INTO sessions (id, user_id, token, expires_at, created_at)
     VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
     ON CONFLICT (token) DO UPDATE SET expires_at = $4`,
    [sessionId, userId, token, expiresAt]
  );

  return { token, expiresAt };
}

export async function validateSession(token: string): Promise<User | null> {
  const result = await query(
    `SELECT u.* FROM users u
     JOIN sessions s ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > CURRENT_TIMESTAMP`,
    [token]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as User;
}

export async function deleteSession(token: string): Promise<void> {
  await query('DELETE FROM sessions WHERE token = $1', [token]);
}

// Initialize database tables if they don't exist
export async function initializeTables(): Promise<void> {
  // Create users table
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(255),
      software_level VARCHAR(50),
      robotics_experience VARCHAR(50),
      learning_style VARCHAR(50),
      preferred_language VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create sessions table
  await query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT UNIQUE NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create indexes
  await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);`);

  console.log('Database tables initialized');
}
