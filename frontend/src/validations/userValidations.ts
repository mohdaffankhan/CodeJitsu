import { z } from "zod";

const signUpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(3, "Name must be at least 3 characters"),
});

const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export type signUpData = z.infer<typeof signUpSchema>;
export type signInData = z.infer<typeof signInSchema>;

export { signUpSchema, signInSchema};
