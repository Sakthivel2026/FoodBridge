const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/food_waste_management';

  if (mongoUri.includes('<db_password>')) {
    throw new Error(
      'Replace <db_password> in .env MONGO_URI with your actual MongoDB Atlas database user password.'
    );
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
