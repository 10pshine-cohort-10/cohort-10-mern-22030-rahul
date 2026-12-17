require('dotenv').config(); 
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set');
}
const app = require('./app');
const logger = require('./utils/logger');
const { testConnection } = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await testConnection();
    app.listen(PORT, (err) => {
  if (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
  logger.info(`Server running on port ${PORT}`);
});
  } catch (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
})();