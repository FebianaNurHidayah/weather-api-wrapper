require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  WEATHER_API_KEY: process.env.WEATHER_API_KEY,
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  CACHE_TTL: parseInt(process.env.CACHE_TTL, 10) || 43200
};
