import { Router } from "express";
import auth from "./auth.route";
import { uploads } from "./uploads.route";
import { post } from "./post.route";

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
