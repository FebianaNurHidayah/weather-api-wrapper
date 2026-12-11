const express = require('express');
const config = require('./src/config/config');
const weatherRoutes = require('./src/routes/weatherRoutes');
const rateLimiter = require('./src/middleware/rateLimiter');

const app = express();

app.set('trust proxy', 1);

app.use(express.json());
app.use(rateLimiter);

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Weather API is running"
  });
});

app.use('/weather', weatherRoutes);

app.listen(config.PORT, () => {
  console.log(`Server running on http://localhost:${config.PORT}`);
});
