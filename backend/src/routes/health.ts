import { Router, Request, Response } from "express";
import { cacheSize } from "../lib/cache";

const router = Router();

/**
 * GET /api/health
 * Simple liveness check. Returns server status and uptime.
 */
router.get("/", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    cache: {
      entries: cacheSize(),
    },
  });
});

export default router;
