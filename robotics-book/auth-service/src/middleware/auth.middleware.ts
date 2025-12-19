import { HonoRequest } from 'hono';
import { verifyToken, JWTPayload } from '../lib/jwt.js';

export async function extractBearerToken(req: HonoRequest): Promise<string | null> {
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
}

export async function verifyAuthToken(token: string): Promise<JWTPayload> {
  try {
    const payload = await verifyToken(token);
    return payload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

export async function requireAuth(req: HonoRequest): Promise<JWTPayload> {
  const token = await extractBearerToken(req);

  if (!token) {
    throw new Error('No authorization token provided');
  }

  return verifyAuthToken(token);
}
