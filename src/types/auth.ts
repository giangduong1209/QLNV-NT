import { z } from "zod/v4";

export type UserRole = "admin" | "manager" | "user";

export interface SessionPayload {
  userId: string;
  role: UserRole;
  expiresAt: Date;
  [key: string]: unknown;
}

export const LoginFormSchema = z.object({
  username: z.string().min(1, { error: "Vui lòng nhập tên đăng nhập" }).trim(),
  password: z.string().min(1, { error: "Vui lòng nhập mật khẩu" }).trim(),
});

export type LoginFormState =
  | {
      errors?: {
        username?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;
