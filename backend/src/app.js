const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const logger = require('./utils/logger');
const notFound = require('./middleware/notFound');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use(notFound);      // hamesha routes ke baad
app.use(errorHandler);  // hamesha sab se aakhir mein

module.exports = app;

const noteRoutes = require('./routes/noteRoutes');   

app.use('/api/notes', noteRoutes);                  