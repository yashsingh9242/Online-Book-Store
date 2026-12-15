require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedDatabase } = require('../services/seedService');

const run = async () => {
  await connectDB();
  await seedDatabase({ reset: true });
  await mongoose.connection.close();
};

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
