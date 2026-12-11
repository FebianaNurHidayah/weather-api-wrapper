const { createClient } = require('redis');
const config = require('./config');

const client = createClient({
  url: config.REDIS_URL
});

client.on('error', (err) => console.error('[REDIS ERROR]', err.message));
client.on('connect', () => console.log('[REDIS] Terhubung ke Redis Server'));

(async () => {
  try {
    await client.connect();
  } catch (err) {
    console.error('[REDIS CONNECT ERROR]', err.message);
  }
})();

module.exports = client;
