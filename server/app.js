import "dotenv/config";
import express from "express";
import cors from "cors";
import zlib from "node:zlib";
import propertyRouter from "./routes/propertiesRouter.js";
import { router as authRouter } from "./routes/authRouter.js";
import savedPropertiesRouter from "./routes/savedPropertiesRouter.js";
import adminRouter from "./routes/adminRouter.js";

const app = express();
app.disable("x-powered-by");

// Basic security headers without extra dependencies
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Lightweight Brotli / Gzip compression for JSON responses > 1 KB
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const acceptEncoding = req.headers["accept-encoding"] || "";
    const jsonString = JSON.stringify(body);
    const buffer = Buffer.from(jsonString, "utf8");

    if (buffer.length < 1024) {
      return originalJson(body);
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Vary", "Accept-Encoding");

    if (acceptEncoding.includes("br")) {
      return zlib.brotliCompress(buffer, (err, compressed) => {
        if (err) return originalJson(body);
        res.setHeader("Content-Encoding", "br");
        res.setHeader("Content-Length", compressed.length);
        res.end(compressed);
      });
    }

    if (acceptEncoding.includes("gzip")) {
      return zlib.gzip(buffer, (err, compressed) => {
        if (err) return originalJson(body);
        res.setHeader("Content-Encoding", "gzip");
        res.setHeader("Content-Length", compressed.length);
        res.end(compressed);
      });
    }

    return originalJson(body);
  };
  next();
});

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isAllowed =
        allowedOrigins.includes(origin) ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        (process.env.ALLOW_VERCEL_PREVIEWS === "true" &&
          origin.endsWith(".vercel.app"));
      if (isAllowed) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "5mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/api/properties", propertyRouter);
app.use("/api/saved-properties", savedPropertiesRouter);
app.use("/api/admin", adminRouter);

export default app;
