import { loadEnv } from "vite";

const config = loadEnv("production", process.cwd(), "VITE_");
const url = config.VITE_SUPABASE_URL;
const key = config.VITE_SUPABASE_PUBLISHABLE_KEY;
try {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
} catch {
  throw new Error("VITE_SUPABASE_URL must be a valid HTTP(S) URL.");
}

let isPublic = Boolean(key?.startsWith("sb_publishable_"));
if (!isPublic && key) {
  try {
    const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"));
    isPublic = payload.role === "anon";
  } catch {
    // Invalid token format.
  }
}
if (!isPublic) {
  throw new Error("VITE_SUPABASE_PUBLISHABLE_KEY must be an anon JWT or a publishable key. Never use a secret or service_role key.");
}
console.log("Public Supabase configuration validated.");
