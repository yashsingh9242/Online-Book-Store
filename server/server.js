require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { syncOverdueRecordsAndFines } = require('./services/fineService');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Initial overdue sync on startup
  syncOverdueRecordsAndFines().catch((err) =>
    console.error('Initial overdue sync warning:', err.message)
  );

  app.listen(PORT, () => {
    console.log(`BookNest API running on http://localhost:${PORT}`);
  });
};

startServer();
