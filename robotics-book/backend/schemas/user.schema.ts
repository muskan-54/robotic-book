import { z } from 'zod';

export const SignupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
});

export const SigninSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const BackgroundSchema = z.object({
  software_level: z.enum(['beginner', 'intermediate', 'advanced'], {
    errorMap: () => ({ message: 'Invalid software level' }),
  }),
  robotics_experience: z.enum(['none', 'some', 'extensive'], {
    errorMap: () => ({ message: 'Invalid robotics experience' }),
  }),
  learning_style: z.enum(['theory-first', 'hands-on', 'project-based'], {
    errorMap: () => ({ message: 'Invalid learning style' }),
  }),
  preferred_language: z.enum(['english', 'urdu'], {
    errorMap: () => ({ message: 'Invalid language preference' }),
  }),
});

export const UserProfileSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
  email: z.string().email(),
  name: z.string().optional(),
  software_level: z.string().optional(),
  robotics_experience: z.string().optional(),
  learning_style: z.string().optional(),
  preferred_language: z.string().optional(),
  created_at: z.date().optional(),
  updated_at: z.date().optional(),
});

export type Signup = z.infer<typeof SignupSchema>;
export type Signin = z.infer<typeof SigninSchema>;
export type Background = z.infer<typeof BackgroundSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
