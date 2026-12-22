import mongoose from "mongoose";
import { getEnv } from "@/lib/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __picassoMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.__picassoMongoose ?? {
  conn: null,
  promise: null,
};
global.__picassoMongoose = cached;

export async function connectMongo(): Promise<typeof mongoose> {
  const { mongodbUri, hasMongo } = getEnv();
  if (!hasMongo) {
    throw new Error(
      "MONGODB_URI is not configured. Add your MongoDB connection string to .env.local or your deployment environment variables."
    );
  }

  if (cached.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongodbUri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export function getMongoStatus(): "connected" | "connecting" | "disconnected" | "unconfigured" {
  if (!getEnv().hasMongo) return "unconfigured";
  const state = mongoose.connection.readyState;
  if (state === 1) return "connected";
  if (state === 2) return "connecting";
  return "disconnected";
}
