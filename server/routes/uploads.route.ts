import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { uploadImage, deleteImage } from "../controllers/upload.controller.js";
import { upload } from "../middlewares/upload.middleware.js";

const uploads = Router();

uploads.post("/images/:id", authMiddleware, upload.single("image"), uploadImage);
uploads.delete("/images/:id", authMiddleware, deleteImage);

export { uploads };