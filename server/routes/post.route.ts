import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createPost, deletePost, fetchPosts, likePost, updatePost } from "../controllers/post.controller.js";
import { createPostValidator } from "../middlewares/validator.middleware.js";

const post = Router();

post.get("/", fetchPosts);
post.get("/:slug", fetchPosts);

post.post("/", authMiddleware, createPostValidator, createPost);
post.post("/:id/like", authMiddleware, likePost);

post.put("/:slug", authMiddleware, updatePost);

post.delete("/:id", authMiddleware, deletePost);

export { post };