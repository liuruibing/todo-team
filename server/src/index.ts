import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Todo Team API is running' });
});

// Auth routes (placeholder)
app.post('/api/auth/register', (req, res) => {
  res.json({ message: 'Register endpoint - to be implemented' });
});

app.post('/api/auth/login', (req, res) => {
  res.json({ message: 'Login endpoint - to be implemented' });
});

// Project routes (placeholder)
app.get('/api/projects', (req, res) => {
  res.json({ message: 'Projects list - to be implemented' });
});

// Board routes (placeholder)
app.get('/api/boards/:id/tasks', (req, res) => {
  res.json({ message: 'Tasks list - to be implemented' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});