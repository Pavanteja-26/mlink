import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Extend Request type to hold user info
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
      };
    }
  }
}

const JWT_SECRET = process.env.SUPABASE_JWT_SECRET ?? "your-supabase-jwt-secret-here";

/**
 * Extracts and decodes the Supabase JWT token from Authorization header.
 */
function decodeToken(req: Request): any | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.split(" ")[1];
  try {
    // Supabase JWTs are signed with HS256 using the JWT Secret
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return decoded;
  } catch (err) {
    console.error("[Auth Error]", err instanceof Error ? err.message : String(err));
    return null;
  }
}

/**
 * Middleware that strictly requires a authenticated user session.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const decoded = decodeToken(req);
  if (!decoded) {
    res.status(401).json({ error: "Access denied. Please log in first." });
    return;
  }

  req.user = { id: decoded.sub, email: decoded.email };
  next();
}

/**
 * Middleware that optionally decodes auth if a token is present, but doesn't block guests.
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const decoded = decodeToken(req);
  if (decoded) {
    req.user = { id: decoded.sub, email: decoded.email };
  }
  next();
}
