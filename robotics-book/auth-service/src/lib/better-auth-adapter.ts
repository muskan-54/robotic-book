import { query } from './db.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * PostgreSQL Database Adapter for Better-Auth
 *
 * This adapter implements the Database interface from better-auth,
 * allowing seamless integration with your existing PostgreSQL setup.
 */

export interface CreateUserInput {
  id?: string;
  email: string;
  emailVerified?: boolean;
  name?: string;
  image?: string;
  password?: string;
  twoFactorEnabled?: boolean;
}

export interface CreateSessionInput {
  id?: string;
  userId: string;
  token: string;
  expiresAt: Date | string;
  ipAddress?: string;
  userAgent?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  emailVerified?: boolean;
  image?: string;
  twoFactorEnabled?: boolean;
}

export const postgresAdapter: any = {
  async createUser(data: CreateUserInput) {
    const userId = data.id || uuidv4();
    const now = new Date().toISOString();

    const result = await query(
      `INSERT INTO users (
        id, email, email_verified, name, image, password_hash, two_factor_enabled, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, email, email_verified, name, image, two_factor_enabled, created_at, updated_at`,
      [
        userId,
        data.email,
        data.emailVerified || false,
        data.name || null,
        data.image || null,
        data.password || null,
        data.twoFactorEnabled || false,
        now,
        now,
      ]
    );

    if (result.rows.length === 0) {
      throw new Error('Failed to create user');
    }

    return {
      id: result.rows[0].id,
      email: result.rows[0].email,
      emailVerified: result.rows[0].email_verified,
      name: result.rows[0].name,
      image: result.rows[0].image,
      twoFactorEnabled: result.rows[0].two_factor_enabled,
      createdAt: result.rows[0].created_at,
      updatedAt: result.rows[0].updated_at,
    };
  },

  async getUser(userId: string) {
    const result = await query('SELECT * FROM users WHERE id = $1', [userId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      emailVerified: row.email_verified,
      name: row.name,
      image: row.image,
      twoFactorEnabled: row.two_factor_enabled,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async getUserByEmail(email: string) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      emailVerified: row.email_verified,
      name: row.name,
      image: row.image,
      twoFactorEnabled: row.two_factor_enabled,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async updateUser(userId: string, data: UpdateUserInput) {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      params.push(data.name);
    }

    if (data.email !== undefined) {
      updates.push(`email = $${paramIndex++}`);
      params.push(data.email.toLowerCase());
    }

    if (data.emailVerified !== undefined) {
      updates.push(`email_verified = $${paramIndex++}`);
      params.push(data.emailVerified);
    }

    if (data.image !== undefined) {
      updates.push(`image = $${paramIndex++}`);
      params.push(data.image);
    }

    if (data.twoFactorEnabled !== undefined) {
      updates.push(`two_factor_enabled = $${paramIndex++}`);
      params.push(data.twoFactorEnabled);
    }

    if (updates.length === 0) {
      // Return current user if no updates
      return this.getUser(userId);
    }

    updates.push(`updated_at = NOW()`);
    params.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      emailVerified: row.email_verified,
      name: row.name,
      image: row.image,
      twoFactorEnabled: row.two_factor_enabled,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async deleteUser(userId: string) {
    await query('DELETE FROM users WHERE id = $1', [userId]);
  },

  async createSession(data: CreateSessionInput) {
    const sessionId = data.id || uuidv4();
    const now = new Date().toISOString();
    const expiresAt = typeof data.expiresAt === 'string' ? data.expiresAt : data.expiresAt.toISOString();

    const result = await query(
      `INSERT INTO sessions (
        id, user_id, token, expires_at, ip_address, user_agent, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, user_id, token, expires_at, ip_address, user_agent, created_at`,
      [
        sessionId,
        data.userId,
        data.token,
        expiresAt,
        data.ipAddress || null,
        data.userAgent || null,
        now,
      ]
    );

    if (result.rows.length === 0) {
      throw new Error('Failed to create session');
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      expiresAt: row.expires_at,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at,
    };
  },

  async getSession(sessionId: string) {
    const result = await query(
      `SELECT * FROM sessions
       WHERE id = $1 AND expires_at > NOW()`,
      [sessionId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      expiresAt: row.expires_at,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at,
    };
  },

  async getSessionByToken(token: string) {
    const result = await query(
      `SELECT * FROM sessions
       WHERE token = $1 AND expires_at > NOW()`,
      [token]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      expiresAt: row.expires_at,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at,
    };
  },

  async updateSession(
    sessionId: string,
    data: { expiresAt?: Date; ipAddress?: string; userAgent?: string }
  ) {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.expiresAt) {
      updates.push(`expires_at = $${paramIndex++}`);
      params.push(data.expiresAt);
    }

    if (data.ipAddress !== undefined) {
      updates.push(`ip_address = $${paramIndex++}`);
      params.push(data.ipAddress);
    }

    if (data.userAgent !== undefined) {
      updates.push(`user_agent = $${paramIndex++}`);
      params.push(data.userAgent);
    }

    if (updates.length === 0) {
      return this.getSession(sessionId);
    }

    params.push(sessionId);

    const result = await query(
      `UPDATE sessions SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      throw new Error('Session not found');
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      expiresAt: row.expires_at,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at,
    };
  },

  async deleteSession(sessionId: string) {
    await query('DELETE FROM sessions WHERE id = $1', [sessionId]);
  },

  async deleteSessionByToken(token: string) {
    await query('DELETE FROM sessions WHERE token = $1', [token]);
  },

  // Additional helper methods for better-auth plugins

  async createVerification(data: {
    identifier: string;
    value: string;
    expiresAt: Date | string;
  }) {
    const expiresAt = typeof data.expiresAt === 'string' ? data.expiresAt : data.expiresAt.toISOString();
    const result = await query(
      `INSERT INTO verifications (identifier, value, expires_at, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, identifier, value, expires_at, created_at`,
      [data.identifier, data.value, expiresAt]
    );

    return result.rows[0];
  },

  async getVerification(identifier: string, value: string) {
    const result = await query(
      `SELECT * FROM verifications
       WHERE identifier = $1 AND value = $2 AND expires_at > NOW()`,
      [identifier, value]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  async deleteVerification(identifier: string, value: string) {
    await query(
      'DELETE FROM verifications WHERE identifier = $1 AND value = $2',
      [identifier, value]
    );
  },

  // OAuth Account Linking
  async createAccount(data: {
    userId: string;
    provider: string;
    providerAccountId: string;
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: Date | string | null;
  }) {
    const expiresAt = data.expiresAt
      ? (typeof data.expiresAt === 'string' ? data.expiresAt : data.expiresAt.toISOString())
      : null;

    const result = await query(
      `INSERT INTO accounts (
        user_id, provider, provider_account_id, access_token, refresh_token, expires_at, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING user_id, provider, provider_account_id, created_at`,
      [
        data.userId,
        data.provider,
        data.providerAccountId,
        data.accessToken || null,
        data.refreshToken || null,
        expiresAt,
      ]
    );

    return result.rows[0];
  },

  async getAccount(provider: string, providerAccountId: string) {
    const result = await query(
      `SELECT * FROM accounts
       WHERE provider = $1 AND provider_account_id = $2`,
      [provider, providerAccountId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  async deleteAccount(provider: string, providerAccountId: string) {
    await query(
      'DELETE FROM accounts WHERE provider = $1 AND provider_account_id = $2',
      [provider, providerAccountId]
    );
  },
};

export default postgresAdapter;
