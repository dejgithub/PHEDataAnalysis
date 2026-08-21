require('dotenv').config();

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  databaseUrl: process.env.DATABASE_URL,
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadBytes: Number(process.env.MAX_UPLOAD_BYTES || 20 * 1024 * 1024),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  strictExcelMode: String(process.env.STRICT_EXCEL_MODE || 'false') === 'true',
  koboBaseUrl: process.env.KOBO_BASE_URL || '',
  koboApiToken: process.env.KOBO_API_TOKEN || '',
};
