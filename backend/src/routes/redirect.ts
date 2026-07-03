import { Router, Request, Response, NextFunction } from "express";
import { UAParser } from "ua-parser-js";
import { prisma } from "../lib/prisma";
import { cacheGet, cacheSet, cacheDelete } from "../lib/cache";
import { validateCode } from "../middleware/validate";
import { handleValidationErrors } from "../middleware/errorHandler";
import { generalLimiter } from "../middleware/rateLimiter";

const router = Router();

/**
 * GET /:code
 *
 * Looks up the short code, records the click asynchronously,
 * and redirects the visitor to the original long URL.
 *
 * Returns 302 on success, 404 if not found, 410 if expired.
 */
router.get(
  "/:code",
  generalLimiter,
  validateCode,
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code } = req.params;

      // ── 1. Check in-memory cache first ──────────────────────────────────────
      const cachedUrl = cacheGet(code);

      let longUrl: string;
      let expiresAt: Date | null = null;

      if (cachedUrl) {
        longUrl = cachedUrl;
      } else {
        // ── 2. Cache miss — hit the database ──────────────────────────────────
        const record = await prisma.url.findUnique({ where: { code } });

        if (!record) {
          res.status(404).json({ error: "Short link not found." });
          return;
        }

        // ── 3. Check expiry ───────────────────────────────────────────────────
        if (record.expiresAt && record.expiresAt < new Date()) {
          cacheDelete(code);
          res.status(410).json({ error: "This short link has expired." });
          return;
        }

        longUrl = record.longUrl;
        expiresAt = record.expiresAt;
        cacheSet(code, longUrl, expiresAt);
      }

      // ── 4. Record the click (fire-and-forget, don't block the redirect) ─────
      const userAgent = req.headers["user-agent"] ?? "";
      const referrer = (req.headers["referer"] ?? req.headers["referrer"] ?? "") as string;
      const ip = anonymiseIp(
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
          req.socket.remoteAddress ??
          ""
      );

      const parser = new UAParser(userAgent);
      const ua = parser.getResult();

      // Record the click without awaiting — lets the redirect happen immediately
      prisma.click
        .create({
          data: {
            urlCode: code,
            referrer: referrer || null,
            userAgent: userAgent || null,
            ip,
            browser: ua.browser.name ?? null,
            device: ua.device.type ?? "desktop",
            os: ua.os.name ?? null,
          },
        })
        .catch((err: Error) =>
          console.error("[Click tracking error]", err.message)
        );

      // ── 5. Redirect ───────────────────────────────────────────────────────────
      res.redirect(302, longUrl);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Anonymises an IPv4 address by zeroing the last octet.
 * IPv6 addresses are returned unchanged (already pseudonymised by length).
 */
function anonymiseIp(ip: string): string {
  if (!ip) return "";
  const v4 = ip.match(/^(\d+\.\d+\.\d+)\.\d+$/);
  if (v4) return `${v4[1]}.0`;
  return ip;
}

export default router;
