import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

/**
 * GET /api/user/links
 *
 * Retrieves all shortened URLs registered under the logged-in user's account.
 */
router.get(
  "/links",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const urls = await prisma.url.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { clicks: true },
          },
        },
      });

      const baseUrl = process.env.BASE_URL ?? "http://localhost:3001";

      const formatted = urls.map((url) => ({
        id: url.id,
        code: url.code,
        longUrl: url.longUrl,
        customAlias: url.customAlias,
        createdAt: url.createdAt,
        expiresAt: url.expiresAt,
        shortUrl: `${baseUrl}/${url.code}`,
        clickCount: url._count.clicks,
      }));

      res.json(formatted);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
