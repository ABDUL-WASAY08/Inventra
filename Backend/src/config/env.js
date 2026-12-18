import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendEnvPath = path.resolve(__dirname, "../../.env");

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath, override: true });
} else {
  dotenv.config();
}

const required = ["MONGODB_URI", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}. Check ${backendEnvPath}.`
  );
}

const mongoUri = process.env.MONGODB_URI.trim();
const mongoHostMatch = mongoUri.match(/^(?:mongodb(?:\+srv)?:\/\/)(?:[^@]*@)?([^/?]+)/);
const mongoHost = mongoHostMatch?.[1] || "";

if (mongoHost === "cluster.mongodb.net" || mongoUri.includes("<username>") || mongoUri.includes("<password>")) {
  throw new Error(
    `MONGODB_URI in ${backendEnvPath} is still a placeholder. Set it to your real MongoDB connection string.`
  );
}

export const config = {
  port: Number(process.env.PORT) || 8000,
  mongoUri,
  dbName: process.env.DB_NAME || "inventtra",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  dnsServers: (process.env.DNS_SERVERS || "")
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean),
  lowStockThreshold: Number(process.env.LOW_STOCK_THRESHOLD) || 10,
  adminName: process.env.ADMIN_NAME || "Inventra Admin",
  adminEmail: process.env.ADMIN_EMAIL || "admin@inventra.com",
  adminPassword: process.env.ADMIN_PASSWORD || "password123",
};
