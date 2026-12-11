// File: src/services/weatherService.js
// Fungsi: Menyimpan cache dengan batas waktu kadaluwarsa (TTL)
const axios = require('axios');
const config = require('../config/config');
const redisClient = require('../config/redis');

const fetchWeatherData = async (city) => {
  const normalizedCity = city.toLowerCase().trim();
  const cacheKey = `weather:${normalizedCity}`;

  // 1. Cek Redis Cache
  const cachedData = await redisClient.get(cacheKey);
  if (cachedData) {
    console.log(`[CACHE HIT] Mengambil data '${city}' dari Redis Cache`);
    return {
      isCache: true,
      data: JSON.parse(cachedData)
    };
  }

  // 2. Cache Miss: Request API Pihak Ketiga
  console.log(`[CACHE MISS] Mengambil data '${city}' dari Visual Crossing API`);
  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?unitGroup=metric&key=${config.WEATHER_API_KEY}&contentType=json`;

  const response = await axios.get(url);
  const rawData = response.data;
  const current = rawData.currentConditions;

  const transformedData = {
    city: rawData.address,
    temperature: current.temp,
    condition: current.conditions,
    humidity: current.humidity,
    windSpeed: current.windspeed
  };

  // 3. Simpan ke Redis DENGAN EXPIRATION (TTL)
  await redisClient.set(cacheKey, JSON.stringify(transformedData), {
    EX: config.CACHE_TTL
  });
  console.log(`[REDIS] Data '${cacheKey}' disimpan dengan TTL: ${config.CACHE_TTL} detik`);

  return {
    isCache: false,
    data: transformedData
  };
};

module.exports = {
  fetchWeatherData
};
