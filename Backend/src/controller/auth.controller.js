import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { User } from "../model/user.model.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { isEmail, normalizeEmail, requireString } from "../utils/validate.js";

const signToken = (id) => jwt.sign({ id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

export const register = asyncHandler(async (req, res) => {
  const name = requireString(req.body?.name, "Name", { max: 80 });
  const email = normalizeEmail(req.body?.email);
  const password = requireString(req.body?.password, "Password", { min: 8, max: 128 });

  if (!isEmail(email)) {
    throw new ApiError(400, "Please provide a valid email address");
  }

  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    token: signToken(user.id),
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || "");

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  res.json({
    success: true,
    message: "Signed in successfully",
    token: signToken(user.id),
    user,
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});
