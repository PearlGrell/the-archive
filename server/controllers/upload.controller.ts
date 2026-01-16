import { NextFunction, Request, Response } from "express";
import { uploadImageToGitHub, deleteImageFromGitHub } from "../services/upload.service.js";

export async function uploadImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<Response> {
  try {
    const file = req.file;

    const { id, mimeExtension } = req.params as { id: string; mimeExtension: string };

    console.log("Received file:", file);

    if (!file) {
      return res.status(400).json({
        message: "No image file provided",
      });
    }

    const userId = req.user;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const imageUrl = await uploadImageToGitHub(file, userId, id, mimeExtension);

    return res.status(201).json({
      type: "image",
      src: imageUrl,
      alt: "",
      caption: "",
      fullWidth: false,
    });
  } catch (err) {
    console.error("Image upload failed:", err);
    return res.status(500).json({
      message:
        (err as Error)?.message ||
        "Failed to upload image. Please try again later.",
    });
  }
}

export async function deleteImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<Response> {
  try {
    const { id } = req.params as { id: string };

    const userId = req.user;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    await deleteImageFromGitHub(userId, id);

    return res.status(200).json({
      message: "Image deleted successfully",
    });
  } catch (err) {
    console.error("Image deletion failed:", err);
    return res.status(500).json({
      message:
        (err as Error)?.message ||
        "Failed to delete image. Please try again later.",
    });
  }
}
