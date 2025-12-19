import 'dotenv/config';
import express, { Express, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase, healthCheck, closeDatabase } from './lib/db-sqlite.js';
import { initializeTables } from './auth.js';
import setupAuthRoutes from './routes/auth.routes.js';
import setupUserRoutes from './routes/user.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Create Express app
const app: Express = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req: Request, res: Response, next) => {
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://localhost:8000'];

  const origin = req.headers.origin || '';
  if (allowedOrigins.includes(origin) || !req.headers.origin) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }

  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});

// Logging middleware
app.use((req: Request, res: Response, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', async (req: Request, res: Response) => {
  try {
    const isHealthy = await healthCheck();
    if (isHealthy) {
      res.json({
        status: 'healthy',
        service: 'robotics-book-unified',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(503).json({
        status: 'unhealthy',
        service: 'robotics-book-unified',
        reason: 'Database connection failed',
      });
    }
  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      status: 'unhealthy',
      service: 'robotics-book-unified',
      error: 'Health check failed',
    });
  }
});

// API info endpoint
app.get('/api/v1', (req: Request, res: Response) => {
  res.json({
    service: 'Robotics Book Unified Server',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      signup: 'POST /api/auth/signup',
      signin: 'POST /api/auth/signin',
      signout: 'POST /api/auth/signout',
      verify: 'GET /api/auth/verify',
      profile: 'GET /api/auth/profile',
      updateProfile: 'PATCH /api/auth/profile',
      updateBackground: 'PATCH /api/auth/profile/background',
    },
  });
});

// Auth routes at /api/auth
setupAuthRoutes(app);
setupUserRoutes(app);

// Serve static Docusaurus files (if built)
const staticPath = path.join(path.dirname(__dirname), 'build');
app.use(express.static(staticPath));

// Fallback for client-side routing (serve index.html for all non-API routes)
app.get('*', (req: Request, res: Response) => {
  const indexPath = path.join(staticPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({
        error: 'Not Found',
        path: req.path,
        method: req.method,
      });
    }
  });
});

// Error handler
app.use((err: any, req: Request, res: Response) => {
  console.error('Application error:', err);
  res.status(500).json({
    error: err.message || 'Internal Server Error',
    status: 500,
  });
});

// Initialize and start server
async function startServer() {
  try {
    console.log('🚀 Starting Unified Server...');

    // Initialize database
    console.log('📦 Connecting to database...');
    initializeDatabase();

    // Wait for database connection
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Initialize tables
    console.log('📝 Initializing database tables...');
    await initializeTables();

    // Start server
    console.log(`✅ Server starting on http://${HOST}:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`📚 API docs: http://localhost:${PORT}/api/v1`);
    console.log(`🔐 Auth routes: http://localhost:${PORT}/api/auth/*`);
    console.log(`📖 Static content: http://localhost:${PORT}`);

    app.listen(PORT, HOST, () => {
      console.log(`✨ Server listening on http://${HOST}:${PORT}`);
    });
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
