import { ApiError } from "./apiError.js";

export const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const requireString = (value, field, { min = 1, max = 120 } = {}) => {
  const text = String(value || "").trim();

  if (text.length < min || text.length > max) {
    throw new ApiError(400, `${field} must be between ${min} and ${max} characters`);
  }

  return text;
};

export const parseQuantity = (value, field = "quantity") => {
  if (value === "" || value === null || value === undefined) {
    throw new ApiError(400, `${field} is required`);
  }

  const number = Number(value);

  if (!Number.isInteger(number) || number < 0) {
    throw new ApiError(400, `${field} must be a non-negative whole number`);
  }

  return number;
};

export const parseDelta = (value) => {
  const number = Number(value);

  if (!Number.isInteger(number) || number === 0) {
    throw new ApiError(400, "Stock change must be a non-zero whole number");
  }

  return number;
};

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
