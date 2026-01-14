export const ENV = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  POSTGRE_URL: process.env.POSTGRE_URL!,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET!,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET!,

  GITHUB_TOKEN: process.env.GITHUB_TOKEN!,
  GITHUB_OWNER: process.env.GITHUB_OWNER!,
  GITHUB_REPO: process.env.GITHUB_REPO!,
  GITHUB_BRANCH: process.env.GITHUB_BRANCH || "main",
} as const;

export const validateEnv = () : boolean | never => {
  for (const [key, value] of Object.entries(ENV)) {
    if (value === undefined || value === "") {
      throw new Error(`Environment variable ${key} is not set`);
    }
  }
  return true;
}