const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is missing in environment variables.');
  }

  // Reuse existing connection in serverless environments (Vercel)
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Atlas Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  return conn;
}

module.exports = connectDB;