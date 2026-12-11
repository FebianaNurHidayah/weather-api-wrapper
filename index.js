// File: index.js
// Fungsi: Konfigurasi Express app dengan lapisan keamanan Helmet, CORS, dan Rate Limiter

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./src/config/config');
const weatherRoutes = require('./src/routes/weatherRoutes');
const rateLimiter = require('./src/middleware/rateLimiter');
const redisClient = require('./src/config/redis');

const app = express();

// 1. Percayai reverse proxy pertama di cloud
app.set('trust proxy', 1);

// 2. Pasang HTTP Security Headers
app.use(helmet());

// 3. Konfigurasi CORS (Izinkan akses publik hanya untuk method GET)
app.use(cors({
  origin: '*',
  methods: ['GET']
}));

app.use(express.json());

// 4. Pasang Rate Limiter secara global
app.use(rateLimiter);

// 5. Pastikan koneksi Redis terbuka sebelum memproses request (untuk Vercel Serverless)
app.use(async (req, res, next) => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (err) {
    console.error('[REDIS MIDDLEWARE ERROR]', err.message);
  }
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Weather API is running"
  });
});

app.use('/weather', weatherRoutes);

if (process.env.VERCEL !== '1') {
  app.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
  });
}

module.exports = app;
