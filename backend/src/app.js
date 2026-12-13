const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const { getHealth } = require('./controllers/taskController');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', getHealth);
app.use('/api/tasks', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
