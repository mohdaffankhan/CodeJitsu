import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .min(3, { message: "Username must be at least 3 characters long" })
        .max(20, { message: "Username must be at most 20 characters long" }),

    email: z.email({ message: "Invalid email address" }),

    password: z
        .string()
        .min(6, { message: "Password must be at least 6 characters long" })
        .max(16, { message: "Password must be at most 16 characters long" })
        .regex(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{6,}$/, {
            message:
                "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        }),

    avatar: z.string().optional(),
    fullName: z
        .string()
        .min(6, { message: "Full name must be at least 6 characters long" })
        .max(20, { message: "Full name must be at most 20 characters long" })
        .optional(),
});

export const loginSchema = z.object({
    email: z.email({ message: "Invalid email address" }),

    password: z
        .string()
        .min(6, { message: "Password must be at least 6 characters long" })
        .max(16, { message: "Password must be at most 16 characters long" })        
});

export type RegisterData = z.infer<typeof registerSchema>;
export type LoginData = z.infer<typeof loginSchema>;

// const validateRegisterData = (data: RegisterData) => {
//     return registerSchema.safeParse(data);
// };

// const validateLoginData = (data: LoginData) => {
//     return loginSchema.safeParse(data);
// };

// export{
//     validateRegisterData,
//     validateLoginData
// }
