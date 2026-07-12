import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/health';
import recordsRoutes from './routes/records';
import { requestsRoute } from './routes/requests';
import { uploadRoute } from './routes/upload';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174', 'https://veripass-mu.vercel.app'] }));
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/requests', requestsRoute);
app.use('/api/upload', uploadRoute);

// Serve uploads folder statically
app.use('/uploads', express.static(path.join(__dirname, '../data/uploads')));

app.get('/', (req: Request, res: Response) => {
  res.json({ service: 'veripass-backend', status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`VeriPass Backend running on port ${PORT}`);
});
