import mongoose from "mongoose";

/**
 * Connect to MongoDB using the configured connection URI.
 */
export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  const connection = await mongoose.connect(uri);
  console.log(`Connected to MongoDB (${connection.connection.host}/${connection.connection.name})`);
  return connection;
}
