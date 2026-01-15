import { Router } from "express";
import {
  create,
  login,
  refresh,
  fetch_me,
  forgotPassword,
  logout,
  update,
  delete_me,
  resetPassword,
} from "../controllers/auth.controller.js";
import {
  loginValidator,
  forgotPasswordValidator,
  signupValidator,
  resetPasswordValidator,
} from "../middlewares/validator.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const auth = Router();

auth.get("/me", authMiddleware, fetch_me);
auth.get("/logout", authMiddleware, logout);

auth.post("/refresh", refresh);

auth.post("/login", loginValidator, login);
auth.post("/signup", signupValidator, create);

auth.post("/forgot-password", forgotPasswordValidator, forgotPassword);


auth.put("/update", authMiddleware, update);
auth.put(
  "/change-password",
  authMiddleware,
  resetPasswordValidator,
  resetPassword  
);

auth.delete("/delete", authMiddleware, delete_me);

export default auth;
