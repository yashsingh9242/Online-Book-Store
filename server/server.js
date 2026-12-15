require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Book = require('./models/Book');
const { syncOverdueRecordsAndFines } = require('./services/fineService');
const { ensureDatabaseSeeded } = require('./services/seedService');
const { ensureBookCoversExist } = require('./utils/coverGenerator');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Auto-seed empty databases (e.g. fresh cloud deploys) and restore missing SVG covers
  await ensureDatabaseSeeded();
  await ensureBookCoversExist(Book);

  // Initial overdue sync on startup
  syncOverdueRecordsAndFines().catch((err) =>
    console.error('Initial overdue sync warning:', err.message)
  );

  app.listen(PORT, () => {
    console.log(`BookNest API running on http://localhost:${PORT}`);
  });
};

startServer();
