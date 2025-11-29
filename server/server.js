require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const coursesRoutes = require('./routes/courses');
const examsRoutes = require('./routes/exams');
const questionsRoutes = require('./routes/questions');

const app = express();
const PORT = process.env.PORT || 5000;

// Basic middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/exams', examsRoutes);
app.use('/api/questions', questionsRoutes);

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// --- DB connect + server start ---
const rawUri = process.env.MONGODB_URI;
if (!rawUri) {
  console.error('FATAL: MONGODB_URI not set in environment. Check your .env');
  process.exit(1);
}

// Prefer IPv4 if rawUri contains localhost to avoid IPv6 ::1 resolution issues
let mongoUri = rawUri;
if (rawUri.includes('localhost') || rawUri.includes('127.0.0.1')) {
  // force 127.0.0.1 for localhost entry
  mongoUri = rawUri.replace('localhost', '127.0.0.1');
}

const mongooseOpts = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // fail fast if cannot connect
};

mongoose
  .connect(mongoUri, mongooseOpts)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    // Optional: exit so process manager (nodemon) restarts and you can fix problem
    process.exit(1);
  });
