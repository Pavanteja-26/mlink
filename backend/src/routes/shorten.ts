import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { generateUniqueCode } from "../lib/shortCode";
import { cacheSet } from "../lib/cache";
import { validateShorten } from "../middleware/validate";
import { handleValidationErrors } from "../middleware/errorHandler";
import { shortenLimiter } from "../middleware/rateLimiter";
import { optionalAuth } from "../middleware/auth";

const router = Router();

/**
 * POST /api/shorten
 *
 * Body:
 *   longUrl      string (required) — the URL to shorten
 *   customAlias  string (optional) — human-friendly alias
 *   expiresAt    string (optional) — ISO 8601 date
 *
 * Returns the created Url record plus the full short URL.
 */
router.post(
  "/",
  shortenLimiter,
  optionalAuth,
  validateShorten,
  handleValidationErrors,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { longUrl, customAlias, expiresAt } = req.body as {
        longUrl: string;
        customAlias?: string;
        expiresAt?: string;
      };

      // If it is a plain shortening request (no customAlias and no expiresAt),
      // check if we already have an active, non-custom short link for this longUrl.
      if (!customAlias && !expiresAt) {
        const existing = await prisma.url.findFirst({
          where: {
            longUrl,
            customAlias: null,
            userId: req.user?.id ?? null,
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: new Date() } }
            ]
          }
        });

        if (existing) {
          const baseUrl = process.env.BASE_URL ?? "http://localhost:3001";
          res.status(200).json({
            ...existing,
            shortUrl: `${baseUrl}/${existing.code}`
          });
          return;
        }
      }

      // If a custom alias is provided, check it isn't already taken
      if (customAlias) {
        const taken = await prisma.url.findFirst({
          where: {
            OR: [{ code: customAlias }, { customAlias }],
          },
        });

        if (taken) {
          res.status(409).json({
            error: `The alias "${customAlias}" is already taken. Please choose a different one.`,
          });
          return;
        }
      }

      // Generate (or use) the short code
      const code = customAlias ?? (await generateUniqueCode());

      const url = await prisma.url.create({
        data: {
          code,
          longUrl,
          customAlias: customAlias ?? null,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
          userId: req.user?.id ?? null,
        },
      });

      // Seed the cache so the first redirect is instant
      cacheSet(code, longUrl, url.expiresAt);

      const baseUrl = process.env.BASE_URL ?? "http://localhost:3001";

      res.status(201).json({
        ...url,
        shortUrl: `${baseUrl}/${code}`,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
