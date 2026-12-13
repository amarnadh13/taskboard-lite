const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Throws if connection fails so the caller can exit cleanly.
 */
async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri);
  return conn;
}

module.exports = { connectDB };
