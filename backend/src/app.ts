import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

import { errorHandler, notFound } from './middlewares/error.middleware';
import { logger } from './utils/logger';
import { config } from './config/env';

// Routes
import authRoutes from './modules/auth/auth.routes';
import companyRoutes from './modules/companies/companies.routes';
import applicationRoutes from './modules/applications/applications.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import studentRoutes from './modules/students/students.routes';
import driveRoutes from './modules/drives/drives.routes';
import notificationRoutes from './modules/notifications/notifications.routes';
import dsaRoutes from './modules/dsa/dsa.routes';
import experienceRoutes from './modules/experiences/experiences.routes';
import scheduleRoutes from './modules/schedules/schedules.routes';

const app = express();

// ==============================
// SECURITY
// ==============================
app.use(helmet());
app.use(cors({
  origin: config.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many auth attempts. Please try again later.' },
});

app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// ==============================
// MIDDLEWARE
// ==============================
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ==============================
// SWAGGER DOCS
// ==============================
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Campus Placement Tracker API',
      version: '1.0.0',
      description: 'REST API for Campus Placement Management System',
    },
    servers: [{ url: '/api', description: 'API Server' }],
    components: {
      securitySchemes: {
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

// ==============================
// ROUTES
// ==============================
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dsa', dsaRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/experiences', experienceRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ==============================
// ERROR HANDLING
// ==============================
app.use(notFound);
app.use(errorHandler);

export default app;
