import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { z } from "zod";

dotenv.config({
  path: fileURLToPath(new URL("../../.env", import.meta.url)),
  quiet: true,
});

const mongoUri = z
  .string()
  .trim()
  .regex(/^mongodb(?:\+srv)?:\/\/\S+$/);
const clientOrigin = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    let url;
    try {
      url = new URL(value);
    } catch {
      return false;
    }
    return (
      ["http:", "https:"].includes(url.protocol) &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      !url.username &&
      !url.password
    );
  });

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().int().min(1).max(65535),
  MONGODB_URI: mongoUri,
  MONGODB_TEST_URI: mongoUri.optional(),
  CLIENT_ORIGIN: clientOrigin,
  JWT_SECRET: z.string().trim().min(32),
  JWT_EXPIRES_IN: z
    .string()
    .trim()
    .regex(/^[1-9]\d*(ms|s|m|h|d|w|y)$/),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const fields = [
    ...new Set(result.error.issues.map((issue) => issue.path.join("."))),
  ];
  // Report field names only; never include environment values in startup errors.
  throw new Error(
    `Invalid or missing environment settings: ${fields.join(", ")}.`,
  );
}

export const env = Object.freeze({
  nodeEnv: result.data.NODE_ENV,
  port: result.data.PORT,
  mongoUri: result.data.MONGODB_URI,
  mongoTestUri: result.data.MONGODB_TEST_URI,
  clientOrigin: new URL(result.data.CLIENT_ORIGIN).origin,
  jwtSecret: result.data.JWT_SECRET,
  jwtExpiresIn: result.data.JWT_EXPIRES_IN,
});
