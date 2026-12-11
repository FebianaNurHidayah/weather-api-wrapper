// File: index.js
const express = require('express');
const config = require('./src/config/config');
const weatherRoutes = require('./src/routes/weatherRoutes');
const rateLimiter = require('./src/middleware/rateLimiter');

const app = express();

// Percayai reverse proxy pertama (wajib untuk akurasi rate limiter di cloud)
app.set('trust proxy', 1);

app.use(express.json());
app.use(rateLimiter);

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Weather API is running"
  });
});

app.use('/weather', weatherRoutes);

// Jalankan server lokal hanya jika tidak berjalan di Vercel
if (process.env.VERCEL !== '1') {
  app.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
  });
}

module.exports = app;
