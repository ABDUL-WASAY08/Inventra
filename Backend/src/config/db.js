import dns from "node:dns";
import mongoose from "mongoose";
import { config } from "./env.js";

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  if (config.dnsServers.length > 0) {
    dns.setServers(config.dnsServers);
  }

  mongoose.set("strictQuery", true);

  try {
    const connection = await mongoose.connect(config.mongoUri, {
      dbName: config.dbName,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};
