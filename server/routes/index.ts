import { Router } from "express";
import auth from "./auth.route.js";
import { uploads } from "./uploads.route.js";
import { post } from "./post.route.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "API is healthy.",
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", auth);
router.use("/uploads", uploads);
router.use("/posts", post);

export default router;
