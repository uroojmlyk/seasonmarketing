import mongoose, { Mongoose } from "mongoose";

/**
 * MongoDB connection singleton.
 * Serverless (Next.js) me har request pe naya connection nahi banana chahiye.
 * Ye file global cache use karti hai taake connection reuse ho.
 */

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "❌ MONGODB_URI missing — .env.local me MongoDB Atlas connection string add karo."
  );
}

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

// Global cache (Next.js dev hot-reload me multiple connections na banein)
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * MongoDB connect karo (cached).
 * Pehli baar connection banega, uske baad reuse hoga.
 */
export async function connectDB(): Promise<Mongoose> {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI as string, {
      // Production-safe options
      bufferCommands: false, // Fail fast instead of hanging
      maxPoolSize: 10, // Connection pool size
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}