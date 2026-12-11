const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Sementara 1 menit untuk tes
  max: 100, // Sementara maksimal 5 request untuk tes
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: true,
      message: "Terlalu banyak permintaan dari IP ini. Silakan coba lagi setelah 15 menit."
    });
  }
});

module.exports = limiter;
