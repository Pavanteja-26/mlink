import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import healthRouter from "./routes/health";
import shortenRouter from "./routes/shorten";
import redirectRouter from "./routes/redirect";
import statsRouter from "./routes/stats";
import userRouter from "./routes/user";
import { globalErrorHandler } from "./middleware/errorHandler";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001", 10);
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

// ── Security & utility middleware ────────────────────────────────────────────
app.use(
  helmet({
    // Allow framing for the QR code iframe preview (optional)
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., curl, mobile apps)
      if (!origin) return callback(null, true);
      const allowed = [
        FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
      ];
      // Also allow any vercel.app preview deployment
      const isVercel = /^https:\/\/[\w-]+\.vercel\.app$/.test(origin);
      if (allowed.includes(origin) || isVercel) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

// ── API routes ───────────────────────────────────────────────────────────────
app.use("/api/health", healthRouter);
app.use("/api/shorten", shortenRouter);
app.use("/api/stats", statsRouter);
app.use("/api/user", userRouter);

// ── Redirect route (must come AFTER /api/* routes) ──────────────────────────
app.use("/", redirectRouter);

// ── Global error handler (must be last) ─────────────────────────────────────
app.use(globalErrorHandler);

// ── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 URL Shortener API running at http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   Environment:  ${process.env.NODE_ENV ?? "development"}\n`);
});

export default app;
