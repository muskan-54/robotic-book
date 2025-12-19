import * as jose from 'jose';
import { v4 as uuidv4 } from 'uuid';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-secret-key-change-in-prod-with-at-least-32-chars'
);

export interface JWTPayload {
  sub: string; // user id
  email: string;
  name?: string;
  iat?: number;
  exp?: number;
}

export async function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
  const expiresIn = process.env.JWT_EXPIRES_IN || '30m';

  const token = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(SECRET);

  return token;
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  try {
    const verified = await jose.jwtVerify<JWTPayload>(token, SECRET);
    return verified.payload;
  } catch (error) {
    throw new Error(`Token verification failed: ${error}`);
  }
}

export function generateSessionId(): string {
  return uuidv4();
}

export function generateUserId(): string {
  return uuidv4();
}

// Decode token without verifying signature (useful for debugging)
export async function decodeToken(token: string): Promise<JWTPayload> {
  try {
    const decoded = jose.decodeJwt<JWTPayload>(token);
    return decoded;
  } catch (error) {
    throw new Error(`Token decode failed: ${error}`);
  }
}
