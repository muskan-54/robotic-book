import { Hono } from 'hono';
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
  BackgroundSchema,
  type Signup,
  type Signin,
  type Background,
} from '../schemas/user.schema.js';
import { extractBearerToken, verifyAuthToken } from '../middleware/auth.middleware.js';

const authRouter = new Hono();

// POST /auth/signup - Create new account
authRouter.post('/signup', async (c) => {
  try {
    const body = await c.req.json();

    // Validate input
    const validatedData = SignupSchema.parse(body);

    // Create user
    const user = await createUser(validatedData.email, validatedData.password, validatedData.name);

    // Create session
    const { token, expiresAt } = await createSession(user.id);

    return c.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
        session: {
          expiresAt,
        },
      },
      201
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Signup failed';

    if (message.includes('already exists')) {
      return c.json({ success: false, error: message }, 409);
    }

    if (message.includes('Invalid')) {
      return c.json({ success: false, error: message }, 400);
    }

    console.error('Signup error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

// POST /auth/signin - Login
authRouter.post('/signin', async (c) => {
  try {
    const body = await c.req.json();

    // Validate input
    const validatedData = SigninSchema.parse(body);

    // Get user
    const user = await getUserByEmail(validatedData.email);

    if (!user) {
      return c.json({ success: false, error: 'Invalid email or password' }, 401);
    }

    // Verify password
    const isPasswordValid = await verifyPassword(validatedData.password, user.password_hash);

    if (!isPasswordValid) {
      return c.json({ success: false, error: 'Invalid email or password' }, 401);
    }

    // Create session
    const { token, expiresAt } = await createSession(user.id);

    return c.json(
      {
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
        token,
        session: {
          expiresAt,
        },
      },
      200
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Signin failed';

    if (message.includes('Invalid')) {
      return c.json({ success: false, error: message }, 400);
    }

    console.error('Signin error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

// POST /auth/signout - Logout
authRouter.post('/signout', async (c) => {
  try {
    const token = await extractBearerToken(c.req);

    if (!token) {
      return c.json({ success: false, error: 'No authorization token' }, 401);
    }

    // Verify token is valid
    await verifyAuthToken(token);

    // Delete session
    await deleteSession(token);

    return c.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Signout error:', error);
    return c.json({ success: false, error: 'Failed to logout' }, 500);
  }
});

// GET /auth/verify - Verify token
authRouter.get('/verify', async (c) => {
  try {
    const token = await extractBearerToken(c.req);

    if (!token) {
      return c.json({ valid: false, error: 'No authorization token' }, 401);
    }

    // Verify token and get user
    const payload = await verifyAuthToken(token);
    const user = await validateSession(token);

    if (!user) {
      return c.json({ valid: false, error: 'Session not found' }, 401);
    }

    return c.json({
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
    return c.json({ valid: false, error: 'Invalid token' }, 401);
  }
});

export default authRouter;
