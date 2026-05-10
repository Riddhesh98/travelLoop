import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import discoveryRoutes from './routes/discovery.js';
import publicRoutes from './routes/public.js';
import tripRoutes from './routes/trips.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'travelloop-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use((error, _req, res, _next) => {
  if (error?.name === 'ZodError') {
    return res.status(400).json({ message: 'Validation failed.', issues: error.issues });
  }
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
});

app.listen(port, () => {
  console.log(`TravelLoop API listening on http://localhost:${port}`);
});
