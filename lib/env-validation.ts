import logger from "./logger";

const REQUIRED_ENV_VARS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

const OPTIONAL_ENV_VARS = [
  "GEMINI_API_KEY",
  "NEXT_PUBLIC_GA_ID",
  "NEXT_PUBLIC_CLARITY_ID",
  "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION",
] as const;

function validateEnv() {
  const missingVars: string[] = [];

  for (const envVar of REQUIRED_ENV_VARS) {
    if (!process.env[envVar]) {
      missingVars.push(envVar);
    }
  }

  if (missingVars.length > 0) {
    logger.error(
      `Missing required environment variables: ${missingVars.join(", ")}. ` +
      "The application will not function correctly without these variables."
    );
  } else {
    logger.info("All required environment variables are set.");
  }

  const missingOptionalVars: string[] = [];
  for (const envVar of OPTIONAL_ENV_VARS) {
    if (!process.env[envVar]) {
      missingOptionalVars.push(envVar);
    }
  }

  if (missingOptionalVars.length > 0) {
    logger.debug(
      `Optional environment variables not set: ${missingOptionalVars.join(", ")}`
    );
  }
}

export { validateEnv };
export default validateEnv;
