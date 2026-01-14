import { z } from "zod";

const signupFormSchema = z
  .object({
    penname: z
      .string()
      .regex(/^[a-z0-9_.]+$/, "Pen name can only contain lowercase letters, numbers, underscores, and periods")
      .min(3, "Pen name must be at least 3 characters")
      .max(30, "Pen name must be at most 30 characters"),
    email: z
      .string()
      .email("Invalid email address")
      .transform((s) => s.toLowerCase().trim()),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters")
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        "Password must contain letters and numbers"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const loginFormSchema = z.object({
  email: z
    .string()
    .email("Invalid email address")
    .transform((s) => s.toLowerCase().trim()),
  password: z.string().min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

const forgotPasswordFormSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    recoveryToken: z.string().min(6, "Recovery code is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password must be at most 100 characters")
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Password must contain letters and numbers"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginFormData = z.infer<typeof loginFormSchema>;

export type SignupFormData = z.infer<typeof signupFormSchema>;

export type ForgotFormData = z.infer<typeof forgotPasswordFormSchema>;

export { signupFormSchema, loginFormSchema, forgotPasswordFormSchema };
