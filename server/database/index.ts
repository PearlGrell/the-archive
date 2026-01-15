import { drizzle } from "drizzle-orm/neon-http";
import { ENV } from "../config/env.js";

const db = drizzle(ENV.POSTGRE_URL);

export { db };