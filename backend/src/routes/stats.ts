import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { validateCode } from "../middleware/validate";
import { handleValidationErrors } from "../middleware/errorHandler";
import { generalLimiter } from "../middleware/rateLimiter";

const router = Router();

/**
 * GET /api/stats/:code
 *
 * Returns the URL record plus aggregated click analytics:
 *   - total click count
 *   - clicks per day (last 30 days)
 *   - top referrers
 *   - browser breakdown
 *   - device breakdown
 *   - OS breakdown
 *   - recent 20 clicks
 */
router.get(
  "/:code",
  generalLimiter,
  validateCode,
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code } = req.params;

      // Fetch the URL record
      const url = await prisma.url.findUnique({ where: { code } });

      if (!url) {
        res.status(404).json({ error: "Short link not found." });
        return;
      }

      // Total click count
      const totalClicks = await prisma.click.count({ where: { urlCode: code } });

      // All clicks for aggregation (capped to last 1000 for performance)
      const clicks = await prisma.click.findMany({
        where: { urlCode: code },
        orderBy: { timestamp: "desc" },
        take: 1000,
        select: {
          timestamp: true,
          referrer: true,
          browser: true,
          device: true,
          os: true,
        },
      });

      // ── Clicks per day (last 30 days) ─────────────────────────────────────
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const clicksByDay = clicks
        .filter((c) => c.timestamp >= thirtyDaysAgo)
        .reduce<Record<string, number>>((acc, c) => {
          const day = c.timestamp.toISOString().split("T")[0];
          acc[day] = (acc[day] ?? 0) + 1;
          return acc;
        }, {});

      // ── Top referrers ─────────────────────────────────────────────────────
      const referrerMap = clicks.reduce<Record<string, number>>((acc, c) => {
        const ref = c.referrer
          ? extractDomain(c.referrer)
          : "Direct / Unknown";
        acc[ref] = (acc[ref] ?? 0) + 1;
        return acc;
      }, {});

      const topReferrers = Object.entries(referrerMap)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([referrer, count]) => ({ referrer, count }));

      // ── Browser breakdown ─────────────────────────────────────────────────
      const browserMap = clicks.reduce<Record<string, number>>((acc, c) => {
        const b = c.browser ?? "Unknown";
        acc[b] = (acc[b] ?? 0) + 1;
        return acc;
      }, {});

      const browsers = Object.entries(browserMap)
        .sort(([, a], [, b]) => b - a)
        .map(([browser, count]) => ({ browser, count }));

      // ── Device breakdown ──────────────────────────────────────────────────
      const deviceMap = clicks.reduce<Record<string, number>>((acc, c) => {
        const d = c.device ?? "desktop";
        acc[d] = (acc[d] ?? 0) + 1;
        return acc;
      }, {});

      const devices = Object.entries(deviceMap)
        .sort(([, a], [, b]) => b - a)
        .map(([device, count]) => ({ device, count }));

      // ── OS breakdown ──────────────────────────────────────────────────────
      const osMap = clicks.reduce<Record<string, number>>((acc, c) => {
        const o = c.os ?? "Unknown";
        acc[o] = (acc[o] ?? 0) + 1;
        return acc;
      }, {});

      const operatingSystems = Object.entries(osMap)
        .sort(([, a], [, b]) => b - a)
        .map(([os, count]) => ({ os, count }));

      const baseUrl = process.env.BASE_URL ?? "http://localhost:3001";

      res.json({
        url: {
          ...url,
          shortUrl: `${baseUrl}/${url.code}`,
        },
        analytics: {
          totalClicks,
          clicksByDay,
          topReferrers,
          browsers,
          devices,
          operatingSystems,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

/** Extracts the hostname from a URL string, falls back to the raw string. */
function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default router;
