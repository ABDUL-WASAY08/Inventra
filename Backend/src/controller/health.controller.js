import mongoose from "mongoose";

const databaseStatuses = ["disconnected", "connected", "connecting", "disconnecting"];

export const health = (req, res) => {
  const database = databaseStatuses[mongoose.connection.readyState] || "unknown";
  const online = mongoose.connection.readyState === 1;

  res.status(online ? 200 : 503).json({
    success: online,
    database,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};
