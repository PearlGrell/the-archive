import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { uploadImage, deleteImage } from "../controllers/upload.controller";
import { upload } from "../middlewares/upload.middleware";

const uploads = Router();

uploads.post("/images/:id", authMiddleware, upload.single("image"), uploadImage);
uploads.delete("/images/:id", authMiddleware, deleteImage);

export { uploads };