import { verifyAccessToken } from "../helpers/jwt.helper.js";
import { Request, Response, NextFunction } from "express";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = Number((payload as { id: number }).id);
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
