import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { createPost, deletePost, fetchPosts, likePost, updatePost } from "../controllers/post.controller";
import { createPostValidator } from "../middlewares/validator.middleware";

const post = Router();

post.get("/", fetchPosts);
post.get("/:slug", fetchPosts);

post.post("/", authMiddleware, createPostValidator, createPost);
post.post("/:id/like", authMiddleware, likePost);

post.put("/:slug", authMiddleware, updatePost);

post.delete("/:id", authMiddleware, deletePost);

export { post };