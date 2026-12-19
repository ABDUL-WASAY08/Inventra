export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error.type === "entity.parse.failed" || (error instanceof SyntaxError && "body" in error)) {
    statusCode = 400;
    message = "Invalid JSON request body";
  } else if (error.code === 11000) {
    statusCode = 409;
    message = error.keyValue?.email
      ? "An account with this email already exists"
      : "A record with this value already exists";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors).map((detail) => detail.message).join(", ");
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({ success: false, message });
};
