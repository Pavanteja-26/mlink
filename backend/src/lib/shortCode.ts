import { customAlphabet } from "nanoid";
import { prisma } from "./prisma";

/**
 * URL-safe alphabet for short codes.
 * Avoids visually confusing characters (0/O, 1/l/I).
 */
const alphabet =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

const nanoid = customAlphabet(alphabet, 7);

/**
 * Generates a unique short code that doesn't already exist in the DB.
 * Retries up to 5 times before throwing (astronomically unlikely to fail).
 */
export async function generateUniqueCode(): Promise<string> {
  const MAX_ATTEMPTS = 5;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const code = nanoid();

    const existing = await prisma.url.findUnique({ where: { code } });
    if (!existing) {
      return code;
    }
  }

  throw new Error("Failed to generate a unique short code after 5 attempts.");
}
