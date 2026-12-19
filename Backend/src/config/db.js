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
    const message = error?.message || String(error);
    const hint = /whitelist|ReplicaSetNoPrimary|Could not connect to any servers/i.test(message)
      ? "Check MongoDB Atlas Network Access (IP whitelist), cluster status, and that your DNS/network can resolve the SRV host."
      : "Check MONGODB_URI, database user credentials, and network access.";
    console.error(`MongoDB connection failed: ${message}`);
    console.error(`Hint: ${hint}`);
    throw error;
  }
};
