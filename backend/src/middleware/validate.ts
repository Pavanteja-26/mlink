import { body, param } from "express-validator";

/**
 * Validation rules for POST /api/shorten
 */
export const validateShorten = [
  body("longUrl")
    .trim()
    .notEmpty()
    .withMessage("A URL is required.")
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Please provide a valid http:// or https:// URL."),

  body("customAlias")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Custom alias must be between 3 and 30 characters.")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Custom alias can only contain letters, numbers, hyphens, and underscores."
    ),

  body("expiresAt")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("Expiry date must be a valid ISO 8601 date string.")
    .custom((value: string) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Expiry date must be in the future.");
      }
      return true;
    }),
];

/**
 * Validation rules for GET /:code and GET /api/stats/:code
 */
export const validateCode = [
  param("code")
    .trim()
    .notEmpty()
    .withMessage("A short code is required.")
    .isLength({ min: 3, max: 30 })
    .withMessage("Invalid short code length.")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage("Invalid short code format."),
];
