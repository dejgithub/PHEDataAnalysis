const express = require('express');
const cors = require('cors');
const multer = require('multer');
const env = require('./config/env');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(','), credentials: true }));
app.use(express.json({ limit: '2mb' }));

// multipart handling only on upload endpoints
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: env.maxUploadBytes } });

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'phe-analysis-api', time: new Date().toISOString() }));

// Friendly root: send humans to the web app if FRONTEND_URL is configured.
app.get('/', (req, res) => {
  if (process.env.FRONTEND_URL) return res.redirect(302, process.env.FRONTEND_URL);
  res.json({ status: 'ok', service: 'phe-analysis-api', docs: '/api/health' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/upload', upload.single('file'), require('./routes/uploadRoutes'));
app.use('/api/phe', require('./routes/pheRoutes'));
app.get('/api/filters', require('./middleware/auth').authenticate, require('./controllers/pheController').filters);
app.use('/api', require('./routes/dashboardRoutes')); // /api/dashboard, /api/summary, /api/ocat
app.use('/api/reports', require('./routes/reportsRoutes'));
app.use('/api', require('./routes/index')); // /api/calculate, /api/users, /api/audit

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => console.log(`PHE Analysis API listening on http://localhost:${env.port}`));
}

module.exports = app;
