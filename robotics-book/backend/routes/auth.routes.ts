import { Express, Request, Response } from 'express';
import {
  createUser,
  getUserByEmail,
  verifyPassword,
  createSession,
  deleteSession,
  validateSession,
} from '../auth.js';
import {
  SignupSchema,
  SigninSchema,
  type Signup,
  type Signin,
} from '../schemas/user.schema.js';
import { extractBearerToken, verifyAuthToken } from '../middleware/auth.middleware.js';

export default function setupAuthRoutes(app: Express) {
  // POST /api/auth/signup - Create new account
  app.post('/api/auth/signup', async (req: Request, res: Response) => {
    try {
      const body = req.body;

      // Validate input
      const validatedData = SignupSchema.parse(body);

      // Create user
      const user = await createUser(validatedData.email, validatedData.password, validatedData.name);

      // Create session
      const { token, expiresAt } = await createSession(user.id);

      res.status(201).json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        session: {
          token,
          expiresAt,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed';

      if (message.includes('already exists')) {
        return res.status(409).json({ success: false, error: message });
      }

      if (message.includes('Invalid')) {
        return res.status(400).json({ success: false, error: message });
      }

      console.error('Signup error:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // POST /api/auth/signin - Login
  app.post('/api/auth/signin', async (req: Request, res: Response) => {
    try {
      const body = req.body;

      // Validate input
      const validatedData = SigninSchema.parse(body);

      // Get user
      const user = await getUserByEmail(validatedData.email);

      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
      }

      // Verify password
      const isPasswordValid = await verifyPassword(validatedData.password, user.password_hash);

      if (!isPasswordValid) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
      }

      // Create session
      const { token, expiresAt } = await createSession(user.id);

      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          software_level: user.software_level,
          robotics_experience: user.robotics_experience,
          learning_style: user.learning_style,
          preferred_language: user.preferred_language,
        },
        session: {
          token,
          expiresAt,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signin failed';

      if (message.includes('Invalid')) {
        return res.status(400).json({ success: false, error: message });
      }

      console.error('Signin error:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // POST /api/auth/signout - Logout
  app.post('/api/auth/signout', async (req: Request, res: Response) => {
    try {
      const token = await extractBearerToken(req);

      if (!token) {
        return res.status(401).json({ success: false, error: 'No authorization token' });
      }

      // Verify token is valid
      await verifyAuthToken(token);

      // Delete session
      await deleteSession(token);

      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      console.error('Signout error:', error);
      res.status(500).json({ success: false, error: 'Failed to logout' });
    }
  });

  // GET /api/auth/verify - Verify token
  app.get('/api/auth/verify', async (req: Request, res: Response) => {
    try {
      const token = await extractBearerToken(req);

      if (!token) {
        return res.status(401).json({ valid: false, error: 'No authorization token' });
      }

      // Verify token and get user
      const payload = await verifyAuthToken(token);
      const user = await validateSession(token);

      if (!user) {
        return res.status(401).json({ valid: false, error: 'Session not found' });
      }

      res.json({
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          software_level: user.software_level,
          robotics_experience: user.robotics_experience,
          learning_style: user.learning_style,
          preferred_language: user.preferred_language,
        },
      });
    } catch (error) {
      res.status(401).json({ valid: false, error: 'Invalid token' });
    }
  });
}
