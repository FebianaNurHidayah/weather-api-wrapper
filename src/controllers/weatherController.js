const weatherService = require('../services/weatherService');

const isValidCityName = (city) => {
  if (!city || typeof city !== 'string') return false;
  const trimmedCity = city.trim();
  if (trimmedCity.length < 2 || trimmedCity.length > 100) return false;
  const cityRegex = /^[a-zA-Z\s\-\.]+$/;
  return cityRegex.test(trimmedCity);
};

const getWeather = async (req, res) => {
  try {
    const { city } = req.params;

    if (!isValidCityName(city)) {
      return res.status(400).json({
        error: true,
        message: "Format nama kota tidak valid. Hanya huruf, spasi, titik, dan tanda hubung yang diperbolehkan."
      });
    }

    const { isCache, data } = await weatherService.fetchWeatherData(city);

    res.setHeader('X-Cache', isCache ? 'HIT' : 'MISS');
    res.status(200).json(data);
  } catch (error) {
    console.error(`[ERROR LOG] ${new Date().toISOString()} ${error.message}`);

    if (error.response) {
      const status = error.response.status;
      if (status === 400 || status === 404) {
        return res.status(404).json({
          error: true,
          message: `Kota '${req.params.city}' tidak ditemukan`
        });
      }
      if (status === 401) {
        return res.status(500).json({
          error: true,
          message: "Konfigurasi API Key server bermasalah"
        });
      }
      return res.status(status).json({
        error: true,
        message: "Terjadi kesalahan pada layanan cuaca pihak ketiga"
      });
    }

    if (error.request) {
      return res.status(502).json({
        error: true,
        message: "Layanan cuaca pihak ketiga tidak merespons"
      });
    }

    res.status(500).json({
      error: true,
      message: "Terjadi kesalahan internal pada server"
    });
  }
};

module.exports = {
  getWeather
};
