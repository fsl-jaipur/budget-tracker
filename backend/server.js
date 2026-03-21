import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);

// Version check for updates
app.get('/api/version', (req, res) => {
  res.json({
    version: '1.0.0',
    downloadUrl: 'https://budget-tracker-flame-three.vercel.app', // Update this later
    critical: false
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
