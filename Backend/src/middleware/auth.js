import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { User } from "../model/user.model.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  let payload;

  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new ApiError(401, "Session is invalid or has expired");
  }

  const user = await User.findById(payload.id);

  if (!user) {
    throw new ApiError(401, "Account no longer exists");
  }

  req.user = user;
  next();
});
