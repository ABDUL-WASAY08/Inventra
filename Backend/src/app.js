import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { health } from "./controller/health.controller.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import authRoutes from "./route/auth.route.js";
import itemRoutes from "./route/item.route.js";

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", health);
app.use("/auth", authRoutes);
app.use("/items", itemRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
