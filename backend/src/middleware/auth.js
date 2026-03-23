// API Key validation middleware
const authMiddleware = (req, res, next) => {
  // Endpoints that don't require auth
  const publicPaths = ["/api/auth/login", "/api/config/dev-key", "/health"];
  if (publicPaths.includes(req.path)) {
    return next();
  }

  // Use environment API key if available, otherwise accept from headers/query
  const apiKey =
    process.env.CHECKMARX_API_KEY ||
    req.headers["x-api-key"] ||
    req.query.apiKey;

  if (!apiKey) {
    return res.status(401).json({
      error:
        "API Key is required. Set CHECKMARX_API_KEY in environment or provide x-api-key header.",
    });
  }

  // Store API key in request for later use
  req.apiKey = apiKey;
  next();
};

module.exports = authMiddleware;
