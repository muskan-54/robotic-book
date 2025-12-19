import { Hono } from 'hono';
import { updateUserBackground, getUserById } from '../auth.js';
import { BackgroundSchema, type Background } from '../schemas/user.schema.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const userRouter = new Hono();

// PATCH /auth/profile/background - Update user background info
userRouter.patch('/profile/background', async (c) => {
  try {
    // Verify authentication
    const payload = await requireAuth(c.req);
    const userId = payload.sub;

    const body = await c.req.json();

    // Validate input
    const validatedData = BackgroundSchema.parse(body);

    // Update user background
    const updatedUser = await updateUserBackground(
      userId,
      validatedData.software_level,
      validatedData.robotics_experience,
      validatedData.learning_style,
      validatedData.preferred_language
    );

    return c.json(
      {
        success: true,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          software_level: updatedUser.software_level,
          robotics_experience: updatedUser.robotics_experience,
          learning_style: updatedUser.learning_style,
          preferred_language: updatedUser.preferred_language,
        },
      },
      200
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Update failed';

    if (message.includes('No authorization') || message.includes('Invalid')) {
      return c.json({ success: false, error: message }, 401);
    }

    if (message.includes('Invalid')) {
      return c.json({ success: false, error: message }, 400);
    }

    if (message.includes('User not found')) {
      return c.json({ success: false, error: message }, 404);
    }

    console.error('Background update error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

// GET /auth/profile - Get user profile
userRouter.get('/profile', async (c) => {
  try {
    // Verify authentication
    const payload = await requireAuth(c.req);
    const userId = payload.sub;

    // Get user
    const user = await getUserById(userId);

    if (!user) {
      return c.json({ success: false, error: 'User not found' }, 404);
    }

    return c.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        software_level: user.software_level,
        robotics_experience: user.robotics_experience,
        learning_style: user.learning_style,
        preferred_language: user.preferred_language,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch profile';

    if (message.includes('No authorization') || message.includes('Invalid')) {
      return c.json({ success: false, error: 'Unauthorized' }, 401);
    }

    console.error('Profile fetch error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

// PATCH /auth/profile - Update user profile (name, etc.)
userRouter.patch('/profile', async (c) => {
  try {
    // Verify authentication
    const payload = await requireAuth(c.req);
    const userId = payload.sub;

    const body = await c.req.json();

    // For now, only allow updating name and language preference
    const allowedUpdates = ['name', 'preferred_language'];
    const updateData = Object.keys(body)
      .filter((key) => allowedUpdates.includes(key))
      .reduce((acc, key) => ({ ...acc, [key]: body[key] }), {} as Record<string, any>);

    // Get current user
    const user = await getUserById(userId);

    if (!user) {
      return c.json({ success: false, error: 'User not found' }, 404);
    }

    // Update user with merged data
    const updatedUser = await updateUserBackground(
      userId,
      updateData.software_level as string || user.software_level || 'beginner',
      updateData.robotics_experience as string || user.robotics_experience || 'none',
      updateData.learning_style as string || user.learning_style || 'hands-on',
      updateData.preferred_language as string || user.preferred_language || 'english'
    );

    return c.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updateData.name || user.name,
        software_level: updatedUser.software_level,
        robotics_experience: updatedUser.robotics_experience,
        learning_style: updatedUser.learning_style,
        preferred_language: updatedUser.preferred_language,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Update failed';

    if (message.includes('No authorization') || message.includes('Invalid')) {
      return c.json({ success: false, error: 'Unauthorized' }, 401);
    }

    console.error('Profile update error:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

export default userRouter;
