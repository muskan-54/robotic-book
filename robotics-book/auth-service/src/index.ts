import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { initializeDatabase, healthCheck, closeDatabase } from './lib/db-sqlite.js';
import { initializeTables } from './auth.js';
import { setupCors } from './middleware/cors.middleware.js';
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Create Hono app
const app = new Hono();

// Setup CORS
setupCors(app);

// Middleware for logging
app.use(async (c, next) => {
  console.log(`${c.req.method} ${c.req.path}`);
  await next();
});

// Health check endpoint
app.get('/health', async (c) => {
  try {
    const isHealthy = await healthCheck();

    if (isHealthy) {
      return c.json(
        {
          status: 'healthy',
          service: 'robotics-book-auth',
          version: '1.0.0',
          timestamp: new Date().toISOString(),
        },
        200
      );
    } else {
      return c.json(
        {
          status: 'unhealthy',
          service: 'robotics-book-auth',
          reason: 'Database connection failed',
        },
        503
      );
    }
  } catch (error) {
    console.error('Health check error:', error);
    return c.json(
      {
        status: 'unhealthy',
        service: 'robotics-book-auth',
        error: 'Health check failed',
      },
      503
    );
  }
});

// API v1 root
app.get('/api/v1', (c) => {
  return c.json({
    service: 'Robotics Book Authentication API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      signup: 'POST /auth/signup',
      signin: 'POST /auth/signin',
      signout: 'POST /auth/signout',
      verify: 'GET /auth/verify',
      profile: 'GET /auth/profile',
      updateProfile: 'PATCH /auth/profile',
      updateBackground: 'PATCH /auth/profile/background',
    },
  });
});

// Routes with /auth prefix
app.route('/auth', authRouter);

// Routes with /auth prefix for user endpoints
app.route('/auth', userRouter);

// 404 handler
app.notFound((c) => {
  return c.json(
    {
      error: 'Not Found',
      path: c.req.path,
      method: c.req.method,
    },
    404
  );
});

// Error handler
app.onError((err, c) => {
  console.error('Application error:', err);

  return c.json(
    {
      error: err.message || 'Internal Server Error',
      status: 500,
    },
    500
  );
});

// Initialize and start server
async function startServer() {
  try {
    console.log('🚀 Starting Auth Service...');

    // Initialize database
    console.log('📦 Connecting to database...');
    initializeDatabase();

    // Wait for database connection
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Initialize tables
    console.log('📝 Initializing database tables...');
    await initializeTables();

    // Start server
    console.log(`✅ Auth Service running on http://${HOST}:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`📚 API docs: http://localhost:${PORT}/api/v1`);

    serve(
      {
        fetch: app.fetch,
        port: PORT,
        hostname: HOST,
      },
      (addr) => {
        console.log(`✨ Server listening on http://${addr.address}:${addr.port}`);
      }
    );
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await closeDatabase();
  process.exit(0);
});

// Start server
startServer().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
