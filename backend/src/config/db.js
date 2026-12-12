import mongoose from 'mongoose';

let isMongoConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/splitmate';
  
  try {
    console.log(`[Database] Connecting to MongoDB at ${uri}...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick fallback if local MongoDB is not running
      connectTimeoutMS: 2500,
    });
    isMongoConnected = true;
    console.log(`[Database] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.warn(`[Database] MongoDB connection failed (${error.message}).`);
    console.log(`[Database] Switched to persistent JSON file store (./data/db.json). Fully functional and persistent across restarts.`);
    return false;
  }
};

export const getIsMongoConnected = () => isMongoConnected;
