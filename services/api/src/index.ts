
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { initSocket } from './socket';
import { errorHandler } from './middleware/errorHandler';

// Routes
import authRoutes from './routes/auth.routes';
import zonesRoutes from './routes/zones.routes';
import observationsRoutes from './routes/observations.routes';
import incidentsRoutes from './routes/incidents.routes';
import dispatchRoutes from './routes/dispatch.routes';
import resourcesRoutes from './routes/resources.routes';
import lostFoundRoutes from './routes/lostFound.routes';
import connectivityRoutes from './routes/connectivity.routes';
import leadersRoutes from './routes/leaders.routes';
import volunteersRoutes from './routes/volunteers.routes';
import dindisRoutes from './routes/dindis.routes';
import predictionsRoutes from './routes/predictions.routes';
import trainingRoutes from './routes/training.routes';
import internalRoutes from './routes/internal.routes';

// A single uncaught rejection anywhere (a transient DB hiccup, a stray
// promise in a socket/event handler, etc.) must never take the whole
// gateway down — log it and keep serving. This is a backstop; individual
// handlers should still catch their own errors where practical.
process.on('unhandledRejection', (reason) => {
  console.error('[Gateway] Unhandled rejection:', reason);
});

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
initSocket(httpServer);

// Middleware
app.use(cors({ origin: env.SOCKET_CORS_ORIGINS === '*' ? '*' : env.SOCKET_CORS_ORIGINS.split(',') }));
app.use(express.json());

// Health check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

// Mount Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/zones', zonesRoutes);
app.use('/api/v1/observations', observationsRoutes);
app.use('/api/v1/incidents', incidentsRoutes);
app.use('/api/v1/dispatch', dispatchRoutes);
app.use('/api/v1/resources', resourcesRoutes);
app.use('/api/v1/lost-found', lostFoundRoutes);
app.use('/api/v1/connectivity', connectivityRoutes);
app.use('/api/v1/leaders', leadersRoutes);
app.use('/api/v1/volunteers', volunteersRoutes);
app.use('/api/v1/dindis', dindisRoutes);
app.use('/api/v1/predictions', predictionsRoutes);
app.use('/api/v1/training', trainingRoutes);
app.use('/api/v1/internal', internalRoutes);

// Error Handler
app.use(errorHandler);

if (require.main === module) {
  httpServer.listen(env.PORT, () => {
    console.log(`[Gateway] Server running on port ${env.PORT}`);
  });
}

export { app, httpServer };
