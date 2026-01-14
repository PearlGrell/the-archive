import zod from "zod";
import { Request, Response, NextFunction } from "express";

export function signupValidator(req: Request, res: Response, next: NextFunction) {
  const schema = zod.object({
    penname: zod
      .string({
        required_error: "Pen name is required",
      })
      .min(3, "Pen name must be at least 3 characters")
      .max(30, "Pen name must be at most 30 characters"),
    email: zod
      .string({
        required_error: "Email is required",
      })
      .email("Invalid email address"),
    password: zod
      .string({
        required_error: "Password is required",
      })
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters")
  });
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      errors: result.error.errors,
    });
  }
  next();
}

export function loginValidator(req: Request, res: Response, next: NextFunction) {
  const schema = zod.object({
    email: zod
      .string({
        required_error: "Email is required",
      })
      .email("Invalid email address"),
    password: zod
      .string({
        required_error: "Password is required",
      })
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters"),
    rememberMe: zod.boolean().optional(),
  });
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      errors: result.error.errors,
    });
  }
  next();
}

export function forgotPasswordValidator(req: Request, res: Response, next: NextFunction) {
  const schema = zod.object({
    email: zod
      .string({
        required_error: "Email is required",
      })
      .email("Invalid email address"),
    password : zod
      .string({
        required_error: "Password is required",
      })
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters"),
    recoveryToken: zod.string({
      required_error: "Recovery token is required",
    }),
  });
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      errors: result.error.errors,
    });
  }
  next();
} 

export function resetPasswordValidator(req: Request, res: Response, next: NextFunction) {
  const schema = zod.object({
    currentPassword: zod
      .string({
        required_error: "Current password is required",
      })
      .min(8, "Current password must be at least 8 characters")
      .max(100, "Current password must be at most 100 characters"),
    newPassword: zod
      .string({
        required_error: "New password is required",
      })
      .min(8, "New password must be at least 8 characters")
      .max(100, "New password must be at most 100 characters"),
  });
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      errors: result.error.errors,
    });
  }
  next();
}

export function createPostValidator(req: Request, res: Response, next: NextFunction) {
  const schema = zod.object({
    title: zod
      .string({
        required_error: "Title is required",
      })
      .min(5, "Title must be at least 5 characters")  
      .max(100, "Title must be at most 100 characters"),
    excerpt: zod
      .string({
        required_error: "Excerpt is required",
      })
      .min(20, "Excerpt must be at least 20 characters")
      .max(300, "Excerpt must be at most 300 characters"),
    type: zod.enum(["article", "poetry", "prose", "essay"], {
      required_error: "Type is required",
    }),
    readTime: zod.number().min(1, "Read time must be at least 1 minute"),
  });
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      errors: result.error.errors,
    });
  }
  next();
}