import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email")
    .pipe(z.email("Enter a valid email, like name@example.com")),
  password: z.string().min(1, "Enter your password"),
});
