const express = require('express');
const cors = require('cors');
const { PORT } = require('./config/env');

const authRoutes = require('./routes/authRoutes');
const waitlistRoutes = require('./routes/waitlistRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Enable CORS for frontend requests
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

// Basic health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Engram Backend API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/payment', paymentRoutes);

app.listen(PORT, () => {
  console.log(`[BACKEND SERVER] Server is running on http://localhost:${PORT}`);
});
