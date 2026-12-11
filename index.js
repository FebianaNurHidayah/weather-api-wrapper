// File: index.js
// Fungsi: Entry point server dengan Security, Deep Health Check, & Graceful Shutdown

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

// Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: "Weather API is running"
  });
});

// Deep Health Check Endpoint
app.get('/health', async (req, res) => {
  try {
    const redisPing = await redisClient.ping();
    const isRedisHealthy = redisPing === 'PONG';

    if (!isRedisHealthy) {
      return res.status(503).json({
        status: "ERROR",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        dependencies: {
          redis: "disconnected"
        }
      });
    }

    res.status(200).json({
      status: "OK",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      dependencies: {
        redis: "connected"
      }
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      dependencies: {
        redis: "disconnected",
        error: error.message
      }
    });
  }
});

// Weather Routes
app.use('/weather', weatherRoutes);

// Jalankan server HTTP & Graceful Shutdown saat berjalan di lokal / container
if (process.env.VERCEL !== '1') {
  const server = app.listen(config.PORT, () => {
    console.log(`[SERVER] Server berjalan di port ${config.PORT}`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`\n[SHUTDOWN] Menerima sinyal ${signal}. Memulai graceful shutdown...`);

    server.close(async () => {
      console.log('[SERVER] Server HTTP berhasil ditutup.');

      try {
        if (redisClient.isOpen) {
          await redisClient.quit();
          console.log('[REDIS] Koneksi Redis berhasil ditutup.');
        }
        process.exit(0);
      } catch (error) {
        console.error('[SHUTDOWN ERROR] Gagal menutup koneksi Redis:', error.message);
        process.exit(1);
      }
    });

    // Pengaman: Paksa berhenti jika proses shutdown melebihi 10 detik
    setTimeout(() => {
      console.error('[SHUTDOWN] Batas waktu habis, memaksa keluar...');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
}

module.exports = app;
