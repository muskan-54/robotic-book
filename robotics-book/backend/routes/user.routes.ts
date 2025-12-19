import { Express, Request, Response } from 'express';
import { updateUserBackground, getUserById } from '../auth.js';
import { BackgroundSchema, type Background } from '../schemas/user.schema.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export default function setupUserRoutes(app: Express) {
  // PATCH /api/auth/profile/background - Update user background info
  app.patch('/api/auth/profile/background', async (req: Request, res: Response) => {
    try {
      // Verify authentication
      const payload = await requireAuth(req);
      const userId = payload.sub;

      const body = req.body;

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

      res.json({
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
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Update failed';

      if (message.includes('No authorization') || message.includes('Invalid')) {
        return res.status(401).json({ success: false, error: message });
      }

      if (message.includes('Invalid')) {
        return res.status(400).json({ success: false, error: message });
      }

      if (message.includes('User not found')) {
        return res.status(404).json({ success: false, error: message });
      }

      console.error('Background update error:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // GET /api/auth/profile - Get user profile
  app.get('/api/auth/profile', async (req: Request, res: Response) => {
    try {
      // Verify authentication
      const payload = await requireAuth(req);
      const userId = payload.sub;

      // Get user
      const user = await getUserById(userId);

      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }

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
          created_at: user.created_at,
          updated_at: user.updated_at,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch profile';

      if (message.includes('No authorization') || message.includes('Invalid')) {
        return res.status(401).json({ success: false, error: 'Unauthorized' });
      }

      console.error('Profile fetch error:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  // PATCH /api/auth/profile - Update user profile (name, etc.)
  app.patch('/api/auth/profile', async (req: Request, res: Response) => {
    try {
      // Verify authentication
      const payload = await requireAuth(req);
      const userId = payload.sub;

      const body = req.body;

      // For now, only allow updating name and language preference
      const allowedUpdates = ['name', 'preferred_language'];
      const updateData = Object.keys(body)
        .filter((key) => allowedUpdates.includes(key))
        .reduce((acc, key) => ({ ...acc, [key]: body[key] }), {} as Record<string, any>);

      // Get current user
      const user = await getUserById(userId);

      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }

      // Update user with merged data
      const updatedUser = await updateUserBackground(
        userId,
        (updateData.software_level as string) || user.software_level || 'beginner',
        (updateData.robotics_experience as string) || user.robotics_experience || 'none',
        (updateData.learning_style as string) || user.learning_style || 'hands-on',
        (updateData.preferred_language as string) || user.preferred_language || 'english'
      );

      res.json({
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
        return res.status(401).json({ success: false, error: 'Unauthorized' });
      }

      console.error('Profile update error:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });
}
