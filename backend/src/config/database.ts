import mongoose from 'mongoose';
import config from './app';

// Create a cached connection object on the global scope
// to prevent multiple connections during hot-reloads or serverless invocations.
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export const connectDatabase = async (): Promise<void> => {
  if (cached.conn) {
    console.log('[Database] Using cached connection');
    return;
  }

  if (!cached.promise) {
    const options: mongoose.ConnectOptions = {
      autoIndex: true, // Build indexes
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    };

    mongoose.set('strictQuery', true);
    console.log('[Database] Creating new connection...');
    cached.promise = mongoose.connect(config.mongoUri, options).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
    console.log('[Database] Connected successfully');
  } catch (error) {
    console.error('[Database Error] Connection failed. Retrying in 5 seconds...', error);
    cached.promise = null;
    setTimeout(connectDatabase, 5000);
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[Database Warning] MongoDB disconnected! Attempting to reconnect...');
  cached.conn = null;
  cached.promise = null;
});

mongoose.connection.on('error', (err) => {
  console.error(`[Database Error] MongoDB connection error: ${err}`);
});

export default connectDatabase;
