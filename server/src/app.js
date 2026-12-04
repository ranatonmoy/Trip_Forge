import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import itineraryRoutes from './routes/itineraryRoutes.js';
import ideaRoutes from './routes/ideaRoutes.js';
import pollRoutes from './routes/pollRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import packingRoutes from './routes/packingRoutes.js';
import discussionRoutes from './routes/discussionRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import summaryRoutes from './routes/summaryRoutes.js';
import shareRoutes from './routes/shareRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import { errorHandler, notFound } from './middleware/index.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());

const allowAllOrigins = env.corsOrigins.includes('*');
app.use(
  cors(
    allowAllOrigins
      ? { origin: '*', credentials: false }
      : {
          origin(origin, callback) {
            if (!origin || env.corsOrigins.includes(origin)) {
              return callback(null, true);
            }
            return callback(null, false);
          },
          credentials: true,
        }
  )
);
app.use(express.json());

const healthHandler = (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } });
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api/auth', authRoutes);
app.use('/api', shareRoutes);
app.use('/api', templateRoutes);
app.use('/api', tripRoutes);
app.use('/api', memberRoutes);
app.use('/api', itineraryRoutes);
app.use('/api', ideaRoutes);
app.use('/api', pollRoutes);
app.use('/api', expenseRoutes);
app.use('/api', packingRoutes);
app.use('/api', discussionRoutes);
app.use('/api', notificationRoutes);
app.use('/api', weatherRoutes);
app.use('/api', summaryRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
